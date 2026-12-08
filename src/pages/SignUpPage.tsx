import React, { useState } from 'react';
import { GoogleIcon } from '../components/GoogleIcon';
import { useAuth } from '../contexts/AuthContext';
import type { AppView } from '../components/Header';

interface SignUpPageProps {
  onNavigate: (view: AppView) => void;
}

export function SignUpPage({ onNavigate }: SignUpPageProps) {
  const { authError, clearAuthError, signUpWithEmail, signInWithGoogle } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setLocalError(null);
    clearAuthError();

    if (name.trim().length < 1 || name.trim().length > 100) {
      setLocalError('이름은 1자 이상 100자 이하로 입력해 주세요.');
      return;
    }
    if (password.length < 8) {
      setLocalError('비밀번호는 8자 이상으로 입력해 주세요.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
      return;
    }

    setSubmitting(true);
    const ok = await signUpWithEmail(name, email, password);
    setSubmitting(false);

    if (ok) {
      onNavigate('chatbot');
    }
  };

  const handleGoogleSignUp = async () => {
    if (submitting) return;
    setLocalError(null);
    clearAuthError();
    setSubmitting(true);
    const ok = await signInWithGoogle();
    setSubmitting(false);
    if (ok) {
      onNavigate('chatbot');
    }
  };

  const displayError = localError || authError;

  return (
    <main className="flex-1 flex items-center justify-center px-page-margin py-section">
      <article className="w-full max-w-md rounded-md border border-light-outline bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg shadow-[4px_4px_0px_0px_#000000]">
        <header className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-md-mobile md:text-headline-md text-light-on-surface">
            회원가입
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Google 계정 또는 이메일 정보로 학습 상담 계정을 만들어 보세요.
          </p>
        </header>

        {displayError && (
          <div
            role="alert"
            className="rounded-DEFAULT border border-light-outline bg-light-error-container text-light-on-error-container px-gutter-md py-3 font-body text-label-md"
          >
            {displayError}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignUp}
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-DEFAULT border border-light-outline bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg hover:opacity-90 transition-opacity duration-150 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline cursor-pointer"
        >
          <GoogleIcon />
          <span>{submitting ? 'Google 계정 연결 중...' : 'Google 계정으로 회원가입'}</span>
        </button>

        <div className="flex items-center gap-gutter-sm">
          <div className="h-px flex-1 bg-light-outline/20" />
          <span className="font-label text-label-sm text-light-on-surface-variant">
            또는 이메일로 가입
          </span>
          <div className="h-px flex-1 bg-light-outline/20" />
        </div>

        <form onSubmit={handleSignUp} className="flex flex-col gap-gutter-md">
          {/* Name Field */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">이름</span>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setLocalError(null);
                clearAuthError();
                setName(e.target.value);
              }}
              placeholder="이름을 입력해 주세요"
              maxLength={100}
              required
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-3 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-tertiary focus:ring-1 focus:ring-light-tertiary focus:outline-none transition-colors duration-150"
            />
          </label>

          {/* Email Field */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">이메일</span>
            <div className="relative flex items-center">
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none"
                aria-hidden="true"
              >
                mail
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setLocalError(null);
                  clearAuthError();
                  setEmail(e.target.value);
                }}
                placeholder="name@example.com"
                inputMode="email"
                maxLength={254}
                required
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low pl-10 pr-gutter-md py-3 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-tertiary focus:ring-1 focus:ring-light-tertiary focus:outline-none transition-colors duration-150"
              />
            </div>
          </label>

          {/* Password Field */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">비밀번호</span>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setLocalError(null);
                clearAuthError();
                setPassword(e.target.value);
              }}
              placeholder="8자 이상의 비밀번호를 입력해 주세요"
              autoComplete="new-password"
              required
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-3 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-tertiary focus:ring-1 focus:ring-light-tertiary focus:outline-none transition-colors duration-150"
            />
          </label>

          {/* Confirm Password Field */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">비밀번호 확인</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setLocalError(null);
                clearAuthError();
                setConfirmPassword(e.target.value);
              }}
              placeholder="비밀번호를 다시 입력해 주세요"
              autoComplete="new-password"
              required
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-3 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-tertiary focus:ring-1 focus:ring-light-tertiary focus:outline-none transition-colors duration-150"
            />
          </label>

          {/* Primary Sign Up Button */}
          <button
            type="submit"
            disabled={submitting}
            className="mt-gutter-sm w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-DEFAULT border border-light-outline bg-light-primary text-light-on-primary font-label text-label-lg transition-opacity duration-150 hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline focus-visible:ring-offset-2 cursor-pointer"
          >
            <span>{submitting ? '가입 처리 중...' : '이메일로 회원가입'}</span>
          </button>
        </form>

        {/* Link to Login */}
        <footer className="pt-gutter-md border-t border-light-outline/20 flex items-center justify-center gap-gutter-sm">
          <span className="font-body text-body-md text-light-on-surface-variant">
            이미 계정이 있으신가요?
          </span>
          <button
            type="button"
            onClick={() => {
              clearAuthError();
              onNavigate('login');
            }}
            className="font-label text-label-lg text-light-on-surface underline hover:text-light-secondary cursor-pointer"
          >
            로그인
          </button>
        </footer>
      </article>
    </main>
  );
}
