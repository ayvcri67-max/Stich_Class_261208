import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BLUEPRINT_CONSTRAINTS } from '../lib/firestoreService';
import type { AppView } from '../components/Header';

interface AccountPageProps {
  onNavigate: (view: AppView) => void;
}

export function AccountPage({ onNavigate }: AccountPageProps) {
  const {
    user,
    profile,
    authReady,
    profileLoading,
    saveProfile,
    removeAccount,
    signInWithGoogle,
  } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [learningGoal, setLearningGoal] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setEmail(profile.email);
      setLearningGoal(profile.learningGoal);
    }
  }, [profile]);

  if (!authReady || profileLoading) {
    return (
      <main className="flex-1 max-w-2xl w-full mx-auto px-page-margin py-section flex flex-col gap-gutter-xl">
        <div className="rounded-md border border-light-outline bg-light-surface-container-lowest p-gutter-xl shadow-[4px_4px_0px_0px_#000000]">
          <p className="font-body text-body-md text-light-on-surface-variant">
            회원 정보를 불러오는 중입니다...
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex-1 max-w-2xl w-full mx-auto px-page-margin py-section flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
            계정 관리
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            로그인하면 개인 학습 목표와 상담 내역을 안전하게 저장하고 관리할 수 있습니다.
          </p>
        </div>

        <article className="rounded-md border border-light-outline bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg shadow-[4px_4px_0px_0px_#000000]">
          <p className="font-body text-body-md text-light-on-surface">
            현재 로그인된 계정이 없습니다. 아래 방법으로 로그인하거나 새 계정을 만들어 주세요.
          </p>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-DEFAULT border border-light-outline bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 cursor-pointer"
            >
              로그인
            </button>
            <button
              type="button"
              onClick={() => onNavigate('signup')}
              className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-lg hover:opacity-90 cursor-pointer"
            >
              회원가입
            </button>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-DEFAULT border border-light-outline bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                account_circle
              </span>
              <span>Google 계정으로 로그인</span>
            </button>
          </div>
        </article>
      </main>
    );
  }

  const displayName = (profile?.name || name || '학습자').trim();
  const displayEmail = (profile?.email || email || user.email || '').trim();
  const initialChar = displayName.charAt(0) || '이';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSavedNotice(false);
    setFormError(null);

    if (name.trim().length < BLUEPRINT_CONSTRAINTS.NAME_MIN_LENGTH) {
      setFormError('이름을 입력해 주세요.');
      return;
    }

    setSaving(true);
    try {
      await saveProfile({ name, email, learningGoal });
      setSavedNotice(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '회원 정보 저장 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (deleting) return;
    setFormError(null);
    setDeleting(true);
    try {
      await removeAccount();
      onNavigate('landing');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '회원 탈퇴 처리 중 오류가 발생했습니다.');
      setDeleting(false);
    }
  };

  return (
    <main className="flex-1 max-w-2xl w-full mx-auto px-page-margin py-section flex flex-col gap-gutter-xl">
      {/* Page Header & Member Identity Block */}
      <div className="flex flex-col gap-gutter-md">
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
          계정 관리
        </h1>
        <div className="flex items-center gap-gutter-md">
          <div
            className="w-12 h-12 rounded-full border border-light-outline bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-title text-title-lg shrink-0"
            aria-hidden="true"
          >
            {initialChar}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-title text-title-md text-light-on-surface truncate">
              {displayName}
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant truncate">
              {displayEmail}
            </span>
          </div>
        </div>
      </div>

      {/* Member Information & Save Changes Card */}
      <article className="rounded-md border border-light-outline bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg shadow-[4px_4px_0px_0px_#000000]">
        <header className="flex flex-col gap-gutter-xs">
          <h2 className="font-title text-title-lg text-light-on-surface">회원 정보</h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-balance">
            등록된 회원 정보를 확인하고 수정할 수 있습니다.
          </p>
        </header>

        <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
          {/* Name */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">이름</span>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setSavedNotice(false);
                setName(e.target.value);
              }}
              maxLength={BLUEPRINT_CONSTRAINTS.NAME_MAX_LENGTH}
              placeholder="이름을 입력해 주세요"
              required
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-3 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-tertiary focus:ring-1 focus:ring-light-tertiary focus:outline-none transition-colors duration-150"
            />
          </label>

          {/* Email */}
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
                  setSavedNotice(false);
                  setEmail(e.target.value);
                }}
                maxLength={BLUEPRINT_CONSTRAINTS.EMAIL_MAX_LENGTH}
                placeholder="name@example.com"
                inputMode="email"
                required
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low pl-10 pr-gutter-md py-3 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-tertiary focus:ring-1 focus:ring-light-tertiary focus:outline-none transition-colors duration-150"
              />
            </div>
          </label>

          {/* Learning Goal */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">학습 목표</span>
            <input
              type="text"
              value={learningGoal}
              onChange={(e) => {
                setSavedNotice(false);
                setLearningGoal(e.target.value);
              }}
              maxLength={BLUEPRINT_CONSTRAINTS.LEARNING_GOAL_MAX_LENGTH}
              placeholder="현재 집중하고 있는 학습 목표를 입력해 주세요"
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-3 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-tertiary focus:ring-1 focus:ring-light-tertiary focus:outline-none transition-colors duration-150"
            />
          </label>

          {formError && (
            <div
              role="alert"
              className="rounded-DEFAULT border border-light-outline bg-light-error-container text-light-on-error-container px-gutter-md py-2.5 font-label text-label-md"
            >
              {formError}
            </div>
          )}

          {savedNotice && (
            <div className="rounded-DEFAULT border border-light-outline bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-2.5 font-label text-label-md">
              회원 정보가 저장되었습니다.
            </div>
          )}

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-light-outline/20">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-DEFAULT border border-light-outline bg-light-primary text-light-on-primary font-label text-label-lg transition-opacity duration-150 hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline cursor-pointer whitespace-nowrap"
            >
              <span>{saving ? '저장 중...' : '변경사항 저장'}</span>
            </button>
          </footer>
        </form>
      </article>

      {/* Visually Distinct Account Deletion Section */}
      <section
        aria-labelledby="delete-account-heading"
        className="rounded-md border border-light-outline bg-light-surface-container-low p-gutter-xl flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2
              id="delete-account-heading"
              className="font-title text-title-md text-light-on-surface"
            >
              계정 삭제
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              회원 탈퇴 시 저장된 계정 정보와 상담 내역이 영구적으로 삭제되며 복구할 수 없습니다.
            </p>
          </div>

          {!confirmDeleteOpen && (
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-DEFAULT border border-light-outline bg-light-error text-light-on-error font-label text-label-lg transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error shrink-0 whitespace-nowrap cursor-pointer"
            >
              회원 탈퇴
            </button>
          )}
        </div>

        {confirmDeleteOpen && (
          <div className="pt-gutter-md border-t border-light-outline/20 flex flex-wrap items-center justify-between gap-gutter-md">
            <span className="font-label text-label-md text-light-on-surface">
              정말로 계정을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
            </span>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                disabled={deleting}
                className="px-gutter-md py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="px-gutter-md py-2 rounded-DEFAULT border border-light-outline bg-light-error text-light-on-error font-label text-label-md disabled:opacity-60 cursor-pointer"
              >
                {deleting ? '삭제 중...' : '영구 삭제 확인'}
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
