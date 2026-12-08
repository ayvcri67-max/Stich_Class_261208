import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || '예기치 않은 오류가 발생했습니다.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center px-page-margin py-section">
          <article className="w-full max-w-md rounded-md border border-light-outline bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg shadow-[4px_4px_0px_0px_#000000]">
            <header className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-md-mobile text-light-on-surface">
                화면을 불러오는 중 문제가 발생했습니다
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                잠시 후 다시 시도해 주세요. 문제가 계속되면 새로고침해 주세요.
              </p>
            </header>
            <div className="rounded-DEFAULT border border-light-outline bg-light-error-container text-light-on-error-container px-gutter-md py-3 font-body text-label-md break-words">
              {this.state.message}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full inline-flex items-center justify-center px-gutter-lg py-3 rounded-DEFAULT border border-light-outline bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
            >
              페이지 새로고침
            </button>
          </article>
        </div>
      );
    }

    return this.props.children;
  }
}
