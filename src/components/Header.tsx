import React from 'react';
import { ArrowRight } from 'lucide-react';

interface HeaderProps {
  onFocusChecker: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onFocusChecker }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(245,243,239,0.14)] bg-[#050606]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 py-3 sm:px-8">
        {/* Zone 1: Brand mark + REDFLAG wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8FF00]"
        >
          <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7 shrink-0" fill="none">
            <rect
              x="1.5"
              y="1.5"
              width="25"
              height="25"
              rx="6"
              fill="#0B0D0B"
              stroke="rgba(245,243,239,0.22)"
              strokeWidth="1.2"
            />
            <path
              d="M9 21V7.5H17.8L15.8 11.2L17.8 14.8H9"
              stroke="#C8FF00"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-condensed text-xl sm:text-2xl font-bold tracking-[0.06em] text-[#F5F3EF] uppercase">
            Red<span className="text-[#C8FF00]">Flag</span>
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C8C6C0]"
        >
          <a
            href="#how-it-works"
            className="whitespace-nowrap shrink-0 hover:text-[#F5F3EF] hover:underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8FF00] rounded"
          >
            How It Works
          </a>
          <a
            href="#approach-checker"
            className="whitespace-nowrap shrink-0 hover:text-[#F5F3EF] hover:underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8FF00] rounded"
          >
            Approach Checker
          </a>
          <a
            href="#presets"
            className="whitespace-nowrap shrink-0 hover:text-[#F5F3EF] hover:underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8FF00] rounded"
          >
            Presets
          </a>
          <a
            href="#safety-tips"
            className="whitespace-nowrap shrink-0 hover:text-[#F5F3EF] hover:underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8FF00] rounded"
          >
            Safety Tips
          </a>
        </nav>

        {/* Zone 3: Neon Lime pill CTA */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onFocusChecker}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#C8FF00] px-4 py-2 sm:px-5 text-xs sm:text-sm font-bold text-[#050606] hover:bg-[#B4E600] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F3EF]"
          >
            <span>Check a Message</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};
