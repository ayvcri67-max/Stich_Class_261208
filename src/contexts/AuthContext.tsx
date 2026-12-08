import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  deleteAccountAndData,
  ensureUserProfile,
  updateUserProfile,
} from '../lib/firestoreService';
import type { UserProfile } from '../lib/firestoreService';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  profileLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  saveProfile: (updates: { name: string; email: string; learningGoal: string }) => Promise<UserProfile>;
  removeAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapAuthErrorToKorean(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-email':
      return '올바른 이메일 주소를 입력해 주세요.';
    case 'auth/user-disabled':
      return '비활성화된 계정입니다. 관리자에게 문의해 주세요.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return '이메일 또는 비밀번호가 일치하지 않습니다.';
    case 'auth/email-already-in-use':
      return '이미 가입된 이메일 주소입니다. 로그인을 진행해 주세요.';
    case 'auth/weak-password':
      return '비밀번호는 8자 이상으로 설정해 주세요.';
    case 'auth/operation-not-allowed':
      return '현재 프로젝트에서 이메일/비밀번호 로그인이 아직 활성화되지 않았습니다. Google 계정으로 이용하거나 Firebase Console에서 이메일/비밀번호 인증을 활성화해 주세요.';
    case 'auth/popup-closed-by-user':
      return '로그인 창이 닫혔습니다. 다시 시도해 주세요.';
    case 'auth/popup-blocked':
      return '브라우저에서 팝업이 차단되었습니다. 팝업 차단을 해제한 뒤 다시 시도해 주세요.';
    case 'auth/requires-recent-login':
      return '보안을 위해 최근 로그인 확인이 필요합니다. 다시 로그인한 뒤 회원 탈퇴를 진행해 주세요.';
    default:
      return error instanceof Error ? error.message : '인증 처리 중 오류가 발생했습니다.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadProfileForUser = useCallback(async (firebaseUser: User | null, preferredName?: string) => {
    if (!firebaseUser) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }
    setProfileLoading(true);
    try {
      const loaded = await ensureUserProfile(firebaseUser, preferredName);
      setProfile(loaded);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      void loadProfileForUser(nextUser);
    });
    return unsubscribe;
  }, [loadProfileForUser]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await loadProfileForUser(cred.user);
      return true;
    } catch (error) {
      setAuthError(mapAuthErrorToKorean(error));
      return false;
    }
  }, [loadProfileForUser]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      setAuthError(null);
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        await loadProfileForUser(cred.user);
        return true;
      } catch (error) {
        setAuthError(mapAuthErrorToKorean(error));
        return false;
      }
    },
    [loadProfileForUser]
  );

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      setAuthError(null);
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: name.trim() });
        await loadProfileForUser(cred.user, name.trim());
        return true;
      } catch (error) {
        setAuthError(mapAuthErrorToKorean(error));
        return false;
      }
    },
    [loadProfileForUser]
  );

  const logout = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
    setProfile(null);
  }, []);

  const saveProfile = useCallback(
    async (updates: { name: string; email: string; learningGoal: string }) => {
      if (!auth.currentUser) {
        throw new Error('로그인이 필요합니다.');
      }
      const updated = await updateUserProfile(auth.currentUser, updates);
      setProfile((prev) => (prev ? { ...prev, ...updated } : updated));
      return updated;
    },
    []
  );

  const removeAccount = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('로그인이 필요합니다.');
    }
    try {
      await deleteAccountAndData(currentUser);
      setProfile(null);
      setUser(null);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      const isGoogleUser = currentUser.providerData.some(
        (p) => p.providerId === 'google.com'
      );
      if (code === 'auth/requires-recent-login' && isGoogleUser) {
        try {
          await reauthenticateWithPopup(currentUser, googleProvider);
          await deleteAccountAndData(currentUser);
          setProfile(null);
          setUser(null);
          return;
        } catch (reauthError) {
          const reauthMsg = mapAuthErrorToKorean(reauthError);
          setAuthError(reauthMsg);
          throw new Error(reauthMsg);
        }
      }
      const msg = mapAuthErrorToKorean(error);
      setAuthError(msg);
      throw new Error(msg);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        profileLoading,
        authError,
        clearAuthError,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        logout,
        saveProfile,
        removeAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
