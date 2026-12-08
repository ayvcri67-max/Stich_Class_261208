import type { AppView } from './Header';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-light-outline bg-light-surface">
      <div className="max-w-6xl mx-auto px-page-margin py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md text-light-on-surface-variant">
        <span className="font-body text-body-md">
          이음 학습 상담 · 학습자를 위한 AI 공부 가이드
        </span>
        <div className="flex items-center gap-gutter-lg">
          <button
            type="button"
            onClick={() => onNavigate('chatbot')}
            className="font-label text-label-md text-light-on-surface hover:text-light-secondary transition-colors cursor-pointer whitespace-nowrap"
          >
            챗봇 상담
          </button>
          <button
            type="button"
            onClick={() => onNavigate('account')}
            className="font-label text-label-md text-light-on-surface hover:text-light-secondary transition-colors cursor-pointer whitespace-nowrap"
          >
            회원정보 관리
          </button>
        </div>
      </div>
    </footer>
  );
}
