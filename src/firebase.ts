import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { STANDARD_PROMPTS, DEFAULT_CUFF_COLOR } from './data/defaultData';
import {
  BudgetCap,
  KnitStyle,
  Participant,
  StockingIdea,
  UserAccount,
  VibePromptAnswer,
} from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Startup Firestore connectivity validation
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validation helpers synchronized with firebase-blueprint.json & firestore.rules
function sanitizeBudgetCap(val: unknown): BudgetCap {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 1) return 15;
  const rounded = Math.round(num * 100) / 100;
  return Math.min(500, Math.max(1, rounded));
}

function sanitizeKnitStyle(val: unknown): KnitStyle {
  if (val === 'cable' || val === 'fair-isle' || val === 'stripe' || val === 'ribbed') {
    return val;
  }
  return 'fair-isle';
}

function sanitizeHexColor(val: unknown, fallback: string): string {
  const str = String(val || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(str) ? str : fallback;
}

function sanitizeMonogram(val: unknown, fallbackName: string): string {
  const raw = String(val || '')
    .trim()
    .toUpperCase()
    .slice(0, 2);
  if (raw.length >= 1) return raw;
  const fromName = fallbackName.trim().toUpperCase().slice(0, 1);
  return fromName || 'S';
}

function sanitizeHobbies(list: string[], maxItems: number): string[] {
  return list
    .map((h) => h.trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizePrompts(prompts: VibePromptAnswer[]): VibePromptAnswer[] {
  return prompts.slice(0, 12).map((vp, idx) => ({
    id: String(vp.id || `prompt-${idx}`).slice(0, 64),
    prompt: String(vp.prompt || '').trim().slice(0, 120),
    answer: String(vp.answer || '').trim().slice(0, 240),
    ...(vp.isCustom ? { isCustom: true } : {}),
  }));
}

export async function signInWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function fetchUserAccount(uid: string): Promise<UserAccount | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: String(d.uid || uid),
      email: String(d.email || ''),
      displayName: String(d.displayName || 'Elf'),
      photoUrl: String(d.photoUrl || ''),
      ageOrVibe: String(d.ageOrVibe || 'Cozy Holiday Giver'),
      hobbies: Array.isArray(d.hobbies) ? d.hobbies.map(String) : [],
      budgetCap: sanitizeBudgetCap(d.budgetCap),
      monogram: sanitizeMonogram(d.monogram, String(d.displayName || 'E')),
      knitStyle: sanitizeKnitStyle(d.knitStyle),
      primaryColor: sanitizeHexColor(d.primaryColor, '#9b2226'),
      accentColor: sanitizeHexColor(d.accentColor, '#e9d8a6'),
      cuffColor: sanitizeHexColor(d.cuffColor, DEFAULT_CUFF_COLOR),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface AccountProfileInput {
  displayName: string;
  ageOrVibe: string;
  hobbies: string[];
  budgetCap: BudgetCap;
  monogram: string;
  knitStyle: KnitStyle;
  primaryColor: string;
  accentColor: string;
  cuffColor?: string;
}

export async function createUserAccountWithSelfStocking(
  user: User,
  input: AccountProfileInput
): Promise<UserAccount> {
  const uid = user.uid;
  const displayName = input.displayName.trim().slice(0, 60) || 'Holiday Elf';
  const ageOrVibe = input.ageOrVibe.trim().slice(0, 120) || 'Cozy Holiday Giver';
  const hobbies = sanitizeHobbies(input.hobbies, 5);
  const budgetCap = sanitizeBudgetCap(input.budgetCap);
  const monogram = sanitizeMonogram(input.monogram, displayName);
  const knitStyle = sanitizeKnitStyle(input.knitStyle);
  const primaryColor = sanitizeHexColor(input.primaryColor, '#9b2226');
  const accentColor = sanitizeHexColor(input.accentColor, '#e9d8a6');
  const cuffColor = sanitizeHexColor(input.cuffColor, DEFAULT_CUFF_COLOR);
  const email = (user.email || '').trim().slice(0, 254);
  const photoUrl = (user.photoURL || '').trim().slice(0, 500);

  const initialPrompts: VibePromptAnswer[] = STANDARD_PROMPTS.map((prompt, i) => ({
    id: `self-p-${i + 1}`,
    prompt,
    answer: '',
  }));

  const path = `users/${uid}`;
  try {
    const batch = writeBatch(db);
    const userRef = doc(db, 'users', uid);
    const selfStockingRef = doc(db, 'users', uid, 'stockings', uid);

    batch.set(userRef, {
      uid,
      email,
      displayName,
      photoUrl,
      ageOrVibe,
      hobbies,
      budgetCap,
      monogram,
      knitStyle,
      primaryColor,
      accentColor,
      cuffColor,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(selfStockingRef, {
      ownerUid: uid,
      name: displayName,
      isYou: true,
      budgetCap,
      ageOrVibe,
      hobbies,
      monogram,
      knitStyle,
      primaryColor,
      accentColor,
      cuffColor,
      vibePrompts: initialPrompts,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    return {
      uid,
      email,
      displayName,
      photoUrl,
      ageOrVibe,
      hobbies,
      budgetCap,
      monogram,
      knitStyle,
      primaryColor,
      accentColor,
      cuffColor,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserAccountProfile(
  uid: string,
  input: AccountProfileInput,
  selfStockingId?: string
): Promise<Partial<UserAccount>> {
  const displayName = input.displayName.trim().slice(0, 60) || 'Holiday Elf';
  const ageOrVibe = input.ageOrVibe.trim().slice(0, 120) || 'Cozy Holiday Giver';
  const hobbies = sanitizeHobbies(input.hobbies, 5);
  const budgetCap = sanitizeBudgetCap(input.budgetCap);
  const monogram = sanitizeMonogram(input.monogram, displayName);
  const knitStyle = sanitizeKnitStyle(input.knitStyle);
  const primaryColor = sanitizeHexColor(input.primaryColor, '#9b2226');
  const accentColor = sanitizeHexColor(input.accentColor, '#e9d8a6');
  const cuffColor = sanitizeHexColor(input.cuffColor, DEFAULT_CUFF_COLOR);

  const path = `users/${uid}`;
  try {
    const batch = writeBatch(db);
    const userRef = doc(db, 'users', uid);

    batch.update(userRef, {
      displayName,
      ageOrVibe,
      hobbies,
      budgetCap,
      monogram,
      knitStyle,
      primaryColor,
      accentColor,
      cuffColor,
      updatedAt: serverTimestamp(),
    });

    if (selfStockingId) {
      const selfRef = doc(db, 'users', uid, 'stockings', selfStockingId);
      batch.update(selfRef, {
        name: displayName,
        ageOrVibe,
        hobbies,
        budgetCap,
        monogram,
        knitStyle,
        primaryColor,
        accentColor,
        cuffColor,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();

    return {
      displayName,
      ageOrVibe,
      hobbies,
      budgetCap,
      monogram,
      knitStyle,
      primaryColor,
      accentColor,
      cuffColor,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserAccountAndData(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ideasSnap = await getDocs(
      query(collection(db, 'users', uid, 'ideas'), where('ownerUid', '==', uid), limit(300))
    );
    const stockingsSnap = await getDocs(
      query(collection(db, 'users', uid, 'stockings'), where('ownerUid', '==', uid), limit(100))
    );

    const refs = [
      ...ideasSnap.docs.map((d) => d.ref),
      ...stockingsSnap.docs.map((d) => d.ref),
      doc(db, 'users', uid),
    ];

    // Commit deletes in batches of 400
    for (let i = 0; i < refs.length; i += 400) {
      const batch = writeBatch(db);
      refs.slice(i, i + 400).forEach((r) => batch.delete(r));
      await batch.commit();
    }

    await signOut(auth);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUserStockings(
  uid: string,
  onData: (stockings: Participant[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = `users/${uid}/stockings`;
  const q = query(
    collection(db, 'users', uid, 'stockings'),
    where('ownerUid', '==', uid),
    limit(30)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: Participant[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name || 'Stocking'),
          isYou: Boolean(data.isYou),
          budgetCap: sanitizeBudgetCap(data.budgetCap),
          ageOrVibe: String(data.ageOrVibe || ''),
          hobbies: Array.isArray(data.hobbies) ? data.hobbies.map(String) : [],
          monogram: sanitizeMonogram(data.monogram, String(data.name || 'S')),
          knitStyle: sanitizeKnitStyle(data.knitStyle),
          primaryColor: sanitizeHexColor(data.primaryColor, '#9b2226'),
          accentColor: sanitizeHexColor(data.accentColor, '#e9d8a6'),
          cuffColor: sanitizeHexColor(data.cuffColor, DEFAULT_CUFF_COLOR),
          vibePrompts: Array.isArray(data.vibePrompts)
            ? data.vibePrompts.map((vp: any, idx: number) => ({
                id: String(vp?.id || `vp-${idx}`),
                prompt: String(vp?.prompt || ''),
                answer: String(vp?.answer || ''),
                isCustom: Boolean(vp?.isCustom),
              }))
            : [],
        };
      });
      // Sort with "You" first or stable alphabetical/creation
      list.sort((a, b) => {
        if (a.isYou !== b.isYou) return a.isYou ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
      onData(list);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeUserIdeas(
  uid: string,
  onData: (ideas: StockingIdea[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = `users/${uid}/ideas`;
  const q = query(
    collection(db, 'users', uid, 'ideas'),
    where('ownerUid', '==', uid),
    limit(150)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: StockingIdea[] = snapshot.docs.map((d) => {
        const data = d.data();
        const rawClaimed = String(data.claimedBy || '');
        const claimedBy: StockingIdea['claimedBy'] =
          rawClaimed === 'You' || rawClaimed === 'Another Elf' ? rawClaimed : null;
        return {
          id: d.id,
          recipientId: String(data.recipientId || ''),
          title: String(data.title || 'Gift Idea'),
          estimatedPrice: Number(data.estimatedPrice || 5),
          category: String(data.category || 'Hobby Gem'),
          vibeTag: String(data.vibeTag || ''),
          addedBy: String(data.addedBy || 'You'),
          isSecretIdea: Boolean(data.isSecretIdea),
          secretNote: data.secretNote ? String(data.secretNote) : undefined,
          claimedBy,
          bought: Boolean(data.bought),
          searchQuery: data.searchQuery ? String(data.searchQuery) : undefined,
        };
      });
      onData(list);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export interface StockingInput {
  name: string;
  isYou: boolean;
  budgetCap: BudgetCap;
  ageOrVibe: string;
  hobbies: string[];
  monogram: string;
  knitStyle: KnitStyle;
  primaryColor: string;
  accentColor: string;
  cuffColor?: string;
}

export async function createRecipientStocking(
  uid: string,
  input: StockingInput
): Promise<string> {
  const newRef = doc(collection(db, 'users', uid, 'stockings'));
  const path = `users/${uid}/stockings/${newRef.id}`;
  const name = input.name.trim().slice(0, 60) || 'Friend';
  const ageOrVibe = input.ageOrVibe.trim().slice(0, 120) || 'Thoughtful Holiday Recipient';
  const hobbies = sanitizeHobbies(input.hobbies, 5);
  const budgetCap = sanitizeBudgetCap(input.budgetCap);
  const monogram = sanitizeMonogram(input.monogram, name);
  const knitStyle = sanitizeKnitStyle(input.knitStyle);
  const primaryColor = sanitizeHexColor(input.primaryColor, '#1b4332');
  const accentColor = sanitizeHexColor(input.accentColor, '#d4a338');
  const cuffColor = sanitizeHexColor(input.cuffColor, DEFAULT_CUFF_COLOR);

  const initialPrompts: VibePromptAnswer[] = STANDARD_PROMPTS.map((prompt, i) => ({
    id: `${newRef.id}-p-${i + 1}`,
    prompt,
    answer: '',
  }));

  try {
    await setDoc(newRef, {
      ownerUid: uid,
      name,
      isYou: Boolean(input.isYou),
      budgetCap,
      ageOrVibe,
      hobbies,
      monogram,
      knitStyle,
      primaryColor,
      accentColor,
      cuffColor,
      vibePrompts: initialPrompts,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStockingProfile(
  uid: string,
  stockingId: string,
  updates: Partial<{
    name: string;
    budgetCap: BudgetCap;
    ageOrVibe: string;
    hobbies: string[];
    monogram: string;
    knitStyle: KnitStyle;
    primaryColor: string;
    accentColor: string;
    cuffColor: string;
  }>
): Promise<void> {
  const path = `users/${uid}/stockings/${stockingId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.name !== undefined) payload.name = updates.name.trim().slice(0, 60) || 'Stocking';
  if (updates.budgetCap !== undefined) payload.budgetCap = sanitizeBudgetCap(updates.budgetCap);
  if (updates.ageOrVibe !== undefined) {
    payload.ageOrVibe = updates.ageOrVibe.trim().slice(0, 120) || 'Holiday Recipient';
  }
  if (updates.hobbies !== undefined) payload.hobbies = sanitizeHobbies(updates.hobbies, 5);
  if (updates.monogram !== undefined) {
    payload.monogram = sanitizeMonogram(updates.monogram, updates.name || 'S');
  }
  if (updates.knitStyle !== undefined) payload.knitStyle = sanitizeKnitStyle(updates.knitStyle);
  if (updates.primaryColor !== undefined) {
    payload.primaryColor = sanitizeHexColor(updates.primaryColor, '#9b2226');
  }
  if (updates.accentColor !== undefined) {
    payload.accentColor = sanitizeHexColor(updates.accentColor, '#e9d8a6');
  }
  if (updates.cuffColor !== undefined) {
    payload.cuffColor = sanitizeHexColor(updates.cuffColor, DEFAULT_CUFF_COLOR);
  }

  try {
    await updateDoc(doc(db, 'users', uid, 'stockings', stockingId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateStockingPrompts(
  uid: string,
  stockingId: string,
  vibePrompts: VibePromptAnswer[]
): Promise<void> {
  const path = `users/${uid}/stockings/${stockingId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'stockings', stockingId), {
      vibePrompts: sanitizePrompts(vibePrompts),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteRecipientStocking(
  uid: string,
  stockingId: string,
  ideaIdsForRecipient: string[]
): Promise<void> {
  const path = `users/${uid}/stockings/${stockingId}`;
  try {
    const batch = writeBatch(db);
    ideaIdsForRecipient.forEach((ideaId) => {
      batch.delete(doc(db, 'users', uid, 'ideas', ideaId));
    });
    batch.delete(doc(db, 'users', uid, 'stockings', stockingId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createStockingIdea(
  uid: string,
  input: {
    recipientId: string;
    title: string;
    estimatedPrice: number;
    category: string;
    vibeTag: string;
    addedBy: string;
    isSecretIdea: boolean;
    secretNote?: string;
    claimedBy: 'You' | 'Another Elf' | null;
    searchQuery?: string;
  }
): Promise<void> {
  const newRef = doc(collection(db, 'users', uid, 'ideas'));
  const path = `users/${uid}/ideas/${newRef.id}`;
  const price = Math.min(Math.max(Math.round(Number(input.estimatedPrice || 5) * 100) / 100, 0.5), 500);

  try {
    await setDoc(newRef, {
      ownerUid: uid,
      recipientId: input.recipientId,
      title: input.title.trim().slice(0, 120) || 'Thoughtful Micro-Gift',
      estimatedPrice: price,
      category: input.category.trim().slice(0, 40) || 'Hobby Gem',
      vibeTag: input.vibeTag.trim().slice(0, 220),
      addedBy: input.addedBy.trim().slice(0, 60) || 'You',
      isSecretIdea: Boolean(input.isSecretIdea),
      secretNote: (input.secretNote || '').trim().slice(0, 300),
      claimedBy: input.claimedBy ?? '',
      bought: false,
      searchQuery: (input.searchQuery || input.title).trim().slice(0, 140),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateIdeaStatus(
  uid: string,
  ideaId: string,
  claimedBy: 'You' | 'Another Elf' | null,
  bought: boolean
): Promise<void> {
  const path = `users/${uid}/ideas/${ideaId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'ideas', ideaId), {
      claimedBy: claimedBy ?? '',
      bought: Boolean(bought),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeStockingIdea(uid: string, ideaId: string): Promise<void> {
  const path = `users/${uid}/ideas/${ideaId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'ideas', ideaId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

const VISITOR_SESSION_KEY = 'ss_visitor_counted_v1';
let inFlightVisitorPromise: Promise<number> | null = null;

export async function recordAndFetchTotalVisitors(): Promise<number> {
  if (inFlightVisitorPromise) {
    return inFlightVisitorPromise;
  }

  inFlightVisitorPromise = (async () => {
    const path = 'siteStats/visitors';
    const statsRef = doc(db, 'siteStats', 'visitors');

    let alreadyCounted = false;
    try {
      alreadyCounted = window.sessionStorage.getItem(VISITOR_SESSION_KEY) === '1';
      if (!alreadyCounted) {
        window.sessionStorage.setItem(VISITOR_SESSION_KEY, '1');
      }
    } catch {
      // Ignore storage access errors in private/restricted contexts
    }

    if (!alreadyCounted) {
      try {
        await setDoc(
          statsRef,
          {
            count: increment(1),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (error) {
        try {
          window.sessionStorage.removeItem(VISITOR_SESSION_KEY);
        } catch {
          // Ignore
        }
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    }

    try {
      const snap = await getDoc(statsRef);
      if (snap.exists()) {
        const rawCount = Number(snap.data()?.count);
        if (Number.isFinite(rawCount) && rawCount >= 0) {
          return Math.floor(rawCount);
        }
      }
      return 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  })();

  try {
    return await inFlightVisitorPromise;
  } finally {
    inFlightVisitorPromise = null;
  }
}
