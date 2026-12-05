export type ApproachVerdict = 'HIGH_RISK_SCAM' | 'VERIFY_CAREFULLY' | 'LIKELY_SAFE';

export type ApproachChannel =
  | 'WhatsApp / SMS'
  | 'Job / Offer'
  | 'Bank / KYC / Courier'
  | 'Link / Ad'
  | 'Call Note';

export const APPROACH_CHANNELS: ReadonlyArray<ApproachChannel> = [
  'WhatsApp / SMS',
  'Job / Offer',
  'Bank / KYC / Courier',
  'Link / Ad',
  'Call Note',
];

export interface ApproachAnalysisResult {
  approach_verdict: ApproachVerdict;
  risk_score: number;
  claimed_sender: string;
  scam_pattern: string;
  what_looks_off: string[];
  safe_steps: string[];
  reply_or_exit_line: string;
  channel: ApproachChannel;
  analysis_source?: 'GEMINI_AI' | 'OFFLINE_PATTERN_FALLBACK';
}

export interface ValidationResult {
  valid: boolean;
  cleanedMessage: string;
  error?: string;
}

export const MAX_MESSAGE_LENGTH = 4000;
export const MIN_MESSAGE_LENGTH = 6;

export const AI_ESTIMATE_DISCLAIMER =
  'AI safety scores are estimates based only on the message you pasted—never a guarantee. Never share OTPs, UPI PINs, PAN, Aadhaar, or passwords over text or calls.';

export function validateApproachInput(rawInput: unknown): ValidationResult {
  if (typeof rawInput !== 'string') {
    return {
      valid: false,
      cleanedMessage: '',
      error: 'Please paste a message, job offer, link, or call note before pressing Analyze Approach.',
    };
  }

  const cleaned = rawInput.replace(/\r\n/g, '\n').trim();
  if (!cleaned) {
    return {
      valid: false,
      cleanedMessage: '',
      error: 'Please paste a message, job offer, link, or call note before pressing Analyze Approach.',
    };
  }

  if (cleaned.length < MIN_MESSAGE_LENGTH) {
    return {
      valid: false,
      cleanedMessage: cleaned,
      error: `Please share at least ${MIN_MESSAGE_LENGTH} characters so RedFlag can inspect the sender's approach properly.`,
    };
  }

  if (cleaned.length > MAX_MESSAGE_LENGTH) {
    return {
      valid: false,
      cleanedMessage: cleaned,
      error: `That text is longer than ${MAX_MESSAGE_LENGTH.toLocaleString()} characters. Please shorten it slightly and try again.`,
    };
  }

  return {
    valid: true,
    cleanedMessage: cleaned,
  };
}

export function normalizeChannel(rawChannel: unknown): ApproachChannel {
  if (typeof rawChannel === 'string') {
    const trimmed = rawChannel.trim();
    const match = APPROACH_CHANNELS.find((c) => c === trimmed);
    if (match) return match;
    if (trimmed === 'Job / Internship Offer') return 'Job / Offer';
    if (trimmed === 'Website / Ad Link') return 'Link / Ad';
  }
  return 'WhatsApp / SMS';
}

export function normalizeVerdict(rawVerdict: unknown): ApproachVerdict {
  if (typeof rawVerdict === 'string') {
    const upper = rawVerdict.trim().toUpperCase();
    if (upper === 'HIGH_RISK_SCAM' || upper === 'STOP_HIGH_RISK' || upper === 'HIGH') {
      return 'HIGH_RISK_SCAM';
    }
    if (upper === 'VERIFY_CAREFULLY' || upper === 'MEDIUM') return 'VERIFY_CAREFULLY';
    if (upper === 'LIKELY_SAFE' || upper === 'LOW') return 'LIKELY_SAFE';
  }
  return 'VERIFY_CAREFULLY';
}

export function calibrateScoreForVerdict(verdict: ApproachVerdict, rawScore: unknown): number {
  const numeric =
    typeof rawScore === 'number' && Number.isFinite(rawScore) ? Math.round(rawScore) : null;

  if (verdict === 'HIGH_RISK_SCAM') {
    if (numeric === null) return 86;
    return Math.max(68, Math.min(96, numeric));
  }

  if (verdict === 'LIKELY_SAFE') {
    if (numeric === null) return 12;
    return Math.max(4, Math.min(28, numeric));
  }

  if (numeric === null) return 48;
  return Math.max(30, Math.min(67, numeric));
}

