import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  XCircle,
} from 'lucide-react';
import {
  AI_ESTIMATE_DISCLAIMER,
  type ApproachAnalysisResult,
  type ApproachVerdict,
} from '../utils/scamAnalysis';

interface AnalysisResultPanelProps {
  loading: boolean;
  error: string | null;
  result: ApproachAnalysisResult | null;
  canRunOfflineFallback: boolean;
  onRetry: () => void;
  onRunOfflineFallback: () => void;
}

function getVerdictTheme(verdict: ApproachVerdict) {
  switch (verdict) {
    case 'HIGH_RISK_SCAM':
      return {
        label: 'HIGH RISK SCAM',
        subLabel: 'Stop immediately. Do not tap links, send fees, or share OTP/KYC details.',
        badgeClass: 'bg-[#C8FF00] text-[#050606]',
        bannerClass: 'border-[#C8FF00]/65 bg-[#050606]',
        scoreClass: 'text-[#C8FF00]',
        barClass: 'bg-[#C8FF00]',
        panelBorderClass: 'border-[#C8FF00]/45',
        icon: ShieldAlert,
      };
    case 'VERIFY_CAREFULLY':
      return {
        label: 'VERIFY CAREFULLY',
        subLabel: 'Mixed or unverified claims. Confirm inside an official app before replying.',
        badgeClass: 'bg-[#F59E0B] text-[#050606]',
        bannerClass: 'border-[#F59E0B]/60 bg-[#050606]',
        scoreClass: 'text-[#FDE68A]',
        barClass: 'bg-[#F59E0B]',
        panelBorderClass: 'border-[#F59E0B]/40',
        icon: ShieldQuestion,
      };
    case 'LIKELY_SAFE':
      return {
        label: 'LIKELY SAFE',
        subLabel: 'Looks like a normal app notice. Still never share OTPs or PINs with anyone.',
        badgeClass: 'bg-[#4ADE80] text-[#050606]',
        bannerClass: 'border-[#4ADE80]/55 bg-[#050606]',
        scoreClass: 'text-[#4ADE80]',
        barClass: 'bg-[#4ADE80]',
        panelBorderClass: 'border-[#4ADE80]/35',
        icon: ShieldCheck,
      };
  }
}

