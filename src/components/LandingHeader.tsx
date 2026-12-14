import { useState } from 'react';
import {
  Gamepad2,
  Menu,
  MessageSquareText,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { triggerHaptic } from '../game/haptics';

export type AppMode = 'fast' | 'pro';
export type FastStep = 1 | 2 | 3;
export type ProStep = 1 | 2 | 3 | 4;

interface LandingHeaderProps {
  appMode: AppMode;
  onChangeMode: (next: AppMode) => void;
  fastStep: FastStep;
  onSelectFastStep: (step: FastStep) => void;
  proStep: ProStep;
  onSelectProStep: (step: ProStep) => void;
  onPlayQuest: () => void;
  onOpenNova: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export function LandingHeader({
  appMode,
  onChangeMode,
  fastStep,
  onSelectFastStep,
  proStep,
  onSelectProStep,
  onPlayQuest,
  onOpenNova,
  darkMode,
  onToggleDarkMode,
  muted,
  onToggleMute,
}: LandingHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectFast = (step: FastStep) => {
    setMobileMenuOpen(false);
    triggerHaptic(8, muted);
    onSelectFastStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPro = (step: ProStep) => {
    setMobileMenuOpen(false);
    triggerHaptic(8, muted);
    onSelectProStep(step);
    document.getElementById('pro-workbench')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSwitchMode = (next: AppMode) => {
    if (next === appMode) return;
    triggerHaptic(10, muted);
    setMobileMenuOpen(false);
    onChangeMode(next);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#D2D2D7]/70 bg-[#FBFBFD]/85 backdrop-blur-xl transition-colors duration-200 dark:border-[#2C2C2E] dark:bg-[#161617]/85">
      <div className="mx-auto flex h-12 max-w-[1160px] items-center justify-between gap-2 px-3 sm:h-14 sm:gap-6 sm:px-6 md:px-10">
        {/* Zone 1: Clean Brand Wordmark + Mode Segmented Switch */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-5">
          <a
            href={appMode === 'fast' ? '#fast-guided-top' : '#top-gateway'}
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-editorial text-base font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] sm:text-lg whitespace-nowrap shrink-0"
          >
            Jevtel
          </a>

          <div
            role="group"
            aria-label="Experience mode"
            className="inline-flex items-center rounded-full bg-[#E8E8ED] p-0.5 dark:bg-[#2C2C2E] shrink-0"
          >
            <button
              type="button"
              onClick={() => handleSwitchMode('fast')}
              aria-pressed={appMode === 'fast'}
              className={`min-h-[30px] rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-all sm:min-h-[32px] sm:px-3.5 sm:text-xs whitespace-nowrap shrink-0 ${
                appMode === 'fast'
                  ? 'bg-white text-[#1D1D1F] shadow-xs dark:bg-[#3A3A3C] dark:text-white'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-white'
              }`}
            >
              Fast Mode
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('pro')}
              aria-pressed={appMode === 'pro'}
              className={`min-h-[30px] rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-all sm:min-h-[32px] sm:px-3.5 sm:text-xs whitespace-nowrap shrink-0 ${
                appMode === 'pro'
                  ? 'bg-white text-[#1D1D1F] shadow-xs dark:bg-[#3A3A3C] dark:text-white'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-white'
              }`}
            >
              Pro Builder
            </button>
          </div>
        </div>

        {/* Zone 2: Quiet Single-Line Step Navigation (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] lg:flex"
        >
          {appMode === 'fast' ? (
            <>
              <button
                type="button"
                onClick={() => handleSelectFast(1)}
                className={`transition-colors hover:text-[#1D1D1F] dark:hover:text-white whitespace-nowrap shrink-0 ${
                  fastStep === 1 ? 'font-semibold text-[#0071E3] dark:text-[#2997FF]' : ''
                }`}
              >
                01 · Routine
              </button>
              <button
                type="button"
                onClick={() => handleSelectFast(2)}
                className={`transition-colors hover:text-[#1D1D1F] dark:hover:text-white whitespace-nowrap shrink-0 ${
                  fastStep === 2 ? 'font-semibold text-[#0071E3] dark:text-[#2997FF]' : ''
                }`}
              >
                02 · 60s Showdown
              </button>
              <button
                type="button"
                onClick={() => handleSelectFast(3)}
                className={`transition-colors hover:text-[#1D1D1F] dark:hover:text-white whitespace-nowrap shrink-0 ${
                  fastStep === 3 ? 'font-semibold text-[#0071E3] dark:text-[#2997FF]' : ''
                }`}
              >
                03 · Store Match
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleSelectPro(1)}
                className={`transition-colors hover:text-[#1D1D1F] dark:hover:text-white whitespace-nowrap shrink-0 ${
                  proStep === 1 ? 'font-semibold text-[#0071E3] dark:text-[#2997FF]' : ''
                }`}
              >
                01 · Configure
              </button>
              <button
                type="button"
                onClick={() => handleSelectPro(2)}
                className={`transition-colors hover:text-[#1D1D1F] dark:hover:text-white whitespace-nowrap shrink-0 ${
                  proStep === 2 ? 'font-semibold text-[#0071E3] dark:text-[#2997FF]' : ''
                }`}
              >
                02 · Stress Test
              </button>
              <button
                type="button"
                onClick={() => handleSelectPro(3)}
                className={`transition-colors hover:text-[#1D1D1F] dark:hover:text-white whitespace-nowrap shrink-0 ${
                  proStep === 3 ? 'font-semibold text-[#0071E3] dark:text-[#2997FF]' : ''
                }`}
              >
                03 · Store Check
              </button>
              <button
                type="button"
                onClick={() => handleSelectPro(4)}
                className={`transition-colors hover:text-[#1D1D1F] dark:hover:text-white whitespace-nowrap shrink-0 ${
                  proStep === 4 ? 'font-semibold text-[#0071E3] dark:text-[#2997FF]' : ''
                }`}
              >
                04 · Laptops
              </button>
            </>
          )}
        </nav>

        {/* Zone 3: Calm Utility Controls + Primary Action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8, muted);
              onToggleMute();
            }}
            aria-label={muted ? 'Unmute site and game audio' : 'Mute site and game audio'}
            title={muted ? 'Unmute Audio [M]' : 'Mute Audio [M]'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D2D2D7] bg-white text-[#424245] transition-colors hover:border-[#86868B] hover:text-[#1D1D1F] dark:border-[#38383D] dark:bg-[#1D1D1F] dark:text-[#D1D1D6] dark:hover:border-[#6E6E73] dark:hover:text-white sm:h-9 sm:w-9 shrink-0"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5 text-[#D93829] dark:text-[#FF6961] sm:h-4 sm:w-4" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(8, muted);
              onToggleDarkMode();
            }}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0071E3]/30 bg-white text-[#0071E3] transition-colors hover:border-[#0071E3] dark:border-[#2997FF]/40 dark:bg-[#1D1D1F] dark:text-[#2997FF] dark:hover:border-[#2997FF] sm:h-9 sm:w-9 shrink-0"
          >
            <Gamepad2 className="h-3.5 w-3.5 sm:h-[17px] sm:w-[17px]" />
          </button>

          {appMode === 'pro' && (
            <>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(12, muted);
                  onPlayQuest();
                }}
                className="hidden h-9 items-center gap-1.5 rounded-full bg-[#0071E3] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:text-black dark:hover:bg-[#54ADFF] sm:inline-flex md:hidden whitespace-nowrap shrink-0"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>Play</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(12, muted);
                  onPlayQuest();
                }}
                className="hidden rounded-full bg-[#0071E3] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:text-black dark:hover:bg-[#54ADFF] md:inline-flex whitespace-nowrap shrink-0"
              >
                Play Byte&apos;s Quest
              </button>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8, muted);
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D2D2D7] bg-white text-[#1D1D1F] transition-colors hover:border-[#86868B] dark:border-[#38383D] dark:bg-[#1D1D1F] dark:text-[#F5F5F7] sm:h-9 sm:w-9 lg:hidden shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Calm Slide-Down Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#D2D2D7]/70 bg-[#FBFBFD] px-4 py-4 shadow-lg dark:border-[#2C2C2E] dark:bg-[#161617] lg:hidden">
          <nav aria-label="Mobile menu" className="flex flex-col gap-1">
            {appMode === 'fast' ? (
              <>
                <button
                  type="button"
                  onClick={() => handleSelectFast(1)}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    fastStep === 1
                      ? 'bg-[#F5F5F7] text-[#0071E3] dark:bg-[#2C2C2E] dark:text-[#2997FF]'
                      : 'text-[#1D1D1F] hover:bg-[#F5F5F7] dark:text-[#F5F5F7] dark:hover:bg-[#2C2C2E]'
                  }`}
                >
                  <span>01 · Routine &amp; Budget</span>
                  <span className="font-mono-tabular text-xs">Step 1</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectFast(2)}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    fastStep === 2
                      ? 'bg-[#F5F5F7] text-[#0071E3] dark:bg-[#2C2C2E] dark:text-[#2997FF]'
                      : 'text-[#1D1D1F] hover:bg-[#F5F5F7] dark:text-[#F5F5F7] dark:hover:bg-[#2C2C2E]'
                  }`}
                >
                  <span>02 · 60-Second Showdown</span>
                  <span className="font-mono-tabular text-xs">Step 2</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectFast(3)}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    fastStep === 3
                      ? 'bg-[#F5F5F7] text-[#0071E3] dark:bg-[#2C2C2E] dark:text-[#2997FF]'
                      : 'text-[#1D1D1F] hover:bg-[#F5F5F7] dark:text-[#F5F5F7] dark:hover:bg-[#2C2C2E]'
                  }`}
                >
                  <span>03 · Store Match &amp; Check</span>
                  <span className="font-mono-tabular text-xs">Step 3</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleSelectPro(1)}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    proStep === 1
                      ? 'bg-[#F5F5F7] text-[#0071E3] dark:bg-[#2C2C2E] dark:text-[#2997FF]'
                      : 'text-[#1D1D1F] hover:bg-[#F5F5F7] dark:text-[#F5F5F7] dark:hover:bg-[#2C2C2E]'
                  }`}
                >
                  <span>01 · Configure Laptop</span>
                  <span className="font-mono-tabular text-xs">Step 1</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPro(2)}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    proStep === 2
                      ? 'bg-[#F5F5F7] text-[#0071E3] dark:bg-[#2C2C2E] dark:text-[#2997FF]'
                      : 'text-[#1D1D1F] hover:bg-[#F5F5F7] dark:text-[#F5F5F7] dark:hover:bg-[#2C2C2E]'
                  }`}
                >
                  <span>02 · Real-World Stress Tests</span>
                  <span className="font-mono-tabular text-xs">Step 2</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPro(3)}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    proStep === 3
                      ? 'bg-[#F5F5F7] text-[#0071E3] dark:bg-[#2C2C2E] dark:text-[#2997FF]'
                      : 'text-[#1D1D1F] hover:bg-[#F5F5F7] dark:text-[#F5F5F7] dark:hover:bg-[#2C2C2E]'
                  }`}
                >
                  <span>03 · Store Floor Check</span>
                  <span className="font-mono-tabular text-xs">Step 3</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPro(4)}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    proStep === 4
                      ? 'bg-[#F5F5F7] text-[#0071E3] dark:bg-[#2C2C2E] dark:text-[#2997FF]'
                      : 'text-[#1D1D1F] hover:bg-[#F5F5F7] dark:text-[#F5F5F7] dark:hover:bg-[#2C2C2E]'
                  }`}
                >
                  <span>04 · Matched Laptops</span>
                  <span className="font-mono-tabular text-xs">Step 4</span>
                </button>
              </>
            )}

            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[#D2D2D7]/70 pt-3 dark:border-[#2C2C2E]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  triggerHaptic(10, muted);
                  onOpenNova();
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-4 text-xs font-semibold text-[#1D1D1F] dark:border-[#38383D] dark:bg-[#1D1D1F] dark:text-[#F5F5F7]"
              >
                <MessageSquareText className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                <span>Ask NOVA PC Advisor</span>
              </button>

              {appMode === 'pro' ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    triggerHaptic(14, muted);
                    onPlayQuest();
                  }}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#0071E3] px-4 text-xs font-semibold text-white dark:bg-[#2997FF] dark:text-black"
                >
                  <Gamepad2 className="h-4 w-4" />
                  <span>Play Byte&apos;s Quest</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSwitchMode('pro')}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0071E3] px-4 text-xs font-semibold text-white dark:bg-[#2997FF] dark:text-black"
                >
                  <Gamepad2 className="h-4 w-4" />
                  <span>Open Pro Builder &amp; Quest</span>
                </button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
