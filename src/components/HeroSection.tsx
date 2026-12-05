import React from 'react';
import { ArrowRight, LogOut, Radar, ShieldCheck } from 'lucide-react';

interface HeroSectionProps {
  onStartChecking: () => void;
  onTrySampleScam: () => void;
}

const FEATURE_CALLOUTS = [
  {
    icon: Radar,
    title: 'Spot',
    description: 'Catch fake offers & links early',
  },
  {
    icon: ShieldCheck,
    title: 'Verify',
    description: 'Plain-English red flag breakdown',
  },
  {
    icon: LogOut,
    title: 'Exit',
    description: 'Calm reply & safe next steps',
  },
] as const;

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartChecking,
  onTrySampleScam,
}) => {
  return (
    <section
      aria-labelledby="hero-headline"
      className="relative overflow-hidden border-b border-[rgba(245,243,239,0.14)]"
    >
      {/* Subtle radial Neon Lime Green ambient glow behind centerpiece */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 58% 48% at 50% 48%, rgba(200, 255, 0, 0.13), transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14 space-y-8 sm:space-y-10">
        {/* Eyebrow + Giant Split Condensed Headline */}
        <div className="text-center space-y-3">
          <p className="font-mono text-xs sm:text-sm tracking-[0.18em] uppercase text-[#C8C6C0]">
            STAGE 01 · STOP THE APPROACH{' '}
            <span className="text-[#C8FF00] font-semibold whitespace-nowrap">BEFORE THE LOSS</span>
          </p>

          <h1
            id="hero-headline"
            className="font-condensed text-5xl sm:text-7xl lg:text-[5.5rem] font-bold uppercase tracking-tight leading-[0.94] text-[#F5F3EF]"
          >
            STOP THE <span className="text-[#C8FF00]">APPROACH</span>
          </h1>
        </div>

        {/* 3-Column Split Showcase: Left Value Prop + Center 3D Shield Emblem + Right 3-Item Feature Stack */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Left Hero Copy + Bottom CTA Row */}
          <div className="lg:col-span-4 space-y-6 text-left">
            <p className="text-base sm:text-lg leading-relaxed text-[#C8C6C0]">
              A fast scam check to <span className="text-[#C8FF00] font-semibold">spot</span> fake
              jobs, KYC links, and urgent traps before you{' '}
              <span className="text-[#C8FF00] font-semibold">click</span> or{' '}
              <span className="text-[#C8FF00] font-semibold">pay</span>.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartChecking}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#C8FF00] px-6 py-3 text-sm sm:text-base font-bold text-[#050606] hover:bg-[#B4E600] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F3EF]"
              >
                <span>Start Checking</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onTrySampleScam}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[rgba(245,243,239,0.22)] bg-[#0A0C0A] px-5 py-3 text-sm sm:text-base font-semibold text-[#F5F3EF] hover:border-[#C8FF00] hover:text-[#C8FF00] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8FF00]"
              >
                Try Sample Scam
              </button>
            </div>
          </div>

          {/* Center Focal 3D-Styled Shield Emblem */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="relative flex flex-col items-center justify-center rounded-2xl border border-[rgba(245,243,239,0.14)] bg-[#0A0C0A]/90 px-8 py-7 w-full max-w-[300px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-xl opacity-45"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(200, 255, 0, 0.22), transparent 72%)',
                }}
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 140 140"
                className="relative h-36 w-36"
                fill="none"
              >
                <defs>
                  <linearGradient id="shieldShell" x1="20" y1="12" x2="120" y2="128" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#1D221B" />
                    <stop offset="50%" stopColor="#0C0E0C" />
                    <stop offset="100%" stopColor="#050606" />
                  </linearGradient>
                  <linearGradient id="limeRim" x1="25" y1="16" x2="115" y2="122" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C8FF00" />
                    <stop offset="55%" stopColor="#85AA00" />
                    <stop offset="100%" stopColor="#C8FF00" stopOpacity="0.45" />
                  </linearGradient>
                </defs>
                {/* Outer sculptural shield facet */}
                <path
                  d="M70 10L116 28V66C116 97.5 96.5 122 70 130C43.5 122 24 97.5 24 66V28L70 10Z"
                  fill="url(#shieldShell)"
                  stroke="url(#limeRim)"
                  strokeWidth="2.5"
                />
                {/* Inner bevel facet */}
                <path
                  d="M70 21L105 35V65C105 90.5 89.5 110.2 70 117.5C50.5 110.2 35 90.5 35 65V35L70 21Z"
                  fill="#050606"
                  stroke="rgba(245,243,239,0.14)"
                  strokeWidth="1.2"
                />
                {/* RedFlag geometric banner emblem */}
                <path
                  d="M54 92V44H88L80 57L88 70H54"
                  stroke="#C8FF00"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="54" cy="42" r="3" fill="#F5F3EF" />
              </svg>

              <p className="relative mt-2 font-mono text-[11px] tracking-[0.16em] uppercase text-[#C8C6C0]">
                Stage 01 · Approach Shield
              </p>
            </div>
          </div>

          {/* Right 3-Item Feature Callout Stack */}
          <div id="how-it-works" className="lg:col-span-4 scroll-mt-24 divide-y divide-[rgba(245,243,239,0.14)]">
            {FEATURE_CALLOUTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[rgba(245,243,239,0.16)] bg-[#0A0C0A] text-[#C8FF00]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="space-y-0.5">
                    <h2 className="font-condensed text-lg font-bold tracking-wide uppercase text-[#F5F3EF]">
                      {item.title}
                    </h2>
                    <p className="text-sm sm:text-[15px] text-[#C8C6C0] leading-snug">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