export const AnalysisResultPanel: React.FC<AnalysisResultPanelProps> = ({
  loading,
  error,
  result,
  canRunOfflineFallback,
  onRetry,
  onRunOfflineFallback,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [result]);

  const handleCopyReply = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
      return;
    } catch {
      // Fall back when clipboard API is blocked in embedded frames
    }

    try {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(helper);
      setCopied(ok);
      if (ok) {
        window.setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <section
        aria-live="polite"
        aria-busy="true"
        className="flex flex-col justify-center rounded-2xl border border-[rgba(245,243,239,0.14)] bg-[#0B0C0B] p-6 sm:p-7 space-y-6"
      >
        <div className="space-y-2">
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#C8FF00]">
            Inspecting Stage 01
          </p>
          <h2 className="font-condensed text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F5F3EF]">
            Checking Red Flags Now...
          </h2>
          <p className="text-sm sm:text-base text-[#C8C6C0] leading-relaxed">
            Checking who they claim to be, lookalike URLs, upfront fee demands, and rush pressure.
          </p>
        </div>

        <div className="space-y-3 border-t border-[rgba(245,243,239,0.14)] pt-5">
          <div className="h-16 w-full rounded-xl bg-[rgba(245,243,239,0.08)] animate-pulse" />
          <div className="h-24 w-full rounded-xl bg-[rgba(245,243,239,0.06)] animate-pulse" />
          <div className="h-24 w-full rounded-xl bg-[rgba(245,243,239,0.05)] animate-pulse" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        role="alert"
        className="flex flex-col justify-between rounded-2xl border border-[#C8FF00]/55 bg-[#0B0C0B] p-6 sm:p-7 space-y-6"
      >
        <div className="flex items-start gap-3">
          <XCircle className="h-6 w-6 shrink-0 text-[#C8FF00] mt-0.5" aria-hidden="true" />
          <div className="space-y-1.5">
            <p className="font-mono text-xs tracking-[0.12em] uppercase text-[#C8FF00]">
              Live Check Interrupted
            </p>
            <h2 className="font-condensed text-2xl font-bold uppercase tracking-wide text-[#F5F3EF]">
              Could Not Reach Live AI Checker
            </h2>
            <p className="text-sm sm:text-base text-[#C8C6C0] leading-relaxed">{error}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-[rgba(245,243,239,0.14)] pt-5">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#C8FF00] px-6 py-2.5 text-sm font-bold text-[#050606] hover:bg-[#B4E600] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F3EF]"
          >
            Try Again
          </button>

          {canRunOfflineFallback && (
            <button
              type="button"
              onClick={onRunOfflineFallback}
              className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[rgba(245,243,239,0.22)] bg-[#050606] px-5 py-2.5 text-sm font-semibold text-[#F5F3EF] hover:border-[#C8FF00] hover:text-[#C8FF00] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8FF00]"
            >
              Run Instant Offline Fallback
            </button>
          )}
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <section
        aria-labelledby="standby-guide-heading"
        className="flex flex-col justify-between rounded-2xl border border-[rgba(245,243,239,0.14)] bg-[#0B0C0B] p-6 sm:p-7 space-y-6"
      >
        <div className="space-y-1.5">
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#C8FF00]">
            Defense Verdict &amp; Next Steps
          </p>
          <h2
            id="standby-guide-heading"
            className="font-condensed text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F5F3EF]"
          >
            Do Not Reply in Panic
          </h2>
          <p className="text-sm sm:text-base text-[#C8C6C0] leading-relaxed">
            Scammers rush you so you stop thinking. Check the first message calmly in 3 quick
            steps:
          </p>
        </div>

        <ol className="space-y-5 border-t border-[rgba(245,243,239,0.14)] pt-5">
          <li className="flex items-start gap-4">
            <span className="font-mono tabular-nums text-sm font-bold text-[#C8FF00] pt-0.5 shrink-0">
              01
            </span>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#F5F3EF]">
                Pause before tapping any link or QR code
              </h3>
              <p className="text-sm text-[#C8C6C0] leading-relaxed">
                Real banks, recruiters, and courier services never rush you with a 1-hour block
                countdown.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-4 border-t border-[rgba(245,243,239,0.1)] pt-5">
            <span className="font-mono tabular-nums text-sm font-bold text-[#C8FF00] pt-0.5 shrink-0">
              02
            </span>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#F5F3EF]">
                Paste the text or try a 1-click preset
              </h3>
              <p className="text-sm text-[#C8C6C0] leading-relaxed">
                Drop in any WhatsApp message, SMS, internship offer, or notes from an urgent phone
                call.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-4 border-t border-[rgba(245,243,239,0.1)] pt-5">
            <span className="font-mono tabular-nums text-sm font-bold text-[#C8FF00] pt-0.5 shrink-0">
              03
            </span>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#F5F3EF]">
                Get a plain-English verdict &amp; exit line
              </h3>
              <p className="text-sm text-[#C8C6C0] leading-relaxed">
                See what looks off, exact actions to stay safe, and a calm reply you can copy right
                away.
              </p>
            </div>
          </li>
        </ol>

        <div className="border-t border-[rgba(245,243,239,0.14)] pt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#C8C6C0]">
          <span>National Cyber Helpline (India)</span>
          <span className="font-mono text-[#F5F3EF]">1930 · cybercrime.gov.in</span>
        </div>
      </section>
    );
  }

  const theme = getVerdictTheme(result.approach_verdict);
  const VerdictIcon = theme.icon;

  return (
    <section
      id="verdict-panel"
      aria-live="polite"
      aria-labelledby="redflag-verdict-heading"
      className={`flex flex-col justify-between rounded-2xl border bg-[#0B0C0B] p-6 sm:p-7 space-y-5 ${theme.panelBorderClass}`}
    >
      {/* 1. Verdict Banner + Risk Score + Claimed Sender */}
      <div className={`rounded-xl border px-5 py-4 space-y-3 ${theme.bannerClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              data-testid="verdict-badge"
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-xs sm:text-sm font-bold tracking-wider uppercase ${theme.badgeClass}`}
            >
              <VerdictIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{theme.label}</span>
            </span>
            {result.analysis_source === 'OFFLINE_PATTERN_FALLBACK' && (
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#C8C6C0]">
                Offline Fallback
              </span>
            )}
          </div>

          <div
            data-testid="risk-score-value"
            className={`font-mono tabular-nums text-2xl font-bold ${theme.scoreClass}`}
          >
            {result.risk_score}
            <span className="text-xs font-normal text-[#C8C6C0]"> / 100 RISK</span>
          </div>
        </div>

        <h2 id="redflag-verdict-heading" className="text-base sm:text-[17px] font-semibold text-[#F5F3EF]">
          {theme.subLabel}
        </h2>

        <div className="h-1.5 w-full rounded-full bg-[rgba(245,243,239,0.1)] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${theme.barClass}`}
            style={{ width: `${Math.max(5, result.risk_score)}%` }}
          />
        </div>
      </div>

      {/* Claimed Sender vs Real Pattern */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-[rgba(245,243,239,0.14)] pt-4">
        <div>
          <span className="block font-mono text-xs uppercase tracking-[0.12em] text-[#C8C6C0]">
            Claimed Sender
          </span>
          <p className="mt-1 text-base font-bold text-[#F5F3EF]">{result.claimed_sender}</p>
        </div>
        <div>
          <span className="block font-mono text-xs uppercase tracking-[0.12em] text-[#C8C6C0]">
            Observed Pattern
          </span>
          <p className="mt-1 text-base text-[#F5F3EF]">{result.scam_pattern}</p>
        </div>
      </div>

      {/* 2. What Looks Off */}
      <div className="space-y-2.5 border-t border-[rgba(245,243,239,0.14)] pt-4">
        <h3 className="font-condensed text-xl font-bold uppercase tracking-wide text-[#F5F3EF]">
          {result.approach_verdict === 'LIKELY_SAFE' ? 'What Looks Normal' : 'What Looks Off'}
        </h3>
        <ul className="space-y-2">
          {result.what_looks_off.map((point, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 text-sm sm:text-base leading-relaxed text-[#F5F3EF]"
            >
              <span className="font-mono tabular-nums text-xs font-bold text-[#C8FF00] mt-1.5 shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 3. Do This Right Now */}
      <div className="space-y-2.5 border-t border-[rgba(245,243,239,0.14)] pt-4">
        <h3 className="font-condensed text-xl font-bold uppercase tracking-wide text-[#F5F3EF]">
          Do This Right Now
        </h3>
        <ul className="space-y-2">
          {result.safe_steps.map((step, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 text-sm sm:text-base leading-relaxed text-[#C8C6C0]"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#C8FF00] mt-1.5"
                aria-hidden="true"
              />
              <span className="text-[#F5F3EF]">{step}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 4. Safe Reply / Exit Line with 1-Click Copy */}
      <div className="space-y-2.5 border-t border-[rgba(245,243,239,0.14)] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-condensed text-xl font-bold uppercase tracking-wide text-[#F5F3EF]">
            Safe Reply / Exit Line
          </h3>
          <button
            type="button"
            onClick={() => void handleCopyReply(result.reply_or_exit_line)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[rgba(245,243,239,0.22)] bg-[#050606] px-4 py-1.5 text-xs sm:text-sm font-bold text-[#F5F3EF] hover:border-[#C8FF00] hover:text-[#C8FF00] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8FF00]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#C8FF00] shrink-0" aria-hidden="true" />
                <span className="text-[#C8FF00]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <p
          data-testid="safe-reply-script"
          className="rounded-xl border border-[rgba(245,243,239,0.16)] bg-[#050606] px-4 py-3 text-sm sm:text-base leading-relaxed text-[#F5F3EF]"
        >
          &ldquo;{result.reply_or_exit_line}&rdquo;
        </p>
      </div>

      <p className="border-t border-[rgba(245,243,239,0.14)] pt-3.5 text-xs leading-relaxed text-[#C8C6C0]">
        {AI_ESTIMATE_DISCLAIMER}
      </p>
    </section>
  );
};