function defaultClaimedSender(verdict: ApproachVerdict, channel: ApproachChannel): string {
  if (verdict === 'LIKELY_SAFE') {
    return `Service notice matching ${channel}`;
  }
  if (channel === 'Job / Offer') {
    return 'Unverified HR or Recruiter';
  }
  if (channel === 'Bank / KYC / Courier') {
    return 'Claimed Bank, KYC Desk, or Courier';
  }
  return 'Unknown sender contacting you unexpectedly';
}

function defaultScamPattern(verdict: ApproachVerdict): string {
  if (verdict === 'HIGH_RISK_SCAM') {
    return 'High-pressure trap seeking fees, credentials, or unsafe clicks';
  }
  if (verdict === 'LIKELY_SAFE') {
    return 'Routine app-only informational alert';
  }
  return 'Unverified outreach requiring official confirmation';
}

function defaultSafeSteps(verdict: ApproachVerdict): string[] {
  if (verdict === 'HIGH_RISK_SCAM') {
    return [
      'Stop right now — do not tap any link, scan QR codes, or send any fee.',
      'Never share your OTP, UPI PIN, PAN, Aadhaar, or bank login password.',
      'Open your official bank or company app directly if you wish to double-check.',
      'Block the contact and report fraud on helpline 1930 or cybercrime.gov.in.',
    ];
  }
  if (verdict === 'LIKELY_SAFE') {
    return [
      'Everything looks routine here, though never act blindly on unexpected demands.',
      'Open your official banking app directly instead of tapping forwarded links.',
      'Keep your OTP, PIN, and passwords completely private.',
    ];
  }
  return [
    'Pause before replying, clicking any URL, or sending any payment.',
    'Confirm directly through the official mobile app or phone number printed on your card.',
    'Check with a trusted family member if the sender is trying to rush you.',
  ];
}

function defaultReplyOrExitLine(verdict: ApproachVerdict): string {
  if (verdict === 'LIKELY_SAFE') {
    return 'No reply needed. I will verify inside my official mobile banking app directly.';
  }
  if (verdict === 'HIGH_RISK_SCAM') {
    return 'I do not send fees, KYC documents, or OTP codes over messages. I am blocking this contact and verifying through official channels.';
  }
  return 'I do not click links or share personal details over messages. I will check directly through the official app or helpline.';
}

export function normalizeApproachPayload(
  raw: unknown,
  channel: ApproachChannel
): ApproachAnalysisResult {
  const obj = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const verdict = normalizeVerdict(obj.approach_verdict);
  const risk_score = calibrateScoreForVerdict(verdict, obj.risk_score);

  const claimed_sender =
    typeof obj.claimed_sender === 'string' && obj.claimed_sender.trim().length > 0
      ? obj.claimed_sender.trim()
      : defaultClaimedSender(verdict, channel);

  const scam_pattern =
    typeof obj.scam_pattern === 'string' && obj.scam_pattern.trim().length > 0
      ? obj.scam_pattern.trim()
      : defaultScamPattern(verdict);

  const rawOff = Array.isArray(obj.what_looks_off)
    ? obj.what_looks_off
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map((item) => item.trim())
        .slice(0, 4)
    : [];

  const what_looks_off =
    rawOff.length > 0
      ? rawOff
      : verdict === 'LIKELY_SAFE'
        ? [
            'No suspicious links, urgent freeze threats, or fee demands appear in this message.',
            'Directs you to check inside the official mobile banking app.',
          ]
        : [
            'The message uses urgency or pushes you to act outside verified official channels.',
            'Pause before replying or sharing personal details with an unverified contact.',
          ];

  const rawSteps = Array.isArray(obj.safe_steps)
    ? obj.safe_steps
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map((item) => item.trim())
        .slice(0, 5)
    : [];

  const safe_steps = rawSteps.length > 0 ? rawSteps : defaultSafeSteps(verdict);

  const reply_or_exit_line =
    typeof obj.reply_or_exit_line === 'string' && obj.reply_or_exit_line.trim().length > 0
      ? obj.reply_or_exit_line.trim()
      : defaultReplyOrExitLine(verdict);

  return {
    approach_verdict: verdict,
    risk_score,
    claimed_sender,
    scam_pattern,
    what_looks_off,
    safe_steps,
    reply_or_exit_line,
    channel,
    analysis_source: 'GEMINI_AI',
  };
}

