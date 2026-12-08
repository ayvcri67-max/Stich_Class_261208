import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  clearChatMessages,
  loadChatMessages,
  saveChatMessage,
} from '../lib/firestoreService';

interface DisplayMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timeLabel: string;
}

const DEFAULT_WELCOME_MESSAGES: DisplayMessage[] = [
  {
    id: 'sample-user',
    role: 'user',
    content:
      '파이썬을 처음 시작하려고 하는데, 4주 동안 기초 문법부터 실습까지 공부 계획을 어떻게 세우면 좋을까요?',
    timeLabel: '예시 질문',
  },
  {
    id: 'sample-assistant',
    role: 'assistant',
    content: [
      '4주 기준으로 개념 학습과 손코딩 실습을 균형 있게 나누면 지치지 않고 완주할 수 있습니다.',
      '',
      '- **1주차 (기초 문법 · 하루 60분):** 변수, 자료형, 조건문·반복문을 익히고 짧은 예제 5개씩 직접 타이핑해 보세요.',
      '- **2주차 (함수·자료구조 · 하루 60분):** 리스트, 딕셔너리, 함수 정의를 연습하며 자주 쓰는 패턴을 노트에 정리합니다.',
      '- **3~4주차 (미니 프로젝트 · 하루 70분):** 파일 입출력과 간단한 자동화 스크립트(할 일 목록, 성적 계산기 등)를 직접 만들어 보며 복습하세요.',
      '',
      '하루에 투자할 수 있는 시간이나 현재 프로그래밍 경험을 알려주시면 맞춤형 주간 계획표로 조정해 드릴게요.',
    ].join('\n'),
    timeLabel: '학습 가이드',
  },
];

const QUICK_PROMPTS = [
  '파이썬 4주 공부 계획 수립해 줘',
  '비전공자 하루 1시간 파이썬 루틴 추천해 줘',
  '파이썬 기초 문법 다음 단계 학습법 알려줘',
];

function formatKoreanTime(ms: number): string {
  return new Intl.DateTimeFormat('ko-KR', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms));
}

function renderFormattedInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedReplyContent({ content }: { content: string }) {
  const lines = content.split('\n');
  const blocks: Array<{ type: 'p'; text: string } | { type: 'ul'; items: string[] }> = [];
  let currentList: string[] = [];

  const flushList = () => {
    if (currentList.length > 0) {
      blocks.push({ type: 'ul', items: currentList });
      currentList = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }
    if (line.startsWith('- ') || line.startsWith('* ') || /^\d+\.\s/.test(line)) {
      const cleaned = line.replace(/^([-*]|\d+\.)\s+/, '');
      currentList.push(cleaned);
    } else {
      flushList();
      blocks.push({ type: 'p', text: line });
    }
  }
  flushList();

  return (
    <div className="flex flex-col gap-gutter-md">
      {blocks.map((block, index) => {
        if (block.type === 'ul') {
          return (
            <ul
              key={index}
              className="flex flex-col gap-gutter-sm text-body-md text-light-on-surface pl-gutter-md list-disc"
            >
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="font-body text-body-md">
                  {renderFormattedInline(item)}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="font-body text-body-lg text-light-on-surface text-pretty">
            {renderFormattedInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}

export function ChatbotPage() {
  const { user, profile, authReady } = useAuth();
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!authReady) return;

    if (!user) {
      setMessages([]);
      setHistoryLoaded(true);
      return;
    }

    let cancelled = false;
    setHistoryLoaded(false);
    loadChatMessages(user)
      .then((stored) => {
        if (cancelled) return;
        setMessages(
          stored.map((m) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            timeLabel: formatKoreanTime(m.createdAtMs),
          }))
        );
        setHistoryLoaded(true);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Failed to load chat history:', err);
        setChatError('이전 상담 내역을 불러오는 중 문제가 발생했습니다.');
        setHistoryLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const visibleMessages =
    messages.length > 0 ? messages : historyLoaded ? DEFAULT_WELCOME_MESSAGES : [];

  const handleClearHistory = async () => {
    if (sending || clearing) return;
    setChatError(null);
    if (user) {
      setClearing(true);
      try {
        await clearChatMessages(user);
        setMessages([]);
      } catch {
        setChatError('대화 내역을 초기화하는 중 문제가 발생했습니다.');
      } finally {
        setClearing(false);
      }
    } else {
      setMessages([]);
    }
  };

  const sendMessageText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    setChatError(null);
    setInput('');
    setSending(true);

    const nowLabel = formatKoreanTime(Date.now());
    const localUserMsg: DisplayMessage = {
      id: `local_${Date.now()}_u`,
      role: 'user',
      content: trimmed,
      timeLabel: nowLabel,
    };

    const nextConversation = [...messages, localUserMsg];
    setMessages(nextConversation);

    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 50);

    try {
      if (user) {
        await saveChatMessage(user, 'user', trimmed);
      }

      const apiMessages = nextConversation.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          learningGoal: profile?.learningGoal || '',
          userName: profile?.name || '',
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || '상담 답변을 불러오지 못했습니다.');
      }

      const replyText = data.reply;
      const assistantMsg: DisplayMessage = {
        id: `local_${Date.now()}_a`,
        role: 'assistant',
        content: replyText,
        timeLabel: formatKoreanTime(Date.now()),
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (user) {
        await saveChatMessage(user, 'assistant', replyText);
      }

      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 50);
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : '상담 응답을 받아오는 중 오류가 발생했습니다.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendMessageText(input);
  };

  return (
    <main className="flex-1 flex flex-col max-w-3xl w-full mx-auto px-page-margin py-gutter-xl gap-gutter-lg">
      {/* Screen Title */}
      <div className="flex flex-wrap items-end justify-between gap-gutter-md border-b border-light-outline pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-md-mobile md:text-headline-md text-light-on-surface">
            학습 상담 챗봇
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-balance">
            공부 방법, 개념 질문, 시험 일정 조율까지 무엇이든 편하게 질문해 보세요.
          </p>
          {profile?.learningGoal && (
            <p className="font-label text-label-md text-light-on-surface-variant pt-1">
              <span>현재 학습 목표</span>
              <span aria-hidden="true"> · </span>
              <span className="text-light-on-surface">{profile.learningGoal}</span>
            </p>
          )}
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleClearHistory}
            disabled={clearing || sending}
            className="inline-flex items-center gap-1 px-gutter-md py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              refresh
            </span>
            <span>{clearing ? '초기화 중...' : '새 상담 시작'}</span>
          </button>
        )}
      </div>

      {/* Conversation Area */}
      <section aria-label="대화 내역" className="flex-1 flex flex-col gap-gutter-lg">
        {!historyLoaded && (
          <div className="rounded-md border border-light-outline bg-light-surface-container-low p-gutter-lg font-body text-body-md text-light-on-surface-variant">
            상담 내역을 불러오는 중입니다...
          </div>
        )}

        {visibleMessages.map((msg) =>
          msg.role === 'user' ? (
            <div key={msg.id} className="flex flex-col items-end gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant px-1">
                나 · {msg.timeLabel}
              </span>
              <div className="max-w-[80%] rounded-md border border-light-outline bg-light-surface-container-low px-gutter-lg py-gutter-md text-light-on-surface">
                <p className="font-body text-body-lg text-pretty whitespace-pre-wrap">
                  {msg.content}
                </p>
              </div>
            </div>
          ) : (
            <div key={msg.id} className="flex flex-col items-start gap-gutter-xs">
              <div className="flex items-center gap-gutter-sm px-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-light-outline bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    psychology
                  </span>
                  <span>학습 상담 AI</span>
                </span>
                <span className="font-label text-label-md text-light-on-surface-variant">
                  {msg.timeLabel}
                </span>
              </div>
              <article className="max-w-[88%] rounded-md border border-light-outline bg-light-surface-container-lowest p-gutter-lg shadow-[4px_4px_0px_0px_#000000]">
                <FormattedReplyContent content={msg.content} />
              </article>
            </div>
          )
        )}

        {sending && (
          <div className="flex flex-col items-start gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm px-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-light-outline bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  psychology
                </span>
                <span>학습 상담 AI</span>
              </span>
              <span className="font-label text-label-md text-light-on-surface-variant">
                답변 작성 중
              </span>
            </div>
            <article className="max-w-[88%] rounded-md border border-light-outline bg-light-surface-container-lowest p-gutter-lg shadow-[4px_4px_0px_0px_#000000]">
              <p className="font-body text-body-md text-light-on-surface-variant">
                질문을 바탕으로 맞춤 학습 방향을 정리하고 있습니다...
              </p>
            </article>
          </div>
        )}

        {chatError && (
          <div
            role="alert"
            className="rounded-DEFAULT border border-light-outline bg-light-error-container text-light-on-error-container px-gutter-md py-3 font-body text-body-md flex items-center gap-gutter-sm"
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              error
            </span>
            <span>{chatError}</span>
          </div>
        )}

        {historyLoaded && messages.length === 0 && !sending && (
          <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendMessageText(prompt)}
                className="px-gutter-md py-2 rounded-DEFAULT border border-light-outline bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </section>

      {/* Question Input Form */}
      <form
        onSubmit={handleSubmit}
        className="sticky bottom-gutter-lg rounded-DEFAULT border border-light-outline bg-light-surface-container-low p-gutter-sm flex items-center gap-gutter-sm shadow-[4px_4px_0px_0px_#000000]"
      >
        <label htmlFor="chat-input" className="sr-only">
          학습 질문 입력
        </label>
        <input
          id="chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={sending}
          placeholder="학습에 대해 궁금한 점을 물어보세요."
          className="flex-1 min-w-0 border-0 bg-transparent px-gutter-md py-2.5 text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:ring-0 focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md sm:px-gutter-lg py-2.5 rounded-DEFAULT border border-light-outline bg-light-primary text-light-on-primary font-label text-label-lg transition-opacity duration-150 hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline shrink-0 whitespace-nowrap cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            send
          </span>
          <span>{sending ? '전송 중' : '전송'}</span>
        </button>
      </form>
    </main>
  );
}
