import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

interface IncomingChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequestBody {
  messages?: unknown;
  learningGoal?: unknown;
  userName?: unknown;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const body = (req.body || {}) as ChatRequestBody;
    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      res.status(400).json({ error: '질문 내용이 비어 있습니다.' });
      return;
    }

    const sanitizedMessages: IncomingChatMessage[] = [];
    for (const item of body.messages.slice(-20)) {
      if (
        item &&
        typeof item === 'object' &&
        'role' in item &&
        'content' in item &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string' &&
        item.content.trim().length > 0
      ) {
        sanitizedMessages.push({
          role: item.role,
          content: item.content.trim().slice(0, 4000),
        });
      }
    }

    if (sanitizedMessages.length === 0 || sanitizedMessages[sanitizedMessages.length - 1].role !== 'user') {
      res.status(400).json({ error: '유효한 학습 질문을 입력해 주세요.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY가 설정되어 있지 않습니다. Settings > Secrets 패널에서 API 키를 확인해 주세요.',
      });
      return;
    }

    const learningGoal =
      typeof body.learningGoal === 'string' ? body.learningGoal.trim().slice(0, 300) : '';
    const userName =
      typeof body.userName === 'string' ? body.userName.trim().slice(0, 60) : '';

    const contextLines: string[] = [
      '당신은 "이음 학습 상담"의 전문 AI 학습 상담사입니다.',
      '학습자의 파이썬·프로그래밍 공부계획 수립부터 개념 질문, 과목별 공부법, 시험 대비 일정 조율, 오답 복습 전략에 대해 차분하고 따뜻하며 실용적인 한국어로 답변합니다.',
      '답변 규칙:',
      '1. 첫 문장에서 질문의 핵심을 공감하며 전체 학습 방향을 요약합니다.',
      '2. 실천 가능한 단계별 계획(주차별·시간별 배분, 실습 과제 등)을 간결한 불릿(-) 목록(최대 3~4개)으로 정리합니다.',
      '3. 불필요한 미사여구 없이 학습자가 오늘 바로 실행할 수 있는 구체적 시간·분량·방법을 제안합니다.',
      '4. 마지막 문장에서는 필요 시 학습자의 수준이나 가용 시간에 맞춰 계획을 더 세밀하게 조정할 수 있도록 후속 질문을 부드럽게 제안합니다.',
    ];

    if (userName) {
      contextLines.push(`학습자 이름: ${userName}`);
    }
    if (learningGoal) {
      contextLines.push(`현재 학습자가 설정한 학습 목표: ${learningGoal}`);
    }

    const contents = sanitizedMessages.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: contextLines.join('\n'),
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({ error: '상담 답변을 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.' });
        return;
      }

      res.json({ reply: replyText });
    } catch (error: unknown) {
      console.error('Gemini API error:', error);
      const message = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
      const status =
        message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')
            ? 403
            : 500;
      res.status(status).json({
        error:
          status === 429
            ? '현재 요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.'
            : status === 403
              ? 'API 키 권한을 확인할 수 없습니다. Settings > Secrets 패널에서 GEMINI_API_KEY를 확인해 주세요.'
              : '학습 상담 응답 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
