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
  getFallbackLocationForProfile,
  resolveDefaultLocationForBrowser,
  resolveVisitorStatsContext,
} from './data/worldLocations';
import {
  BudgetCap,
  KnitStyle,
  Participant,
  PublicProfile,
  PublicStocking,
  SiteCountryStat,
  SiteDailyStat,
  StockingIdea,
  UserAccount,
  VibePromptAnswer,
  WishlistItem,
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

function sanitizeLocation(
  locationLabel: unknown,
  lat: unknown,
  lng: unknown,
  seedId: string
): { locationLabel: string; lat: number; lng: number } {
  const numLat = Number(lat);
  const numLng = Number(lng);
  const cleanLabel = String(locationLabel || '').trim().slice(0, 80);
  if (
    cleanLabel &&
    Number.isFinite(numLat) &&
    numLat >= -90 &&
    numLat <= 90 &&
    Number.isFinite(numLng) &&
    numLng >= -180 &&
    numLng <= 180
  ) {
    return {
      locationLabel: cleanLabel,
      lat: Math.round(numLat * 10000) / 10000,
      lng: Math.round(numLng * 10000) / 10000,
    };
  }
  return resolveDefaultLocationForBrowser(seedId);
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
    const resolvedLoc =
      typeof d.lat === 'number' && typeof d.lng === 'number' && d.locationLabel
        ? {
            locationLabel: String(d.locationLabel).slice(0, 80),
            lat: Number(d.lat),
            lng: Number(d.lng),
          }
        : undefined;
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
      ...(resolvedLoc || {}),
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
  locationLabel?: string;
  lat?: number;
  lng?: number;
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
  const loc = sanitizeLocation(input.locationLabel, input.lat, input.lng, uid);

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
    const publicProfileRef = doc(db, 'publicProfiles', uid);
    const selfPublicStockingRef = doc(
      db,
      'publicStockings',
      toPublicStockingDocId(uid, uid)
    );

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
      locationLabel: loc.locationLabel,
      lat: loc.lat,
      lng: loc.lng,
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
      locationLabel: loc.locationLabel,
      lat: loc.lat,
      lng: loc.lng,
      vibePrompts: initialPrompts,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(publicProfileRef, {
      uid,
      displayName,
      photoUrl,
      ageOrVibe,
      hobbies,
      budgetCap,
      monogram,
      knitStyle,
      primaryColor,
      accentColor,
      stockingCount: 1,
      locationLabel: loc.locationLabel,
      lat: loc.lat,
      lng: loc.lng,
      isPublic: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(selfPublicStockingRef, {
      ownerUid: uid,
      stockingId: uid,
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
      locationLabel: loc.locationLabel,
      lat: loc.lat,
      lng: loc.lng,
      isPublic: true,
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
      locationLabel: loc.locationLabel,
      lat: loc.lat,
      lng: loc.lng,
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
  const loc = sanitizeLocation(input.locationLabel, input.lat, input.lng, uid);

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
      locationLabel: loc.locationLabel,
      lat: loc.lat,
      lng: loc.lng,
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
        locationLabel: loc.locationLabel,
        lat: loc.lat,
        lng: loc.lng,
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
      locationLabel: loc.locationLabel,
      lat: loc.lat,
      lng: loc.lng,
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
    const wishlistsSnap = await getDocs(
      query(
        collection(db, 'wishlists'),
        where('isPublic', '==', true),
        limit(200)
      )
    );
    const userWishlistRefs = wishlistsSnap.docs
      .filter((d) => d.data().ownerUid === uid)
      .map((d) => d.ref);

    const publicStockingsSnap = await getDocs(
      query(
        collection(db, 'publicStockings'),
        where('isPublic', '==', true),
        limit(300)
      )
    );
    const userPublicStockingRefs = publicStockingsSnap.docs
      .filter((d) => d.data().ownerUid === uid)
      .map((d) => d.ref);

    const refs = [
      ...ideasSnap.docs.map((d) => d.ref),
      ...stockingsSnap.docs.map((d) => d.ref),
      ...userWishlistRefs,
      ...userPublicStockingRefs,
      doc(db, 'publicProfiles', uid),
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
          ...(typeof data.lat === 'number' && typeof data.lng === 'number' && data.locationLabel
            ? {
                locationLabel: String(data.locationLabel).slice(0, 80),
                lat: Number(data.lat),
                lng: Number(data.lng),
              }
            : {}),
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
  locationLabel?: string;
  lat?: number;
  lng?: number;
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
  const loc = sanitizeLocation(input.locationLabel, input.lat, input.lng, newRef.id);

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
      locationLabel: loc.locationLabel,
      lat: loc.lat,
      lng: loc.lng,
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
    locationLabel: string;
    lat: number;
    lng: number;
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
  if (
    updates.locationLabel !== undefined &&
    typeof updates.lat === 'number' &&
    typeof updates.lng === 'number'
  ) {
    const loc = sanitizeLocation(updates.locationLabel, updates.lat, updates.lng, stockingId);
    payload.locationLabel = loc.locationLabel;
    payload.lat = loc.lat;
    payload.lng = loc.lng;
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
    const publicStockingRef = doc(
      db,
      'publicStockings',
      toPublicStockingDocId(uid, stockingId)
    );
    let publicStockingExists = false;
    try {
      const pubSnap = await getDoc(publicStockingRef);
      publicStockingExists = pubSnap.exists();
    } catch {
      publicStockingExists = false;
    }

    const batch = writeBatch(db);
    ideaIdsForRecipient.forEach((ideaId) => {
      batch.delete(doc(db, 'users', uid, 'ideas', ideaId));
    });
    batch.delete(doc(db, 'users', uid, 'stockings', stockingId));
    if (publicStockingExists) {
      batch.delete(publicStockingRef);
    }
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

function toPublicStockingDocId(uid: string, stockingId: string): string {
  return `${uid}_${stockingId}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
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

      // Record aggregate visitor country & daily counts without PII
      try {
        const ctx = resolveVisitorStatsContext();
        const safeCode =
          /^[A-Z]{2,8}$/.test(ctx.code) ? ctx.code : 'GL';
        const safeCountry =
          ctx.country.trim().length >= 2
            ? ctx.country.trim().slice(0, 64)
            : 'Global';
        const countryRef = doc(db, 'siteStats', 'visitors', 'countries', safeCode);
        const dailyRef = doc(db, 'siteStats', 'visitors', 'daily', ctx.dateKey);

        await Promise.allSettled([
          (async () => {
            const existingCountry = await getDoc(countryRef);
            if (!existingCountry.exists()) {
              await setDoc(countryRef, {
                code: safeCode,
                country: safeCountry,
                count: 1,
                updatedAt: serverTimestamp(),
              });
            } else {
              await updateDoc(countryRef, {
                count: increment(1),
                updatedAt: serverTimestamp(),
              });
            }
          })(),
          setDoc(
            dailyRef,
            {
              date: ctx.dateKey,
              count: increment(1),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          ),
        ]);
      } catch {
        // Secondary breakdown writes are non-fatal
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

export async function fetchVisitorCountOnce(): Promise<number> {
  const path = 'siteStats/visitors';
  try {
    const snap = await getDoc(doc(db, 'siteStats', 'visitors'));
    if (snap.exists()) {
      const raw = Number(snap.data()?.count);
      if (Number.isFinite(raw) && raw >= 0) return Math.floor(raw);
    }
    return 0;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchVisitorBreakdownOnce(): Promise<{
  total: number;
  countries: SiteCountryStat[];
  daily: SiteDailyStat[];
}> {
  const path = 'siteStats/visitors';
  try {
    const [totalSnap, countriesSnap, dailySnap] = await Promise.all([
      getDoc(doc(db, 'siteStats', 'visitors')),
      getDocs(
        query(
          collection(db, 'siteStats', 'visitors', 'countries'),
          where('count', '>=', 1),
          limit(100)
        )
      ),
      getDocs(
        query(
          collection(db, 'siteStats', 'visitors', 'daily'),
          where('count', '>=', 1),
          limit(60)
        )
      ),
    ]);

    const total =
      totalSnap.exists() && Number.isFinite(Number(totalSnap.data()?.count))
        ? Math.max(0, Math.floor(Number(totalSnap.data()?.count)))
        : 0;

    const countries: SiteCountryStat[] = countriesSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          code: String(data.code || d.id),
          country: String(data.country || d.id),
          count: Math.max(0, Math.floor(Number(data.count || 0))),
        };
      })
      .sort((a, b) => b.count - a.count || a.country.localeCompare(b.country));

    const daily: SiteDailyStat[] = dailySnap.docs
      .map((d) => {
        const data = d.data();
        return {
          date: String(data.date || d.id),
          count: Math.max(0, Math.floor(Number(data.count || 0))),
        };
      })
      .sort((a, b) => a.date.localeCompare(b.date));

    return { total, countries, daily };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function syncPublicProfile(
  account: UserAccount,
  participants: Participant[]
): Promise<void> {
  const path = `publicProfiles/${account.uid}`;
  const ref = doc(db, 'publicProfiles', account.uid);
  const clampedCount = Math.min(50, Math.max(0, participants.length));
  const displayName = account.displayName.trim().slice(0, 60) || 'Holiday Elf';
  const photoUrl = (account.photoUrl || '').trim().slice(0, 500);
  const ageOrVibe = account.ageOrVibe.trim().slice(0, 120) || 'Cozy Holiday Giver';
  const hobbies = sanitizeHobbies(account.hobbies, 5);
  const budgetCap = sanitizeBudgetCap(account.budgetCap);
  const monogram = sanitizeMonogram(account.monogram, displayName);
  const knitStyle = sanitizeKnitStyle(account.knitStyle);
  const primaryColor = sanitizeHexColor(account.primaryColor, '#9b2226');
  const accentColor = sanitizeHexColor(account.accentColor, '#e9d8a6');
  const loc = sanitizeLocation(
    account.locationLabel,
    account.lat,
    account.lng,
    account.uid
  );

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: account.uid,
        displayName,
        photoUrl,
        ageOrVibe,
        hobbies,
        budgetCap,
        monogram,
        knitStyle,
        primaryColor,
        accentColor,
        stockingCount: clampedCount,
        locationLabel: loc.locationLabel,
        lat: loc.lat,
        lng: loc.lng,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const d = snap.data();
      const existingHobbies = Array.isArray(d.hobbies) ? d.hobbies.map(String) : [];
      const unchanged =
        d.displayName === displayName &&
        d.photoUrl === photoUrl &&
        d.ageOrVibe === ageOrVibe &&
        JSON.stringify(existingHobbies) === JSON.stringify(hobbies) &&
        Number(d.budgetCap) === budgetCap &&
        d.monogram === monogram &&
        d.knitStyle === knitStyle &&
        d.primaryColor === primaryColor &&
        d.accentColor === accentColor &&
        Number(d.stockingCount) === clampedCount &&
        d.locationLabel === loc.locationLabel &&
        Number(d.lat) === loc.lat &&
        Number(d.lng) === loc.lng;

      if (!unchanged) {
        await updateDoc(ref, {
          displayName,
          photoUrl,
          ageOrVibe,
          hobbies,
          budgetCap,
          monogram,
          knitStyle,
          primaryColor,
          accentColor,
          stockingCount: clampedCount,
          locationLabel: loc.locationLabel,
          lat: loc.lat,
          lng: loc.lng,
          updatedAt: serverTimestamp(),
        });
      }
    }

    // Synchronize every stocking person & design to top-level /publicStockings
    const existingPublicSnap = await getDocs(
      query(
        collection(db, 'publicStockings'),
        where('isPublic', '==', true),
        limit(300)
      )
    );
    const existingById = new Map<
      string,
      { ref: (typeof existingPublicSnap.docs)[number]['ref']; data: Record<string, unknown> }
    >();
    existingPublicSnap.docs.forEach((docSnap) => {
      const d = docSnap.data();
      if (d.ownerUid === account.uid) {
        existingById.set(docSnap.id, { ref: docSnap.ref, data: d });
      }
    });

    const batch = writeBatch(db);
    const desiredIds = new Set<string>();
    let pendingOps = 0;

    participants.slice(0, 50).forEach((p) => {
      const docId = toPublicStockingDocId(account.uid, p.id);
      desiredIds.add(docId);
      const targetRef = doc(db, 'publicStockings', docId);

      const sName = p.name.trim().slice(0, 60) || 'Holiday Stocking';
      const sIsYou = Boolean(p.isYou);
      const sBudget = sanitizeBudgetCap(p.budgetCap);
      const sVibe = p.ageOrVibe.trim().slice(0, 120) || 'Thoughtful Holiday Recipient';
      const sHobbies = sanitizeHobbies(p.hobbies, 5);
      const sMonogram = sanitizeMonogram(p.monogram, sName);
      const sKnit = sanitizeKnitStyle(p.knitStyle);
      const sPrimary = sanitizeHexColor(p.primaryColor, '#9b2226');
      const sAccent = sanitizeHexColor(p.accentColor, '#e9d8a6');
      const sCuff = sanitizeHexColor(p.cuffColor, DEFAULT_CUFF_COLOR);
      const sLoc = sanitizeLocation(
        p.locationLabel || loc.locationLabel,
        p.lat ?? loc.lat,
        p.lng ?? loc.lng,
        p.id
      );

      const existing = existingById.get(docId);
      if (!existing) {
        batch.set(targetRef, {
          ownerUid: account.uid,
          stockingId: p.id,
          name: sName,
          isYou: sIsYou,
          budgetCap: sBudget,
          ageOrVibe: sVibe,
          hobbies: sHobbies,
          monogram: sMonogram,
          knitStyle: sKnit,
          primaryColor: sPrimary,
          accentColor: sAccent,
          cuffColor: sCuff,
          locationLabel: sLoc.locationLabel,
          lat: sLoc.lat,
          lng: sLoc.lng,
          isPublic: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        pendingOps += 1;
      } else {
        const d = existing.data;
        const exHobbies = Array.isArray(d.hobbies) ? d.hobbies.map(String) : [];
        const same =
          d.name === sName &&
          Boolean(d.isYou) === sIsYou &&
          Number(d.budgetCap) === sBudget &&
          d.ageOrVibe === sVibe &&
          JSON.stringify(exHobbies) === JSON.stringify(sHobbies) &&
          d.monogram === sMonogram &&
          d.knitStyle === sKnit &&
          d.primaryColor === sPrimary &&
          d.accentColor === sAccent &&
          d.cuffColor === sCuff &&
          d.locationLabel === sLoc.locationLabel &&
          Number(d.lat) === sLoc.lat &&
          Number(d.lng) === sLoc.lng;

        if (!same) {
          batch.update(targetRef, {
            name: sName,
            isYou: sIsYou,
            budgetCap: sBudget,
            ageOrVibe: sVibe,
            hobbies: sHobbies,
            monogram: sMonogram,
            knitStyle: sKnit,
            primaryColor: sPrimary,
            accentColor: sAccent,
            cuffColor: sCuff,
            locationLabel: sLoc.locationLabel,
            lat: sLoc.lat,
            lng: sLoc.lng,
            updatedAt: serverTimestamp(),
          });
          pendingOps += 1;
        }
      }
    });

    existingById.forEach((entry, id) => {
      if (!desiredIds.has(id)) {
        batch.delete(entry.ref);
        pendingOps += 1;
      }
    });

    if (pendingOps > 0) {
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribePublicProfiles(
  onData: (profiles: PublicProfile[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'publicProfiles';
  const q = query(
    collection(db, 'publicProfiles'),
    where('isPublic', '==', true),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: PublicProfile[] = snapshot.docs.map((d) => {
        const data = d.data();
        const uid = String(data.uid || d.id);
        const displayName = String(data.displayName || 'Holiday Elf');
        const hasValidLoc =
          typeof data.lat === 'number' &&
          typeof data.lng === 'number' &&
          Number.isFinite(data.lat) &&
          Number.isFinite(data.lng) &&
          Boolean(data.locationLabel);
        const fallbackLoc = hasValidLoc ? null : getFallbackLocationForProfile(uid);

        return {
          uid,
          displayName,
          photoUrl: String(data.photoUrl || ''),
          ageOrVibe: String(data.ageOrVibe || 'Cozy Holiday Giver'),
          hobbies: Array.isArray(data.hobbies) ? data.hobbies.map(String) : [],
          budgetCap: sanitizeBudgetCap(data.budgetCap),
          monogram: sanitizeMonogram(data.monogram, displayName),
          knitStyle: sanitizeKnitStyle(data.knitStyle),
          primaryColor: sanitizeHexColor(data.primaryColor, '#9b2226'),
          accentColor: sanitizeHexColor(data.accentColor, '#e9d8a6'),
          stockingCount: Math.max(0, Math.floor(Number(data.stockingCount ?? 1))),
          locationLabel: hasValidLoc
            ? String(data.locationLabel).slice(0, 80)
            : fallbackLoc!.locationLabel,
          lat: hasValidLoc ? Number(data.lat) : fallbackLoc!.lat,
          lng: hasValidLoc ? Number(data.lng) : fallbackLoc!.lng,
        };
      });
      list.sort((a, b) => a.displayName.localeCompare(b.displayName));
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

export function subscribePublicStockings(
  onData: (stockings: PublicStocking[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'publicStockings';
  const q = query(
    collection(db, 'publicStockings'),
    where('isPublic', '==', true),
    limit(300)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: PublicStocking[] = snapshot.docs.map((d) => {
        const data = d.data();
        const ownerUid = String(data.ownerUid || '');
        const stockingId = String(data.stockingId || d.id);
        const name = String(data.name || 'Holiday Stocking');
        const hasValidLoc =
          typeof data.lat === 'number' &&
          typeof data.lng === 'number' &&
          Number.isFinite(data.lat) &&
          Number.isFinite(data.lng) &&
          Boolean(data.locationLabel);

        return {
          id: d.id,
          ownerUid,
          stockingId,
          name,
          isYou: Boolean(data.isYou),
          budgetCap: sanitizeBudgetCap(data.budgetCap),
          ageOrVibe: String(data.ageOrVibe || 'Thoughtful Holiday Recipient'),
          hobbies: Array.isArray(data.hobbies) ? data.hobbies.map(String) : [],
          monogram: sanitizeMonogram(data.monogram, name),
          knitStyle: sanitizeKnitStyle(data.knitStyle),
          primaryColor: sanitizeHexColor(data.primaryColor, '#9b2226'),
          accentColor: sanitizeHexColor(data.accentColor, '#e9d8a6'),
          cuffColor: sanitizeHexColor(data.cuffColor, DEFAULT_CUFF_COLOR),
          ...(hasValidLoc
            ? {
                locationLabel: String(data.locationLabel).slice(0, 80),
                lat: Number(data.lat),
                lng: Number(data.lng),
              }
            : {}),
        };
      });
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

export function subscribePublicWishlists(
  onData: (items: WishlistItem[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'wishlists';
  const q = query(
    collection(db, 'wishlists'),
    where('isPublic', '==', true),
    limit(200)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: WishlistItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        const ownerName = String(data.ownerName || 'Holiday Elf');
        return {
          id: d.id,
          ownerUid: String(data.ownerUid || ''),
          ownerName,
          ownerPhotoUrl: String(data.ownerPhotoUrl || ''),
          ownerMonogram: sanitizeMonogram(data.ownerMonogram, ownerName),
          title: String(data.title || 'Holiday Wish'),
          estimatedPrice: sanitizeBudgetCap(data.estimatedPrice),
          category: String(data.category || 'Hobby Gem'),
          note: String(data.note || ''),
          noticedBy: String(data.noticedBy || ''),
          noticedByUid: String(data.noticedByUid || ''),
          gifted: Boolean(data.gifted),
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

export async function createWishlistItem(
  account: UserAccount,
  input: {
    title: string;
    estimatedPrice: number;
    category: string;
    note: string;
  }
): Promise<void> {
  const newRef = doc(collection(db, 'wishlists'));
  const path = `wishlists/${newRef.id}`;
  const price = Math.min(Math.max(Math.round(Number(input.estimatedPrice || 10) * 100) / 100, 1), 500);
  try {
    await setDoc(newRef, {
      ownerUid: account.uid,
      ownerName: account.displayName.trim().slice(0, 60) || 'Holiday Elf',
      ownerPhotoUrl: (account.photoUrl || '').trim().slice(0, 500),
      ownerMonogram: sanitizeMonogram(account.monogram, account.displayName),
      title: input.title.trim().slice(0, 120) || 'Cozy Holiday Wish',
      estimatedPrice: price,
      category: input.category.trim().slice(0, 40) || 'Hobby Gem',
      note: input.note.trim().slice(0, 260),
      isPublic: true,
      noticedBy: '',
      noticedByUid: '',
      gifted: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleNoticeWishlistItem(
  item: WishlistItem,
  viewerUid: string,
  viewerName: string
): Promise<void> {
  const path = `wishlists/${item.id}`;
  const ref = doc(db, 'wishlists', item.id);
  try {
    if (!item.noticedByUid) {
      await updateDoc(ref, {
        noticedBy: viewerName.trim().slice(0, 60) || 'Secret Santa Elf',
        noticedByUid: viewerUid,
        updatedAt: serverTimestamp(),
      });
    } else if (item.noticedByUid === viewerUid) {
      await updateDoc(ref, {
        noticedBy: '',
        noticedByUid: '',
        gifted: false,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleWishlistGifted(
  itemId: string,
  nextGifted: boolean
): Promise<void> {
  const path = `wishlists/${itemId}`;
  try {
    await updateDoc(doc(db, 'wishlists', itemId), {
      gifted: Boolean(nextGifted),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWishlistItem(itemId: string): Promise<void> {
  const path = `wishlists/${itemId}`;
  try {
    await deleteDoc(doc(db, 'wishlists', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminUpdateWishlistNotice(
  itemId: string,
  noticedBy: string,
  noticedByUid: string,
  gifted: boolean
): Promise<void> {
  const path = `wishlists/${itemId}`;
  try {
    await updateDoc(doc(db, 'wishlists', itemId), {
      noticedBy: noticedBy.trim().slice(0, 60),
      noticedByUid: noticedByUid.trim().slice(0, 128),
      gifted: Boolean(gifted),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
