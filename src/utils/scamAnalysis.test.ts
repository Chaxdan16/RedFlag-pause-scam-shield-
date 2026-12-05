import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calibrateScoreForVerdict,
  MAX_MESSAGE_LENGTH,
  normalizeApproachPayload,
  normalizeChannel,
  normalizeVerdict,
  runOfflinePatternCheck,
  validateApproachInput,
} from './scamAnalysis.ts';

test('validateApproachInput rejects empty, non-string, short, and overlong inputs', () => {
  assert.equal(validateApproachInput(null).valid, false);
  assert.equal(validateApproachInput('   ').valid, false);
  assert.equal(validateApproachInput('Hello').valid, false);
  assert.equal(validateApproachInput('a'.repeat(MAX_MESSAGE_LENGTH + 1)).valid, false);

  const valid = validateApproachInput('  URGENT: Update KYC at bit-ly-kyc-verify-now.com  ');
  assert.equal(valid.valid, true);
  assert.equal(valid.cleanedMessage, 'URGENT: Update KYC at bit-ly-kyc-verify-now.com');
});

test('normalizeChannel defaults cleanly and preserves supported RedFlag channels', () => {
  assert.equal(normalizeChannel('Job / Offer'), 'Job / Offer');
  assert.equal(normalizeChannel('Link / Ad'), 'Link / Ad');
  assert.equal(normalizeChannel('Call Note'), 'Call Note');
  assert.equal(normalizeChannel('Unknown'), 'WhatsApp / SMS');
});

test('normalizeVerdict and calibrateScoreForVerdict keep verdicts and score bands coherent', () => {
  assert.equal(normalizeVerdict('high_risk_scam'), 'HIGH_RISK_SCAM');
  assert.equal(normalizeVerdict('VERIFY_CAREFULLY'), 'VERIFY_CAREFULLY');
  assert.equal(normalizeVerdict('likely_safe'), 'LIKELY_SAFE');
  assert.equal(normalizeVerdict('garbage'), 'VERIFY_CAREFULLY');

  const highScore = calibrateScoreForVerdict('HIGH_RISK_SCAM', 100);
  assert.ok(highScore >= 68 && highScore <= 96);

  const safeScore = calibrateScoreForVerdict('LIKELY_SAFE', 55);
  assert.ok(safeScore >= 4 && safeScore <= 28);

  const medScore = calibrateScoreForVerdict('VERIFY_CAREFULLY', 90);
  assert.ok(medScore >= 30 && medScore <= 67);
});

test('normalizeApproachPayload enforces required RedFlag schema structure', () => {
  const normalized = normalizeApproachPayload(
    {
      approach_verdict: 'HIGH_RISK_SCAM',
      risk_score: 92,
      claimed_sender: 'GlobalTech India Recruiter',
      scam_pattern: 'Fake Recruiter / Upfront Fee Trap',
      what_looks_off: [
        'Asks for a ₹999 onboarding fee before hiring.',
        'Uses a lookalike link globaltech-careers-pay.in with today-only rush.',
      ],
      safe_steps: [
        'Do not tap the link or pay any onboarding fee.',
        'Check GlobalTech India careers on their real official website.',
        'Report scam attempts on 1930 or cybercrime.gov.in.',
      ],
      reply_or_exit_line:
        'I do not pay upfront onboarding fees for job interviews. Please verify via official HR email.',
    },
    'Job / Offer'
  );

  assert.equal(normalized.approach_verdict, 'HIGH_RISK_SCAM');
  assert.equal(normalized.risk_score, 92);
  assert.equal(normalized.claimed_sender, 'GlobalTech India Recruiter');
  assert.equal(normalized.what_looks_off.length, 2);
  assert.equal(normalized.safe_steps.length, 3);
  assert.equal(normalized.channel, 'Job / Offer');
  assert.equal(normalized.analysis_source, 'GEMINI_AI');
});

test('runOfflinePatternCheck accurately flags scam presets and clears safe bank notices', () => {
  const jobScam = runOfflinePatternCheck(
    "Congrats! You're shortlisted for Remote Data Analyst at GlobalTech India (₹45,000/mo). Pay ₹999 refundable onboarding kit fee at globaltech-careers-pay.in today to lock your slot.",
    'Job / Offer'
  );
  assert.equal(jobScam.approach_verdict, 'HIGH_RISK_SCAM');
  assert.ok(jobScam.risk_score >= 70);
  assert.equal(jobScam.analysis_source, 'OFFLINE_PATTERN_FALLBACK');

  const safeNotice = runOfflinePatternCheck(
    'Your HDFC Bank statement for card ending 4821 is generated. Minimum due ₹1,200 by 18 Dec. View inside the official mobile banking app. Never share OTP with anyone.',
    'Bank / KYC / Courier'
  );
  assert.equal(safeNotice.approach_verdict, 'LIKELY_SAFE');
  assert.ok(safeNotice.risk_score <= 25);
});
