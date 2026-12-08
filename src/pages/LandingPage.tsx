import { useAuth } from '../contexts/AuthContext';
import type { AppView } from '../components/Header';

interface LandingPageProps {
  onNavigate: (view: AppView) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const { user } = useAuth();

  return (
    <main className="flex-1 flex items-center">
      <div className="w-full max-w-6xl mx-auto px-page-margin py-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          {/* Left Copy & Entry Points */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface break-keep text-balance">
                혼자 고민하던 공부, 이제 차분하게 물어보세요
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                이음 학습 상담은 개념 이해가 막힐 때나 시험 대비 계획을 세울 때, 학습자의 질문에 맞춰 단계별 공부 방향을 안내하는 학습 상담 챗봇 서비스입니다.
              </p>
            </div>

            {/* Primary CTA & Account Entry Points */}
            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
              <button
                type="button"
                onClick={() => onNavigate('chatbot')}
                className="uiverse-skew-wipe-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline focus-visible:ring-offset-2 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chat_bubble_outline
                </span>
                <span>상담 시작하기</span>
              </button>

              {user ? (
                <button
                  type="button"
                  onClick={() => onNavigate('account')}
                  className="inline-flex items-center justify-center px-gutter-lg py-3.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline whitespace-nowrap cursor-pointer"
                >
                  회원정보 관리
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('login')}
                    className="inline-flex items-center justify-center px-gutter-lg py-3.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline whitespace-nowrap cursor-pointer"
                  >
                    로그인
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('signup')}
                    className="inline-flex items-center justify-center px-gutter-md py-3.5 rounded-DEFAULT text-light-on-surface font-label text-label-lg underline transition-colors duration-150 hover:text-light-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline whitespace-nowrap cursor-pointer"
                  >
                    회원가입
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Editorial Conversation Preview */}
          <div className="lg:col-span-6">
            <article className="rounded-md border border-light-outline bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg shadow-[4px_4px_0px_0px_#000000]">
              <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline/20 pb-gutter-md">
                <div className="flex items-center gap-gutter-sm shrink-0">
                  <span className="inline-flex items-center px-gutter-sm py-1 rounded-full border border-light-outline bg-light-secondary-container text-light-on-secondary-container font-label text-label-md shrink-0">
                    학습 상담 예시
                  </span>
                  <h2 className="font-title text-title-md text-light-on-surface shrink-0">
                    실시간 질문과 답변
                  </h2>
                </div>
                <span className="font-label text-label-md text-light-on-surface-variant shrink-0">
                  1:1 상담
                </span>
              </header>

              <div className="flex flex-col gap-gutter-md">
                {/* Learner Message */}
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-md border border-light-outline bg-light-surface-container-low px-gutter-md py-3 text-light-on-surface">
                    <p className="font-body text-body-md text-pretty">
                      파이썬을 처음 시작하는데, 기초 문법부터 간단한 실습까지 하루 1시간씩 공부 계획을 어떻게 세우면 좋을까요?
                    </p>
                  </div>
                </div>

                {/* Chatbot Reply */}
                <div className="flex justify-start">
                  <div className="max-w-[90%] rounded-md border border-light-outline bg-light-surface-container-lowest px-gutter-md py-3.5 flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-light-on-surface font-medium">
                      학습 상담 AI
                    </span>
                    <p className="font-body text-body-md text-light-on-surface text-pretty">
                      첫 2주는 변수·조건문·반복문 등 기초 문법에 매일 40분 개념 학습 + 20분 손코딩을 배정하고, 3주차부터는 리스트·딕셔너리를 활용한 미니 프로젝트로 넘어가 보세요.
                    </p>
                  </div>
                </div>
              </div>

              <footer className="pt-gutter-sm border-t border-light-outline/20 flex items-center justify-between gap-gutter-md">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  학습에 대해 궁금한 점을 물어보세요.
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('chatbot')}
                  className="inline-flex items-center gap-1 font-label text-label-lg text-light-on-surface underline hover:text-light-secondary shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <span>바로 질문하기</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </footer>
            </article>
          </div>
        </div>
      </div>
    </main>
  );
}
