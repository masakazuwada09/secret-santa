import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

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

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(getConfiguredApiKey()),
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

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
