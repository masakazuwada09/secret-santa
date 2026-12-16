import express from 'express';
import dotenv from 'dotenv';
import crypto from 'crypto';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();

// Ephemeral process secret fallback when ADMIN_SESSION_SECRET env is unset
const ADMIN_SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;

let claimedAdminCredential: { username: string; salt: string; hash: string } | null = null;

function getConfiguredAdminUsername(): string {
  return (process.env.ADMIN_USERNAME || 'admin').trim() || 'admin';
}

function getConfiguredAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || '';
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPasswordScrypt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyScryptPassword(password: string, salt: string, storedHexHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(storedHexHash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

interface AdminTokenPayload {
  sub: string;
  role: 'santa_admin';
  iat: number;
  exp: number;
}

function signAdminToken(username: string): { token: string; expiresAt: number } {
  const now = Date.now();
  const expiresAt = now + ADMIN_SESSION_TTL_MS;
  const payload: AdminTokenPayload = {
    sub: username,
    role: 'santa_admin',
    iat: now,
    exp: expiresAt,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', ADMIN_SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return { token: `${encoded}.${sig}`, expiresAt };
}

function verifyAdminToken(token: string): AdminTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', ADMIN_SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!safeEqualStrings(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AdminTokenPayload;
    if (
      !parsed ||
      parsed.role !== 'santa_admin' ||
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function getConfiguredApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

interface SuggestRequestBody {
  recipientName?: string;
  ageOrVibe?: string;
  maxBudget?: number;
  hobbies?: string[];
  promptAnswers?: Array<{ prompt: string; answer: string }>;
}

export function createApiApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(getConfiguredApiKey()),
    });
  });

  app.get('/api/admin/status', (_req, res) => {
    const hasEnvPassword = Boolean(getConfiguredAdminPassword());
    res.json({
      needsSetup: !hasEnvPassword && !claimedAdminCredential,
      defaultUsername: getConfiguredAdminUsername(),
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    if (getConfiguredAdminPassword() || claimedAdminCredential) {
      res.status(409).json({
        error: 'ALREADY_CONFIGURED',
        message: 'Santa admin credentials are already configured.',
      });
      return;
    }

    const rawUsername = String(req.body?.username || getConfiguredAdminUsername())
      .trim()
      .slice(0, 60);
    const password = String(req.body?.password || '');

    if (!rawUsername) {
      res.status(400).json({
        error: 'INVALID_USERNAME',
        message: 'Please provide an admin username.',
      });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: 'INVALID_PASSWORD',
        message: 'Admin password must be between 8 and 128 characters.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasswordScrypt(password, salt);
    claimedAdminCredential = { username: rawUsername, salt, hash };

    const session = signAdminToken(rawUsername);
    res.json({
      token: session.token,
      username: rawUsername,
      expiresAt: session.expiresAt,
    });
  });

  app.post('/api/admin/login', (req, res) => {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    const envPassword = getConfiguredAdminPassword();
    if (envPassword) {
      const expectedUsername = getConfiguredAdminUsername();
      if (!safeEqualStrings(username, expectedUsername) || !safeEqualStrings(password, envPassword)) {
        res.status(401).json({
          error: 'INVALID_CREDENTIALS',
          message: 'Invalid Santa username or password.',
        });
        return;
      }
      const session = signAdminToken(expectedUsername);
      res.json({
        token: session.token,
        username: expectedUsername,
        expiresAt: session.expiresAt,
      });
      return;
    }

    if (!claimedAdminCredential) {
      res.status(412).json({
        error: 'SETUP_REQUIRED',
        message: 'Complete first-run Santa admin credential setup before signing in.',
      });
      return;
    }

    if (
      !safeEqualStrings(username, claimedAdminCredential.username) ||
      !verifyScryptPassword(password, claimedAdminCredential.salt, claimedAdminCredential.hash)
    ) {
      res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        message: 'Invalid Santa username or password.',
      });
      return;
    }

    const session = signAdminToken(claimedAdminCredential.username);
    res.json({
      token: session.token,
      username: claimedAdminCredential.username,
      expiresAt: session.expiresAt,
    });
  });

  app.get('/api/admin/session', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verified = token ? verifyAdminToken(token) : null;
    if (!verified) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      username: verified.sub,
      expiresAt: verified.exp,
    });
  });

  app.post('/api/gemini/suggest', async (req, res) => {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: 'GEMINI_API_KEY_NOT_CONFIGURED',
        missingKey: true,
        message:
          'GEMINI_API_KEY is not configured in the environment. Add it in Settings > Secrets to enable live Gemini recommendations.',
      });
      return;
    }

    const body = (req.body || {}) as SuggestRequestBody;
    const recipientName = String(body.recipientName || 'Recipient').slice(0, 60);
    const ageOrVibe = String(body.ageOrVibe || 'Cozy & curious').slice(0, 120);
    const rawBudget = Number(body.maxBudget || 15);
    const maxBudget = Number.isFinite(rawBudget)
      ? Math.min(Math.max(Math.round(rawBudget * 100) / 100, 1), 500)
      : 15;
    const hobbies = Array.isArray(body.hobbies)
      ? body.hobbies.map((h) => String(h).trim()).filter(Boolean).slice(0, 3)
      : [];
    const promptAnswers = Array.isArray(body.promptAnswers)
      ? body.promptAnswers
          .slice(0, 6)
          .map((p) => `- ${String(p.prompt || '').slice(0, 80)}: ${String(p.answer || '').slice(0, 120)}`)
          .join('\n')
      : '';

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const userPrompt = `Generate exactly 5 creative, non-cliche, physical stocking stuffer gift ideas for ${recipientName}.
Recipient Age / Vibe: ${ageOrVibe}
Maximum Budget per item: $${maxBudget} USD (EVERY item's estimatedPrice MUST be strictly <= ${maxBudget} and >= 2)
Hobbies (up to 3): ${hobbies.length > 0 ? hobbies.join(', ') : 'Everyday cozy delights'}
${promptAnswers ? `Personal Prompt Answers:\n${promptAnswers}` : ''}

Rules:
1. Avoid generic filler like "gift card", "generic mug", or "fuzzy socks" unless uniquely specific and elevated.
2. Each item must physically fit inside a holiday stocking.
3. Keep "whyItFits" to 1 crisp sentence connecting the gift directly to their hobbies or vibe.
4. Provide a realistic "searchQuery" suitable for searching online shops (no URLs, just a clean product search phrase).
5. Category must be one of: "Nostalgic Treat", "Cozy Essential", "Clever Gadget", "Desk & Travel", "Hobby Gem".`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a thoughtful holiday gifting curator specializing in clever, tactile, affordable stocking stuffers under strict micro-budgets.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: {
                      type: Type.STRING,
                      description: 'Specific, creative product name.',
                    },
                    estimatedPrice: {
                      type: Type.NUMBER,
                      description: 'Realistic price in USD strictly <= maxBudget.',
                    },
                    whyItFits: {
                      type: Type.STRING,
                      description: 'One concise sentence tying the item to their hobbies or vibe.',
                    },
                    category: {
                      type: Type.STRING,
                      description: 'One of: Nostalgic Treat, Cozy Essential, Clever Gadget, Desk & Travel, Hobby Gem',
                    },
                    searchQuery: {
                      type: Type.STRING,
                      description: 'Specific online shopping search query for this item.',
                    },
                  },
                  required: ['title', 'estimatedPrice', 'whyItFits', 'category', 'searchQuery'],
                },
              },
            },
            required: ['suggestions'],
          },
        },
      });

      const rawText = (response.text ?? '{"suggestions":[]}').trim();
      const parsed = JSON.parse(rawText) as { suggestions?: unknown[] };
      const list = Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 5) : [];

      const sanitized = list.map((item: any) => ({
        title: String(item?.title || 'Thoughtful Micro-Gift').slice(0, 90),
        estimatedPrice: Math.min(Math.max(Math.round(Number(item?.estimatedPrice || maxBudget) * 100) / 100, 1), maxBudget),
        whyItFits: String(item?.whyItFits || 'Curated to match their personal vibe and hobbies.').slice(0, 220),
        category: String(item?.category || 'Hobby Gem').slice(0, 40),
        searchQuery: String(item?.searchQuery || item?.title || 'stocking stuffer gift').slice(0, 100),
      }));

      res.json({ suggestions: sanitized });
    } catch (err: any) {
      const status = typeof err?.status === 'number' ? err.status : 500;
      const message = err?.message || 'Failed to generate stocking stuffer ideas.';
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: 'GEMINI_REQUEST_FAILED',
        message,
      });
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API_ENDPOINT_NOT_FOUND' });
  });

  return app;
}

const app = createApiApp();
export default app;
