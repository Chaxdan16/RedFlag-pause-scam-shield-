import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  normalizeApproachPayload,
  normalizeChannel,
  validateApproachInput,
} from './src/utils/scamAnalysis.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const SYSTEM_INSTRUCTION = `You are RedFlag, a calm, plain-English Stage 01 anti-scam defense assistant built specifically for everyday Indian users—including elderly parents, first-time smartphone users, students, and job seekers—who feel scared or rushed when an unexpected message, call note, job offer, KYC alert, courier warning, or link reaches them.

Your job is to inspect the FIRST CONTACT ("Stage 01 — The Approach") before the user clicks, replies, shares personal documents, shares an OTP, or sends money.

Rules for every verdict:
1. Write strictly plain, calm, zero-jargon English. Avoid complex security terms. Speak clearly so a parent or college student understands within seconds.
2. Classify "approach_verdict" as one of ONLY:
   - "HIGH_RISK_SCAM": Strong scam signals (lookalike domains like bit-ly-kyc-verify-now.com or careers-pay.in, requests for ₹49/₹999/upfront onboarding fees or redelivery charges, urgent 1-2 hour deadlines, threats to block accounts/PAN/Aadhaar, "digital arrest" / police / customs threats, or requests for OTP/PIN/KYC uploads outside an official app).
   - "VERIFY_CAREFULLY": Ambiguous or unverified cold outreach, vague security alert, unknown caller note, or unexpected request with mixed clues where pausing to verify via an official app/number is safest.
   - "LIKELY_SAFE": Normal informational alerts (e.g., credit card/bank statement generated, no links, directs the user to open their official mobile banking app directly, reminds user never to share OTP).
3. Calibrate "risk_score" cleanly (0–100):
   - HIGH_RISK_SCAM: 70–95
   - VERIFY_CAREFULLY: 32–65
   - LIKELY_SAFE: 5–25
4. Fill all fields accurately from words visible in the input:
   - "claimed_sender": Who the sender pretends to be (e.g., "GlobalTech India HR Recruiter", "Bank / KYC Verification Desk", "India Post / FedEx Customs", "HDFC Bank Statement Notice").
   - "scam_pattern": Short, clear real tactic description (e.g., "Fake Recruiter / Upfront Fee Trap", "Urgent KYC Freeze & Lookalike Link", "Parcel Customs Fee Trap", "Safe App-Only Bank Alert").
   - "what_looks_off": 2 to 4 crisp, plain-English bullet strings pointing out the exact red flags found (lookalike website address, fake rush deadline, upfront refundable fee, PAN/Aadhaar/OTP request) or reassuring facts when likely safe.
   - "safe_steps": 3 to 4 actionable next steps in plain English. For scams or suspicious financial/KYC/courier approaches, always remind the user never to click links or share OTP/UPI PIN, to check only inside the official app, and to report cyber fraud on India's helpline 1930 or cybercrime.gov.in.
   - "reply_or_exit_line": A short, firm, calm message the user can copy-paste to shut down the scam safely (or for safe notices, "No reply needed — check directly inside your official banking app.").`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    approach_verdict: {
      type: Type.STRING,
      description: 'Strictly one of: HIGH_RISK_SCAM, VERIFY_CAREFULLY, LIKELY_SAFE.',
    },
    risk_score: {
      type: Type.INTEGER,
      description: 'Estimated risk score from 5 to 95 grounded in the message.',
    },
    claimed_sender: {
      type: Type.STRING,
      description: 'Who the sender claims to be.',
    },
    scam_pattern: {
      type: Type.STRING,
      description: 'Short label for the real tactic or pattern observed.',
    },
    what_looks_off: {
      type: Type.ARRAY,
      description: '2-4 plain-English observations explaining red flags or safety cues.',
      items: { type: Type.STRING },
    },
    safe_steps: {
      type: Type.ARRAY,
      description: '3-4 clear immediate safety actions for the user right now.',
      items: { type: Type.STRING },
    },
    reply_or_exit_line: {
      type: Type.STRING,
      description: 'A calm, copy-ready exit line or non-reply guidance.',
    },
  },
  required: [
    'approach_verdict',
    'risk_score',
    'claimed_sender',
    'scam_pattern',
    'what_looks_off',
    'safe_steps',
    'reply_or_exit_line',
  ],
};

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 15000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function analyzeWithRetry(ai: GoogleGenAI, message: string, channel: string) {
  const prompt = `Channel: ${channel}\n\nInspect this Stage 01 approach reached by the user:\n"""\n${message}\n"""`;
  const attempts: Array<{ model: string; thinkingLevel?: ThinkingLevel }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
    { model: 'gemini-3.1-flash-lite' },
  ];
  let lastError: unknown;

  for (let i = 0; i < attempts.length; i++) {
    const { model, thinkingLevel } = attempts[i];
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
        },
      });
      return response;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const lower = msg.toLowerCase();
      const isAuthError =
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('403');
      if (isAuthError) {
        throw err;
      }

      const isQuota = msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429');
      const isTransient =
        msg.includes('503') ||
        msg.includes('504') ||
        msg.includes('500') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('DEADLINE_EXCEEDED') ||
        msg.includes('INTERNAL') ||
        msg.includes('ECONNRESET') ||
        msg.includes('ETIMEDOUT') ||
        lower.includes('timeout') ||
        lower.includes('abort');

      if (isQuota) {
        while (i + 1 < attempts.length && attempts[i + 1].model === model) {
          i++;
        }
        if (i === attempts.length - 1) {
          throw err;
        }
        continue;
      }

      if (!isTransient || i === attempts.length - 1) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '32kb' }));
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (err && typeof err === 'object' && 'type' in err && err.type === 'entity.too.large') {
        return res.status(413).json({
          error: 'That request is too large. Please shorten your message and try again.',
        });
      }
      if (err instanceof SyntaxError && 'body' in err) {
        return res.status(400).json({
          error: 'Invalid JSON request format. Please try again.',
        });
      }
      return next(err);
    }
  );

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/analyze', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const validation = validateApproachInput(body.message);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const channel = normalizeChannel(body.channel);
    const ai = createGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'Live AI protection key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets, or run the offline pattern check below if you are testing offline.',
      });
    }

    try {
      const response = await analyzeWithRetry(ai, validation.cleanedMessage, channel);
      const rawText = response.text?.trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'The safety check did not receive a complete response. Please press Try Again.',
        });
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        return res.status(502).json({
          error: 'We had trouble reading the check result. Please press Try Again.',
        });
      }

      const normalized = normalizeApproachPayload(parsed, channel);
      return res.json(normalized);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected analysis error';
      console.error('[RedFlag] Analysis error:', message);

      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
        return res.status(502).json({
          error: 'The Gemini API key needs attention in Settings > Secrets.',
        });
      }

      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        return res.status(429).json({
          error: 'Too many checks were sent at once. Please wait a moment and press Try Again.',
        });
      }

      return res.status(500).json({
        error: 'We could not finish analyzing that message right now. Please press Try Again.',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RedFlag server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