/**
 * Deterministic browser-only pattern fallback offered strictly when the live
 * network / server API cannot be reached (never masks server/API key errors).
 */
export function runOfflinePatternCheck(
  message: string,
  channel: ApproachChannel
): ApproachAnalysisResult {
  const lower = message.toLowerCase();
  const reasons: string[] = [];
  let points = 0;

  const hasFeeOrMoney =
    /(₹|rs\.?|inr|\$|fee|pay |payment|transfer|deposit|refundable|onboarding kit|redelivery fee|security bond)/i.test(
      message
    ) && !/minimum due/i.test(lower);

  const hasLinkTrap =
    /(https?:\/\/|bit-?ly|tinyurl|\.in\b|\.com\b|\.xyz\b|click here|kyc-verify|careers-pay)/i.test(
      message
    ) && !/official mobile banking app/i.test(lower);

  const hasUrgency =
    /(urgent|within \d+ ?hour|expires in|immediately|today to lock|act now|blocked|suspended|arrest)/i.test(
      message
    );

  const hasSensitiveAsk =
    /(share otp|reply with.*otp|pan & aadhaar|update pan|aadhaar|cvv|pin|password)/i.test(message) &&
    !/never share otp/i.test(lower);

  const hasArrestOrLegalThreat =
    /(digital arrest|arrest warrant|cyber crime|customs|held at customs|local police|cbi|enforcement)/i.test(
      message
    );

  const hasOfficialSafeSignals =
    /(never share otp|official mobile banking app|official app|statement for card ending)/i.test(
      message
    ) &&
    !hasLinkTrap &&
    !hasSensitiveAsk;

  if (hasFeeOrMoney) {
    points += 35;
    reasons.push('Asks you to pay an upfront fee, deposit, or transfer money quickly.');
  }
  if (hasLinkTrap) {
    points += 30;
    reasons.push('Includes a lookalike or unknown website link instead of an official app.');
  }
  if (hasUrgency) {
    points += 20;
    reasons.push('Pushes a short countdown deadline or account-block threat to make you panic.');
  }
  if (hasSensitiveAsk) {
    points += 30;
    reasons.push('Asks for PAN, Aadhaar, or secret verification codes outside an official portal.');
  }
  if (hasArrestOrLegalThreat) {
    points += 35;
    reasons.push('Claims police, customs hold, or arrest threats to scare you into paying.');
  }

  let verdict: ApproachVerdict = 'VERIFY_CAREFULLY';
  let score = Math.min(94, Math.max(10, points));

  if (hasOfficialSafeSignals && points === 0) {
    verdict = 'LIKELY_SAFE';
    score = 12;
  } else if (score >= 60) {
    verdict = 'HIGH_RISK_SCAM';
    score = Math.max(74, score);
  } else if (score < 28) {
    verdict = 'VERIFY_CAREFULLY';
    score = 38;
  }

  const normalized = normalizeApproachPayload(
    {
      approach_verdict: verdict,
      risk_score: score,
      claimed_sender:
        channel === 'Job / Offer'
          ? 'GlobalTech India / Recruiter Claim'
          : channel === 'Bank / KYC / Courier'
            ? 'Bank, KYC, or Courier Claim'
            : `Sender on ${channel}`,
      scam_pattern:
        verdict === 'HIGH_RISK_SCAM'
          ? hasArrestOrLegalThreat
            ? 'Customs Hold / Fear & Fee Trap'
            : hasFeeOrMoney && channel === 'Job / Offer'
              ? 'Fake Recruiter / Upfront Fee Trap'
              : 'Urgent KYC Freeze & Link Trap'
          : verdict === 'LIKELY_SAFE'
            ? 'Standard App-Only Bank Alert'
            : 'Unverified Contact — Check Official App',
      what_looks_off:
        reasons.length > 0
          ? reasons.slice(0, 4)
          : [
              'No suspicious payment fee or lookalike website link appeared in this text.',
              'Points you to your official mobile banking app and reminds you never to share OTPs.',
            ],
      safe_steps: defaultSafeSteps(verdict),
      reply_or_exit_line: defaultReplyOrExitLine(verdict),
    },
    channel
  );

  return {
    ...normalized,
    analysis_source: 'OFFLINE_PATTERN_FALLBACK',
  };
}
