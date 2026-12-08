import { deleteUser } from 'firebase/auth';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

// Validation constants synchronized verbatim with firebase-blueprint.json
export const BLUEPRINT_CONSTRAINTS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ID_MAX_LENGTH: 128,
  NAME_MIN_LENGTH: 1,
  NAME_MAX_LENGTH: 100,
  EMAIL_MAX_LENGTH: 254,
  LEARNING_GOAL_MAX_LENGTH: 300,
  CONTENT_MIN_LENGTH: 1,
  CONTENT_MAX_LENGTH: 8000,
} as const;

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  learningGoal: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface StoredChatMessage {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAtMs: number;
}

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  return Date.now();
}

function sanitizeName(raw: string | null | undefined, email: string): string {
  const trimmed = (raw || '').trim();
  if (trimmed.length >= BLUEPRINT_CONSTRAINTS.NAME_MIN_LENGTH) {
    return trimmed.slice(0, BLUEPRINT_CONSTRAINTS.NAME_MAX_LENGTH);
  }
  const emailPrefix = email.split('@')[0]?.trim() || '학습자';
  return emailPrefix.slice(0, BLUEPRINT_CONSTRAINTS.NAME_MAX_LENGTH);
}

function sanitizeEmail(raw: string | null | undefined): string {
  const trimmed = (raw || '').trim();
  if (trimmed.length >= 3) {
    return trimmed.slice(0, BLUEPRINT_CONSTRAINTS.EMAIL_MAX_LENGTH);
  }
  return 'user@example.com';
}

const inFlightProfileEnsures = new Map<string, Promise<UserProfile | null>>();

export function ensureUserProfile(
  user: User,
  preferredName?: string
): Promise<UserProfile | null> {
  const existingPromise = inFlightProfileEnsures.get(user.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const task = (async (): Promise<UserProfile | null> => {
    const userPath = `users/${user.uid}`;
    const userRef = doc(db, 'users', user.uid);

    let snapshot;
    try {
      snapshot = await getDoc(userRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath, user);
    }

    if (snapshot.exists()) {
      const data = snapshot.data();
      return {
        uid: String(data.uid || user.uid),
        name: String(data.name || ''),
        email: String(data.email || user.email || ''),
        learningGoal: String(data.learningGoal || ''),
        createdAtMs: toMillis(data.createdAt),
        updatedAtMs: toMillis(data.updatedAt),
      };
    }

    const email = sanitizeEmail(user.email);
    const name = sanitizeName(preferredName || user.displayName, email);

    try {
      await setDoc(userRef, {
        uid: user.uid,
        name,
        email,
        learningGoal: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      // If another tab created the document concurrently, verify via getDoc before failing
      try {
        const retrySnap = await getDoc(userRef);
        if (retrySnap.exists()) {
          const data = retrySnap.data();
          return {
            uid: String(data.uid || user.uid),
            name: String(data.name || ''),
            email: String(data.email || user.email || ''),
            learningGoal: String(data.learningGoal || ''),
            createdAtMs: toMillis(data.createdAt),
            updatedAtMs: toMillis(data.updatedAt),
          };
        }
      } catch {
        // Fall through to structured error reporting for the original create failure
      }
      handleFirestoreError(error, OperationType.CREATE, userPath, user);
    }

    return {
      uid: user.uid,
      name,
      email,
      learningGoal: '',
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };
  })().finally(() => {
    inFlightProfileEnsures.delete(user.uid);
  });

  inFlightProfileEnsures.set(user.uid, task);
  return task;
}

export async function updateUserProfile(
  user: User,
  updates: { name: string; email: string; learningGoal: string }
): Promise<UserProfile> {
  const cleanName = updates.name.trim().slice(0, BLUEPRINT_CONSTRAINTS.NAME_MAX_LENGTH);
  const cleanEmail = updates.email.trim().slice(0, BLUEPRINT_CONSTRAINTS.EMAIL_MAX_LENGTH);
  const cleanGoal = updates.learningGoal
    .trim()
    .slice(0, BLUEPRINT_CONSTRAINTS.LEARNING_GOAL_MAX_LENGTH);

  if (cleanName.length < BLUEPRINT_CONSTRAINTS.NAME_MIN_LENGTH) {
    throw new Error('이름을 1자 이상 입력해 주세요.');
  }
  if (cleanEmail.length < 3 || !cleanEmail.includes('@')) {
    throw new Error('올바른 이메일 형식을 입력해 주세요.');
  }

  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  try {
    await updateDoc(userRef, {
      name: cleanName,
      email: cleanEmail,
      learningGoal: cleanGoal,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath, user);
  }

  return {
    uid: user.uid,
    name: cleanName,
    email: cleanEmail,
    learningGoal: cleanGoal,
    createdAtMs: Date.now(),
    updatedAtMs: Date.now(),
  };
}

export async function loadChatMessages(user: User): Promise<StoredChatMessage[]> {
  const messagesPath = `users/${user.uid}/messages`;
  try {
    const q = query(
      collection(db, 'users', user.uid, 'messages'),
      where('userId', '==', user.uid),
      limit(100)
    );
    const snap = await getDocs(q);
    const items: StoredChatMessage[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        userId: String(data.userId || user.uid),
        role: data.role === 'assistant' ? 'assistant' : 'user',
        content: String(data.content || ''),
        createdAtMs: toMillis(data.createdAt),
      };
    });
    items.sort((a, b) => a.createdAtMs - b.createdAtMs || a.id.localeCompare(b.id));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, messagesPath, user);
  }
}

export async function saveChatMessage(
  user: User,
  role: 'user' | 'assistant',
  content: string
): Promise<StoredChatMessage> {
  const cleanContent = content.trim().slice(0, BLUEPRINT_CONSTRAINTS.CONTENT_MAX_LENGTH);
  if (cleanContent.length < BLUEPRINT_CONSTRAINTS.CONTENT_MIN_LENGTH) {
    throw new Error('메시지 내용이 비어 있습니다.');
  }

  await ensureUserProfile(user);

  const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const msgPath = `users/${user.uid}/messages/${id}`;

  try {
    await setDoc(doc(db, 'users', user.uid, 'messages', id), {
      id,
      userId: user.uid,
      role,
      content: cleanContent,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, msgPath, user);
  }

  return {
    id,
    userId: user.uid,
    role,
    content: cleanContent,
    createdAtMs: Date.now(),
  };
}

export async function clearChatMessages(user: User): Promise<void> {
  const messagesPath = `users/${user.uid}/messages`;
  try {
    const q = query(
      collection(db, 'users', user.uid, 'messages'),
      where('userId', '==', user.uid),
      limit(100)
    );
    const snap = await getDocs(q);
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => {
      batch.delete(d.ref);
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, messagesPath, user);
  }
}

export async function deleteAccountAndData(user: User): Promise<void> {
  await clearChatMessages(user);
  const userPath = `users/${user.uid}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, userPath, user);
  }
  await deleteUser(user);
}
