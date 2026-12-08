import { useAuth } from '../contexts/AuthContext';

export type AppView = 'landing' | 'chatbot' | 'login' | 'signup' | 'account';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

export function Header({ currentView, onNavigate }: HeaderProps) {
  const { user, logout } = useAuth();
  const isAuthView = currentView === 'login' || currentView === 'signup';

  const handleLogout = async () => {
    await logout();
    onNavigate('landing');
  };

  if (isAuthView) {
    return (
      <header className="border-b border-light-outline bg-light-surface">
        <div className="max-w-6xl mx-auto px-page-margin py-gutter-md flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-gutter-sm text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline rounded-DEFAULT px-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-DEFAULT border border-light-outline bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                menu_book
              </span>
            </span>
            <span className="font-title text-title-md whitespace-nowrap">이음 학습 상담</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="font-label text-label-md text-light-on-surface hover:text-light-secondary transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            처음으로
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="border-b border-light-outline bg-light-surface sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-gutter-sm text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline rounded-DEFAULT px-1 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="w-8 h-8 rounded-DEFAULT border border-light-outline bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              menu_book
            </span>
          </span>
          <span className="font-title text-title-md whitespace-nowrap">이음 학습 상담</span>
        </button>

        <nav aria-label="주요 메뉴" className="flex items-center gap-gutter-xs sm:gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('chatbot')}
            aria-current={currentView === 'chatbot' ? 'page' : undefined}
            className={`px-gutter-sm sm:px-gutter-md py-2 rounded-full font-label text-label-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'chatbot'
                ? 'bg-light-inverse-surface text-light-inverse-on-surface'
                : 'text-light-on-surface hover:text-light-secondary'
            }`}
          >
            챗봇 상담
          </button>

          <button
            type="button"
            onClick={() => onNavigate('account')}
            aria-current={currentView === 'account' ? 'page' : undefined}
            className={`px-gutter-sm sm:px-gutter-md py-2 rounded-full font-label text-label-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'account'
                ? 'bg-light-inverse-surface text-light-inverse-on-surface'
                : 'text-light-on-surface hover:text-light-secondary'
            }`}
          >
            회원정보 관리
          </button>

          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center px-gutter-sm sm:px-gutter-md py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline whitespace-nowrap shrink-0 cursor-pointer"
            >
              로그아웃
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="inline-flex items-center justify-center px-gutter-sm sm:px-gutter-md py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline whitespace-nowrap shrink-0 cursor-pointer"
              >
                로그인
              </button>
              {currentView === 'landing' && (
                <button
                  type="button"
                  onClick={() => onNavigate('signup')}
                  className="hidden sm:inline-flex px-gutter-md py-2 rounded-DEFAULT text-light-on-surface font-label text-label-lg transition-colors duration-150 hover:text-light-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  회원가입
                </button>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
