import React from 'react';
import { AlertCircle, Loader2, ShieldAlert, Trash2 } from 'lucide-react';
import { DEMO_PRESETS, type DemoPreset } from '../data/sampleMessages';
import {
  APPROACH_CHANNELS,
  MAX_MESSAGE_LENGTH,
  type ApproachChannel,
} from '../utils/scamAnalysis';

interface ScannerFormProps {
  message: string;
  channel: ApproachChannel;
  activePresetId: string | null;
  loading: boolean;
  validationError: string | null;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onMessageChange: (value: string) => void;
  onChannelChange: (channel: ApproachChannel) => void;
  onSelectPreset: (preset: DemoPreset) => void;
  onClear: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ScannerForm: React.FC<ScannerFormProps> = ({
  message,
  channel,
  activePresetId,
  loading,
  validationError,
  textareaRef,
  onMessageChange,
  onChannelChange,
  onSelectPreset,
  onClear,
  onSubmit,
}) => {
  const charCount = message.length;
  const isOverLimit = charCount > MAX_MESSAGE_LENGTH;

  return (
    <section
      aria-labelledby="checker-console-heading"
      className="flex flex-col justify-between rounded-2xl border border-[rgba(245,243,239,0.14)] bg-[#0B0C0B] p-6 sm:p-7"
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5 h-full">
        {/* Panel Heading */}
        <div className="space-y-1.5">
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#C8FF00]">
            RedFlag · Stage 01 Input
          </p>
          <h2
            id="checker-console-heading"
            className="font-condensed text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F5F3EF]"
          >
            Paste What Reached You
          </h2>
          <p className="text-sm sm:text-base text-[#C8C6C0] leading-relaxed">
            Pick a quick preset or paste any SMS, WhatsApp text, job offer, link, or call note.
          </p>
        </div>

        {/* 4 Preset Chips */}
        <div id="presets" className="scroll-mt-24 space-y-2.5 border-t border-[rgba(245,243,239,0.14)] pt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs tracking-[0.12em] uppercase text-[#C8C6C0]">
              1-Click Presets
            </span>
            {activePresetId && (
              <span className="font-mono text-xs text-[#C8FF00]">Preset loaded</span>
            )}
          </div>
          <div
            role="group"
            aria-label="Scam check preset chips"
            className="grid grid-cols-1 gap-2 sm:grid-cols-2"
          >
            {DEMO_PRESETS.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  aria-pressed={isSelected}
                  className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-left text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8FF00] ${
                    isSelected
                      ? 'border-[#C8FF00] bg-[#C8FF00]/12 text-[#C8FF00]'
                      : 'border-[rgba(245,243,239,0.16)] bg-[#050606] text-[#F5F3EF] hover:border-[#C8FF00]/60'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5 Channel Selector Pills */}
        <div className="space-y-2.5 border-t border-[rgba(245,243,239,0.14)] pt-4">
          <span
            id="redflag-channel-label"
            className="block font-mono text-xs tracking-[0.12em] uppercase text-[#C8C6C0]"
          >
            Approach Channel
          </span>
          <div
            role="group"
            aria-labelledby="redflag-channel-label"
            className="flex flex-wrap gap-2"
          >
            {APPROACH_CHANNELS.map((item) => {
              const active = channel === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onChannelChange(item)}
                  aria-pressed={active}
                  className={`min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8FF00] ${
                    active
                      ? 'border-[#C8FF00] bg-[#C8FF00] text-[#050606]'
                      : 'border-[rgba(245,243,239,0.16)] bg-[#050606] text-[#C8C6C0] hover:text-[#F5F3EF] hover:border-[#C8FF00]/50'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Large Textarea Input */}
        <div className="space-y-2 flex-1 flex flex-col">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="approach-input"
              className="text-sm sm:text-base font-semibold text-[#F5F3EF]"
            >
              Suspicious Text, Link, or Call Note
            </label>
            <span
              className={`font-mono tabular-nums text-xs ${
                isOverLimit ? 'text-[#FF6B6B]' : 'text-[#C8C6C0]'
              }`}
            >
              {charCount.toLocaleString()} / {MAX_MESSAGE_LENGTH.toLocaleString()}
            </span>
          </div>

          <textarea
            ref={textareaRef}
            id="approach-input"
            name="approachText"
            rows={5}
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder="Paste the SMS, WhatsApp message, job offer, link, or what the caller just said..."
            aria-invalid={Boolean(validationError || isOverLimit)}
            aria-describedby="redflag-privacy-tip"
            className="w-full flex-1 min-h-[140px] rounded-xl border border-[rgba(245,243,239,0.18)] bg-[#050606] px-4 py-3.5 text-base leading-relaxed text-[#F5F3EF] placeholder:text-[#C8C6C0]/60 focus:border-[#C8FF00] focus:outline-none focus:ring-2 focus:ring-[#C8FF00]/20 transition-colors resize-y"
          />

          <p
            id="redflag-privacy-tip"
            className="flex items-start gap-2 text-xs sm:text-sm text-[#C8C6C0] leading-relaxed"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 text-[#C8FF00] mt-0.5" aria-hidden="true" />
            <span>
              Never type your own OTPs, bank PINs, UPI PINs, or passwords here—only paste what the
              other person sent you.
            </span>
          </p>
        </div>

        {/* Inline Validation Alert */}
        {validationError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[#C8FF00]/60 bg-[#C8FF00]/10 px-4 py-3 text-sm text-[#F5F3EF]"
          >
            <AlertCircle className="h-5 w-5 shrink-0 text-[#C8FF00] mt-0.5" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Prominent Analyze Approach + Clear Buttons */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center pt-1">
          <button
            type="button"
            onClick={onClear}
            disabled={loading || message.length === 0}
            className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-[rgba(245,243,239,0.22)] bg-[#050606] px-5 py-3 text-sm sm:text-base font-semibold text-[#F5F3EF] hover:border-[#C8FF00]/60 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8FF00]"
          >
            <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Clear</span>
          </button>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2.5 rounded-full bg-[#C8FF00] px-6 py-3 text-base font-bold text-[#050606] hover:bg-[#B4E600] active:scale-[0.99] disabled:opacity-75 disabled:cursor-wait transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F3EF]"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin shrink-0" aria-hidden="true" />
                <span>Analyzing Approach...</span>
              </>
            ) : (
              <span>Analyze Approach</span>
            )}
          </button>
        </div>
      </form>
    </section>
  );
};
