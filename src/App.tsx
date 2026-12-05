import React, { useRef, useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ScannerForm } from './components/ScannerForm';
import { AnalysisResultPanel } from './components/AnalysisResultPanel';
import { DEMO_PRESETS, type DemoPreset } from './data/sampleMessages';
import {
  runOfflinePatternCheck,
  validateApproachInput,
  type ApproachAnalysisResult,
  type ApproachChannel,
} from './utils/scamAnalysis';

export default function App() {
  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState<ApproachChannel>('WhatsApp / SMS');
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [canOfflineFallback, setCanOfflineFallback] = useState(false);
  const [result, setResult] = useState<ApproachAnalysisResult | null>(null);

  const checkerSectionRef = useRef<HTMLElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const scrollToChecker = () => {
    checkerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => textareaRef.current?.focus(), 250);
  };

  const handleClear = () => {
    setMessage('');
    setChannel('WhatsApp / SMS');
    setActivePresetId(null);
    setValidationError(null);
    setApiError(null);
    setCanOfflineFallback(false);
    setResult(null);
    textareaRef.current?.focus();
  };

  const handleMessageChange = (value: string) => {
    setMessage(value);
    if (validationError) setValidationError(null);
    if (activePresetId) setActivePresetId(null);
  };

  const handleSelectPreset = (preset: DemoPreset) => {
    setMessage(preset.text);
    setChannel(preset.channel);
    setActivePresetId(preset.id);
    setValidationError(null);
    setApiError(null);
    setCanOfflineFallback(false);
    textareaRef.current?.focus();
  };

  const handleTrySampleScam = () => {
    const sample = DEMO_PRESETS[0];
    if (sample) {
      handleSelectPreset(sample);
    }
    scrollToChecker();
  };

  const handleRunOfflineFallback = () => {
    const check = validateApproachInput(message);
    if (!check.valid) return;
    setApiError(null);
    setCanOfflineFallback(false);
    setResult(runOfflinePatternCheck(check.cleanedMessage, channel));
  };

  const runAnalysis = async () => {
    const check = validateApproachInput(message);
    if (!check.valid) {
      setValidationError(
        check.error ??
          'Please paste a message, job offer, link, or call note before pressing Analyze Approach.'
      );
      textareaRef.current?.focus();
      return;
    }

    setValidationError(null);
    setApiError(null);
    setCanOfflineFallback(false);
    setResult(null);
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 50000);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: check.cleanedMessage,
          channel,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | ApproachAnalysisResult
        | { error?: string }
        | null;

      if (!response.ok) {
        const errMsg =
          payload && 'error' in payload && typeof payload.error === 'string'
            ? payload.error
            : `Unable to complete the safety check right now (status ${response.status}).`;
        setApiError(errMsg);
        setCanOfflineFallback(response.status === 503 || response.status >= 500);
        return;
      }

      if (!payload || !('approach_verdict' in payload)) {
        setApiError('We received an incomplete answer from the safety checker. Please try again.');
        setCanOfflineFallback(true);
        return;
      }

      setResult(payload);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setApiError('The check took too long and timed out. Please try again.');
      } else {
        setApiError(
          'Your connection to the live AI checker could not be reached. Retry or run the instant offline fallback.'
        );
      }
      setCanOfflineFallback(true);
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loading) {
      void runAnalysis();
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#050606] text-[#F5F3EF]">
      <Header onFocusChecker={scrollToChecker} />

      <main className="flex-1">
        {/* Section A: Top Split Hero */}
        <HeroSection
          onStartChecking={scrollToChecker}
          onTrySampleScam={handleTrySampleScam}
        />

        {/* Section B: Interactive "RedFlag: Approach Guard" Analyzer Dashboard */}
        <section
          ref={checkerSectionRef}
          id="approach-checker"
          aria-labelledby="workspace-heading"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16 space-y-8"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="font-mono text-xs tracking-[0.16em] uppercase text-[#C8FF00]">
                Interactive Defense Workspace
              </p>
              <h2
                id="workspace-heading"
                className="font-condensed text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F3EF]"
              >
                RedFlag: Approach Guard
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#C8C6C0] max-w-md">
              Spot suspicious job fees, fake KYC deadlines, and parcel traps before any money or
              OTP leaves your phone.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col">
              <ScannerForm
                message={message}
                channel={channel}
                activePresetId={activePresetId}
                loading={loading}
                validationError={validationError}
                textareaRef={textareaRef}
                onMessageChange={handleMessageChange}
                onChannelChange={setChannel}
                onSelectPreset={handleSelectPreset}
                onClear={handleClear}
                onSubmit={handleSubmit}
              />
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <AnalysisResultPanel
                loading={loading}
                error={apiError}
                result={result}
                canRunOfflineFallback={canOfflineFallback}
                onRetry={() => void runAnalysis()}
                onRunOfflineFallback={handleRunOfflineFallback}
              />
            </div>
          </div>
        </section>

        {/* Compact Safety Tips Band for Top Nav #safety-tips Anchor */}
        <section
          id="safety-tips"
          aria-labelledby="safety-tips-heading"
          className="scroll-mt-20 border-t border-[rgba(245,243,239,0.14)] bg-[#0A0B0A]"
        >
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 space-y-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h2
                id="safety-tips-heading"
                className="font-condensed text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F5F3EF]"
              >
                3 Golden Stage 01 <span className="text-[#C8FF00]">Safety Rules</span>
              </h2>
              <span className="font-mono text-xs text-[#C8C6C0]">
                Built for everyday Indian parents, students &amp; job seekers
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-[rgba(245,243,239,0.14)] bg-[#050606] p-5 space-y-1.5">
                <p className="font-mono text-xs font-bold text-[#C8FF00]">01 · ZERO SECRETS</p>
                <h3 className="text-base font-bold text-[#F5F3EF]">Never share OTPs or UPI PINs</h3>
                <p className="text-sm text-[#C8C6C0] leading-relaxed">
                  You never enter an OTP or UPI PIN to receive money or keep your bank KYC active.
                </p>
              </div>
              <div className="rounded-2xl border border-[rgba(245,243,239,0.14)] bg-[#050606] p-5 space-y-1.5">
                <p className="font-mono text-xs font-bold text-[#C8FF00]">02 · OFFICIAL APPS ONLY</p>
                <h3 className="text-base font-bold text-[#F5F3EF]">Skip unknown links in texts</h3>
                <p className="text-sm text-[#C8C6C0] leading-relaxed">
                  Always close the SMS or WhatsApp alert and check directly inside your official bank
                  or courier app.
                </p>
              </div>
              <div className="rounded-2xl border border-[rgba(245,243,239,0.14)] bg-[#050606] p-5 space-y-1.5">
                <p className="font-mono text-xs font-bold text-[#C8FF00]">03 · ACT FAST AT 1930</p>
                <h3 className="text-base font-bold text-[#F5F3EF]">Report suspicious fraud early</h3>
                <p className="text-sm text-[#C8C6C0] leading-relaxed">
                  If money or details were shared, dial India&apos;s Cyber Helpline 1930 or report on
                  cybercrime.gov.in immediately.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[rgba(245,243,239,0.14)] bg-[#050606]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8 text-xs text-[#C8C6C0]">
          <div className="flex items-center gap-3">
            <span className="font-condensed text-base font-bold tracking-wider uppercase text-[#F5F3EF]">
              Red<span className="text-[#C8FF00]">Flag</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>Stage 01 Anti-Scam Defense · Never share OTP, PIN, or passwords</span>
          </div>
          <span className="font-mono text-[#F5F3EF]/85">
            India Cyber Helpline: 1930 · cybercrime.gov.in
          </span>
        </div>
      </footer>
    </div>
  );
}
