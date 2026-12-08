import React, { useState } from 'react';
import { GoogleIcon } from '../components/GoogleIcon';
import { useAuth } from '../contexts/AuthContext';
import type { AppView } from '../components/Header';

interface LoginPageProps {
  onNavigate: (view: AppView) => void;
}

export function LoginPage({ onNavigate }: LoginPageProps) {
  const { authError, clearAuthError, signInWithEmail, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const ok = await signInWithEmail(email, password);
    setSubmitting(false);
    if (ok) {
      onNavigate('chatbot');
    }
  };

  const handleGoogleLogin = async () => {
    if (submitting) return;
    setSubmitting(true);
    const ok = await signInWithGoogle();
    setSubmitting(false);
    if (ok) {
      onNavigate('chatbot');
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center px-page-margin py-section">
      <article className="w-full max-w-md rounded-md border border-light-outline bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg shadow-[4px_4px_0px_0px_#000000]">
        <header className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-md-mobile md:text-headline-md text-light-on-surface">
            로그인
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-balance">
            기존 계정으로 로그인하고 학습 상담을 이어가세요.
          </p>
        </header>

        {authError && (
          <div
            role="alert"
            className="rounded-DEFAULT border border-light-outline bg-light-error-container text-light-on-error-container px-gutter-md py-3 font-body text-label-md"
          >
            {authError}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="flex flex-col gap-gutter-md">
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
                  clearAuthError();
                  setEmail(e.target.value);
                }}
                placeholder="name@example.com"
                inputMode="email"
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
                clearAuthError();
                setPassword(e.target.value);
              }}
              placeholder="비밀번호를 입력해 주세요"
              autoComplete="current-password"
              required
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-3 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-tertiary focus:ring-1 focus:ring-light-tertiary focus:outline-none transition-colors duration-150"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="uiverse-skew-wipe-btn mt-gutter-sm w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline focus-visible:ring-offset-2 disabled:opacity-60"
          >
            <span>{submitting ? '로그인 중...' : '로그인'}</span>
          </button>
        </form>

        <div className="flex items-center gap-gutter-sm">
          <div className="h-px flex-1 bg-light-outline/20" />
          <span className="font-label text-label-sm text-light-on-surface-variant">또는</span>
          <div className="h-px flex-1 bg-light-outline/20" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-DEFAULT border border-light-outline bg-light-surface-container-low text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors duration-150 disabled:opacity-60 cursor-pointer"
        >
          <GoogleIcon />
          <span>Google 계정으로 로그인</span>
        </button>

        {/* Link to Sign Up */}
        <footer className="pt-gutter-md border-t border-light-outline/20 flex items-center justify-center gap-gutter-sm">
          <span className="font-body text-body-md text-light-on-surface-variant">
            아직 계정이 없으신가요?
          </span>
          <button
            type="button"
            onClick={() => {
              clearAuthError();
              onNavigate('signup');
            }}
            className="font-label text-label-lg text-light-on-surface underline hover:text-light-secondary cursor-pointer"
          >
            회원가입
          </button>
        </footer>
      </article>
    </main>
  );
}
