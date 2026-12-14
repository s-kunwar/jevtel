import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowRight, Gamepad2 } from 'lucide-react';
import { HeroArcade3DStage } from './HeroArcade3DStage';
import { HeroParallaxBackdrop } from './HeroParallaxBackdrop';

interface HeroGatewayProps {
  onLaunchArcade: () => void;
  onJumpToBuilder: () => void;
  onJumpToLaptops: () => void;
  hasCompletedQuest: boolean;
  introReady: boolean;
  arcadeOpen: boolean;
  darkMode: boolean;
  globalMuted: boolean;
  onToggleGlobalMute: () => void;
  onVideoReady?: () => void;
  onCabinetArtReady?: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function HeroGateway({
  onLaunchArcade,
  onJumpToBuilder,
  onJumpToLaptops,
  hasCompletedQuest,
  introReady,
  arcadeOpen,
  darkMode,
  globalMuted,
  onToggleGlobalMute,
  onVideoReady,
  onCabinetArtReady,
}: HeroGatewayProps) {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const [launchNonce, setLaunchNonce] = useState(0);
  const [isMdUp, setIsMdUp] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );
  const [safetyReveal, setSafetyReveal] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const isCopyInView = useInView(copyRef, { once: true, amount: 0.05 });

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsMdUp(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    const timer = window.setTimeout(() => setSafetyReveal(true), 2800);
    return () => {
      mq.removeEventListener?.('change', sync);
      window.clearTimeout(timer);
    };
  }, []);

  const showCopy = Boolean(
    prefersReducedMotion || (introReady && (isMdUp || isCopyInView || safetyReveal))
  );

  const handleRequestCabinetLaunch = () => {
    setLaunchNonce((n) => n + 1);
  };

  return (
    <section
      id="top-gateway"
      ref={heroSectionRef}
      className="relative overflow-hidden bg-[#F5F5F7] py-10 text-[#1D1D1F] transition-colors duration-200 dark:bg-black dark:text-[#F5F5F7] sm:py-16 md:py-20"
    >
      <HeroParallaxBackdrop containerRef={heroSectionRef} darkMode={darkMode} />

      <div className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-6 md:px-10">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-10 lg:gap-14">
          {/* Calm Editorial Copy & Electric Blue Actions */}
          <div
            ref={copyRef}
            className="order-2 relative flex flex-col justify-center md:order-1 md:col-span-6"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={showCopy ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.45, delay: 0.04, ease: EASE_OUT_EXPO }}
              className="text-xs font-semibold tracking-wide text-[#0071E3] dark:text-[#2997FF]"
            >
              Intel Core Ultra Studio
            </motion.div>

            <h1
              className="font-editorial mt-2.5 text-[clamp(2.1rem,6.5vw,3.6rem)] font-bold leading-[1.06] tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]"
              style={{ textWrap: 'balance' }}
            >
              Don&apos;t buy a pretty laptop that slows down in six months.
            </h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={showCopy ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.5, delay: 0.16, ease: EASE_OUT_EXPO }}
              className="mt-4 max-w-[48ch] text-base leading-relaxed text-[#424245] dark:text-[#A1A1A6] sm:text-lg"
            >
              Test real laptop parts in a guided four-step studio, or jump into Byte&apos;s arcade quest to feel AI speed and battery life firsthand.
            </motion.p>

            {/* Primary & Secondary Actions */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={showCopy ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.5, delay: 0.22, ease: EASE_OUT_EXPO }}
              className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
            >
              <button
                type="button"
                data-arcade-launch="true"
                onClick={handleRequestCabinetLaunch}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#0071E3] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:text-black dark:hover:bg-[#54ADFF] sm:w-auto whitespace-nowrap shrink-0"
              >
                <Gamepad2 className="h-4.5 w-4.5 shrink-0" />
                <span>
                  {hasCompletedQuest
                    ? 'Replay Byte’s Quest'
                    : 'Play Byte’s Quest'}
                </span>
              </button>

              <button
                type="button"
                onClick={onJumpToBuilder}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-5 py-3 text-sm font-semibold text-[#1D1D1F] transition-colors hover:border-[#86868B] dark:border-[#38383D] dark:bg-[#1D1D1F] dark:text-[#F5F5F7] dark:hover:border-[#6E6E73] sm:w-auto whitespace-nowrap shrink-0"
              >
                <span>Start Guided Builder</span>
                <ArrowDown className="h-4 w-4 shrink-0 text-[#6E6E73] dark:text-[#A1A1A6]" />
              </button>
            </motion.div>

            {/* Quiet Direct Link */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={showCopy ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.5, delay: 0.28, ease: EASE_OUT_EXPO }}
              className="mt-6 hidden items-center justify-between border-t border-[#D2D2D7]/70 pt-4 dark:border-[#2C2C2E] sm:flex"
            >
              <button
                type="button"
                onClick={onJumpToLaptops}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0071E3] hover:underline dark:text-[#2997FF]"
              >
                <span>Jump to Matched Store Laptops</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                Drag cabinet to inspect
              </span>
            </motion.div>
          </div>

          {/* 3D Intel Silicon Forge Arcade Machine */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={
              introReady ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 16, scale: 0.98 }
            }
            transition={{ duration: 0.6, delay: 0.12, ease: EASE_OUT_EXPO }}
            className="order-1 relative z-10 md:order-2 md:col-span-6"
          >
            <HeroArcade3DStage
              launchNonce={launchNonce}
              paused={arcadeOpen}
              darkMode={darkMode}
              globalMuted={globalMuted}
              onToggleGlobalMute={onToggleGlobalMute}
              onLaunchComplete={onLaunchArcade}
              onRequestLaunch={handleRequestCabinetLaunch}
              onVideoReady={onVideoReady}
              onCabinetArtReady={onCabinetArtReady}
            />
          </motion.div>
        </div>
      </div>

      {/* Seamless Bottom Fade Into Guided Workbench */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-20 bg-gradient-to-b from-transparent to-white transition-colors duration-200 dark:to-black"
      />
    </section>
  );
}
