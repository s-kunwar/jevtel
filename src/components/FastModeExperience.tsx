import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BatteryCharging,
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  ClipboardCheck,
  Cpu,
  Film,
  Gamepad2,
  MessageSquareText,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Thermometer,
  WifiOff,
} from 'lucide-react';
import {
  BUDGET_OPTIONS,
  DAILY_LIFE_OPTIONS,
  PRIORITY_OPTIONS,
  SHOWDOWN_ROUNDS,
  SHOWDOWN_TELEMETRY,
  THREE_TAP_STORE_CHECK,
  formatFastInr,
  solveFastModeMatch,
  type BudgetTierId,
  type DailyLifeId,
  type FastModeMatchResult,
  type FastModeSelection,
  type FastStoreId,
  type PriorityId,
  type ShowdownMeterTelemetry,
  type ShowdownRoundId,
} from '../game/fastModeData';
import { triggerHaptic } from '../game/haptics';
import type { FastStep } from './LandingHeader';

interface FastModeExperienceProps {
  activeStep: FastStep;
  onChangeStep: (step: FastStep) => void;
  selection: FastModeSelection;
  onChangeSelection: (next: FastModeSelection) => void;
  storeFilter: FastStoreId;
  onChangeStoreFilter: (next: FastStoreId) => void;
  activeRound: ShowdownRoundId;
  onChangeRound: (next: ShowdownRoundId) => void;
  muted: boolean;
  onOpenNova: (promptText?: string) => void;
  onSwitchToPro: () => void;
}

function getDailyIcon(id: DailyLifeId) {
  switch (id) {
    case 'college':
      return BookOpen;
    case 'office':
      return Briefcase;
    case 'creator':
      return Sparkles;
    case 'movies_home':
      return Film;
    case 'study_gaming':
      return Gamepad2;
  }
}

interface AnimatedSvgMeterProps {
  label: string;
  valuePct: number;
  statusText: string;
  tone: 'good' | 'warn' | 'bad';
  invertedHeat?: boolean;
}

function AnimatedSvgMeter({
  label,
  valuePct,
  statusText,
  tone,
  invertedHeat = false,
}: AnimatedSvgMeterProps) {
  const clamped = Math.max(0, Math.min(100, valuePct));
  const barColor =
    tone === 'good'
      ? '#0071E3'
      : tone === 'warn'
        ? '#D97706'
        : '#DC2626';

  return (
    <div className="py-2">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-[#424245] dark:text-[#D1D1D6]">
          {label}
        </span>
        <span
          className={`font-mono-tabular text-xs font-semibold ${
            tone === 'good'
              ? 'text-[#0071E3] dark:text-[#2997FF]'
              : tone === 'warn'
                ? 'text-[#B45309] dark:text-[#FBBF24]'
                : 'text-[#C93424] dark:text-[#FF6961]'
          }`}
        >
          {invertedHeat ? `${clamped}% load` : `${clamped}%`} · {statusText}
        </span>
      </div>
      <svg
        viewBox="0 0 320 8"
        className="h-2 w-full overflow-visible"
        role="img"
        aria-label={`${label}: ${clamped} percent, ${statusText}`}
      >
        <rect
          x="0"
          y="0"
          width="320"
          height="8"
          rx="4"
          className="fill-[#E8E8ED] dark:fill-[#2C2C2E]"
        />
        <rect
          x="0"
          y="0"
          width={Math.max(12, Math.round((clamped / 100) * 320))}
          height="8"
          rx="4"
          fill={barColor}
          style={{ transition: 'width 450ms cubic-bezier(0.16, 1, 0.3, 1), fill 300ms ease' }}
        />
      </svg>
    </div>
  );
}

function ShowdownCardMeters({
  telemetry,
  isIntel,
}: {
  telemetry: ShowdownMeterTelemetry;
  isIntel: boolean;
}) {
  return (
    <div className="divide-y divide-[#E8E8ED] dark:divide-[#2C2C2E]">
      <AnimatedSvgMeter
        label="Heat & Fan Noise"
        valuePct={telemetry.heatNoisePct}
        statusText={telemetry.heatNoiseLabel}
        tone={
          telemetry.heatNoisePct <= 35
            ? 'good'
            : telemetry.heatNoisePct <= 60
              ? 'warn'
              : 'bad'
        }
        invertedHeat
      />
      <AnimatedSvgMeter
        label="Privacy Shield"
        valuePct={telemetry.privacyPct}
        statusText={telemetry.privacyLabel}
        tone={
          telemetry.privacyPct >= 85
            ? 'good'
            : telemetry.privacyPct >= 50
              ? 'warn'
              : 'bad'
        }
      />
      <AnimatedSvgMeter
        label="App Reliability"
        valuePct={telemetry.reliabilityPct}
        statusText={telemetry.reliabilityLabel}
        tone={
          telemetry.reliabilityPct >= 85
            ? 'good'
            : telemetry.reliabilityPct >= 60
              ? 'warn'
              : 'bad'
        }
      />

      {isIntel && (
        <div className="mt-2 flex items-center gap-2 pt-3 text-xs font-medium text-[#0071E3] dark:text-[#2997FF]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>100% Private &amp; Offline — notes stay on your laptop</span>
        </div>
      )}

      {!isIntel && telemetry.privacyAlert && (
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#F5C6C2] bg-[#FFF5F5] px-3 py-2 text-xs font-medium text-[#B91C1C] dark:border-[#5C2320] dark:bg-[#2A1515] dark:text-[#FCA5A5]">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#DC2626] dark:text-[#FF6961]" />
          <span>{telemetry.privacyAlert}</span>
        </div>
      )}
    </div>
  );
}

export function FastModeExperience({
  activeStep,
  onChangeStep,
  selection,
  onChangeSelection,
  storeFilter,
  onChangeStoreFilter: _onChangeStoreFilter,
  activeRound,
  onChangeRound,
  muted,
  onOpenNova,
  onSwitchToPro,
}: FastModeExperienceProps) {
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [showdownMetersExpanded, setShowdownMetersExpanded] = useState(false);
  const [showEnginesNote, setShowEnginesNote] = useState(false);

  const [showdownSlideIdx, setShowdownSlideIdx] = useState(0);
  const [advisorSlideIdx, setAdvisorSlideIdx] = useState(0);
  const [verifySlideIdx, setVerifySlideIdx] = useState(0);

  const showdownTrackRef = useRef<HTMLDivElement | null>(null);
  const advisorTrackRef = useRef<HTMLDivElement | null>(null);
  const verifyTrackRef = useRef<HTMLDivElement | null>(null);

  const computeNearestSlideIdx = (container: HTMLDivElement | null): number => {
    if (!container) return 0;
    const center = container.scrollLeft + container.clientWidth / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    Array.from(container.children).forEach((child, idx) => {
      const el = child as HTMLElement;
      const elCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(elCenter - center);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    return bestIdx;
  };

  const scrollTrackToIdx = (container: HTMLDivElement | null, idx: number) => {
    if (!container) return;
    const child = container.children[idx] as HTMLElement | undefined;
    if (!child) return;
    const targetLeft = Math.max(0, child.offsetLeft - (container.clientWidth - child.offsetWidth) / 2);
    container.scrollTo({ left: targetLeft, behavior: 'smooth' });
  };

  const match: FastModeMatchResult = useMemo(
    () => solveFastModeMatch(selection, storeFilter),
    [selection, storeFilter]
  );

  const roundMeta =
    SHOWDOWN_ROUNDS.find((r) => r.id === activeRound) ?? SHOWDOWN_ROUNDS[0];
  const telemetry = SHOWDOWN_TELEMETRY[activeRound];

  const handleSelectDailyLife = (id: DailyLifeId) => {
    triggerHaptic(8, muted);
    if (selection.primaryLife === id) return;
    if (selection.secondaryLife === id) {
      onChangeSelection({ ...selection, secondaryLife: null });
      return;
    }
    onChangeSelection({
      ...selection,
      primaryLife: id,
      secondaryLife: selection.secondaryLife === id ? null : selection.secondaryLife,
    });
  };

  const handleToggleSecondaryLife = (id: DailyLifeId) => {
    triggerHaptic(8, muted);
    if (id === selection.primaryLife) return;
    onChangeSelection({
      ...selection,
      secondaryLife: selection.secondaryLife === id ? null : id,
    });
  };

  const handleTogglePriority = (id: PriorityId) => {
    triggerHaptic(8, muted);
    const exists = selection.priorities.includes(id);
    const next = exists
      ? selection.priorities.filter((p) => p !== id)
      : [...selection.priorities, id];
    onChangeSelection({ ...selection, priorities: next });
  };

  const handleSelectBudget = (budgetTier: BudgetTierId) => {
    triggerHaptic(8, muted);
    onChangeSelection({ ...selection, budgetTier });
  };

  const handleNextRound = () => {
    triggerHaptic(10, muted);
    const idx = SHOWDOWN_ROUNDS.findIndex((r) => r.id === activeRound);
    const nextIdx = (idx + 1) % SHOWDOWN_ROUNDS.length;
    onChangeRound(SHOWDOWN_ROUNDS[nextIdx].id);
  };

  const goToStep = (next: FastStep) => {
    triggerHaptic(10, muted);
    onChangeStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const completedCheckCount = THREE_TAP_STORE_CHECK.filter(
    (s) => checkedSteps[s.id]
  ).length;

  return (
    <div
      id="fast-guided-top"
      className="fast-mode-canvas min-h-[calc(100vh-120px)] pb-16 text-[#1D1D1F] transition-colors duration-200 dark:text-[#F5F5F7] sm:pb-24"
    >
      {/* Calm Apple Guided Step Indicator */}
      <div className="border-b border-[#E8E8ED] bg-[#F5F5F7] dark:border-[#2C2C2E] dark:bg-[#101012]">
        <div className="mx-auto flex max-w-[980px] items-center justify-between gap-2 px-4 py-2.5 sm:justify-center sm:gap-12 sm:px-6">
          {(
            [
              { step: 1 as FastStep, label: '01 · Your Routine' },
              { step: 2 as FastStep, label: '02 · 60s Showdown' },
              { step: 3 as FastStep, label: '03 · Store Match' },
            ] as const
          ).map((item) => {
            const active = activeStep === item.step;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => goToStep(item.step)}
                aria-current={active ? 'step' : undefined}
                className={`min-h-[36px] border-b-2 px-1.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#0071E3] font-semibold text-[#0071E3] dark:border-[#2997FF] dark:text-[#2997FF]'
                    : 'border-transparent text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 1: YOUR ROUTINE & BUDGET */}
      {activeStep === 1 && (
        <section className="mx-auto max-w-[980px] px-4 pt-10 sm:px-6 sm:pt-16 md:px-10">
          {/* Serene Apple-Style Opening Title */}
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wide text-[#0071E3] dark:text-[#2997FF]">
              Croma · Reliance Digital · Vijay Sales
            </p>
            <h1
              className="font-fast-display mt-3 text-[clamp(2.1rem,5.2vw,3.5rem)] font-bold leading-[1.06] tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]"
              style={{ textWrap: 'balance' }}
            >
              A laptop that still feels fast in year four.
            </h1>
            <p className="mx-auto mt-4 max-w-[52ch] text-base leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6] sm:text-lg">
              Pick your routine and comfortable budget in three quick taps. Zero technical jargon.
            </p>
          </div>

          {/* 1. Daily Routine */}
          <div className="mt-12 rounded-3xl bg-[#F5F5F7] p-5 dark:bg-[#1D1D1F] sm:mt-14 sm:p-8">
            <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
              <h2 className="font-fast-display text-xl font-semibold tracking-tight text-[#1D1D1F] dark:text-white sm:text-2xl">
                1. What is your main daily routine?
              </h2>
              <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                Tap 1 primary pick · Optional 2nd need
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {DAILY_LIFE_OPTIONS.map((opt) => {
                const Icon = getDailyIcon(opt.id);
                const isPrimary = selection.primaryLife === opt.id;
                const isSecondary = selection.secondaryLife === opt.id;

                return (
                  <div
                    key={opt.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 transition-all duration-150 ${
                      isPrimary
                        ? 'border-[#0071E3] bg-white ring-2 ring-[#0071E3]/25 dark:border-[#2997FF] dark:bg-[#262629] dark:ring-[#2997FF]/30'
                        : isSecondary
                          ? 'border-[#86868B] bg-white dark:border-[#6E6E73] dark:bg-[#262629]'
                          : 'border-[#E5E5EA] bg-white hover:border-[#AEAEB2] dark:border-[#2C2C2E] dark:bg-[#161617] dark:hover:border-[#48484A]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectDailyLife(opt.id)}
                      aria-pressed={isPrimary}
                      className="flex min-h-[52px] w-full items-start gap-3 text-left"
                    >
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isPrimary
                            ? 'bg-[#0071E3] text-white dark:bg-[#2997FF] dark:text-black'
                            : 'bg-[#F5F5F7] text-[#424245] dark:bg-[#2C2C2E] dark:text-[#D1D1D6]'
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-fast-display text-[15px] font-semibold leading-snug text-[#1D1D1F] dark:text-white">
                            {opt.title}
                          </span>
                          {(isPrimary || isSecondary) && (
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white ${
                                isPrimary
                                  ? 'bg-[#0071E3] dark:bg-[#2997FF] dark:text-black'
                                  : 'bg-[#424245] dark:bg-[#8E8E93] dark:text-black'
                              }`}
                            >
                              <Check className="h-3 w-3 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                          {opt.examples}
                        </p>
                      </div>
                    </button>

                    <div className="mt-3 flex items-center justify-between border-t border-[#F2F2F7] pt-2.5 dark:border-[#2C2C2E]">
                      <span
                        className={`text-[11px] font-medium ${
                          isPrimary
                            ? 'text-[#0071E3] dark:text-[#2997FF]'
                            : 'text-[#86868B] dark:text-[#8E8E93]'
                        }`}
                      >
                        {isPrimary ? 'Main pick' : isSecondary ? 'Added as 2nd need' : 'Select'}
                      </span>

                      {!isPrimary && (
                        <button
                          type="button"
                          onClick={() => handleToggleSecondaryLife(opt.id)}
                          className="min-h-[30px] text-xs font-medium text-[#0071E3] hover:underline dark:text-[#2997FF]"
                        >
                          {isSecondary ? 'Remove extra' : '+ Also add'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Priorities & 3. Budget */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-3xl bg-[#F5F5F7] p-5 dark:bg-[#1D1D1F] sm:p-7 lg:col-span-6">
              <h2 className="font-fast-display text-lg font-semibold text-[#1D1D1F] dark:text-white sm:text-xl">
                2. What matters most?
              </h2>
              <div className="mt-4 space-y-2.5">
                {PRIORITY_OPTIONS.map((p) => {
                  const active = selection.priorities.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleTogglePriority(p.id)}
                      aria-pressed={active}
                      className={`flex min-h-[50px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition-all ${
                        active
                          ? 'border-[#0071E3] bg-white font-semibold text-[#1D1D1F] ring-1 ring-[#0071E3]/25 dark:border-[#2997FF] dark:bg-[#262629] dark:text-white'
                          : 'border-[#E5E5EA] bg-white text-[#424245] hover:border-[#AEAEB2] dark:border-[#2C2C2E] dark:bg-[#161617] dark:text-[#D1D1D6]'
                      }`}
                    >
                      <span>{p.label}</span>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          active
                            ? 'border-[#0071E3] bg-[#0071E3] text-white dark:border-[#2997FF] dark:bg-[#2997FF] dark:text-black'
                            : 'border-[#C7C7CC] bg-transparent dark:border-[#48484A]'
                        }`}
                      >
                        {active && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl bg-[#F5F5F7] p-5 dark:bg-[#1D1D1F] sm:p-7 lg:col-span-6">
              <div>
                <h2 className="font-fast-display text-lg font-semibold text-[#1D1D1F] dark:text-white sm:text-xl">
                  3. Comfortable budget
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {BUDGET_OPTIONS.map((b) => {
                    const active = selection.budgetTier === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => handleSelectBudget(b.id)}
                        aria-pressed={active}
                        className={`flex min-h-[64px] items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left transition-all ${
                          active
                            ? 'border-[#0071E3] bg-white text-[#1D1D1F] ring-2 ring-[#0071E3]/25 dark:border-[#2997FF] dark:bg-[#262629] dark:text-white dark:ring-[#2997FF]/30'
                            : 'border-[#E5E5EA] bg-white text-[#1D1D1F] hover:border-[#AEAEB2] dark:border-[#2C2C2E] dark:bg-[#161617] dark:text-[#F5F5F7]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-mono-tabular text-sm font-semibold">{b.label}</div>
                          <div className="mt-0.5 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                            {b.hint}
                          </div>
                        </div>
                        {active && (
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0071E3] text-white dark:bg-[#2997FF] dark:text-black">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-[#E5E5EA] pt-5 dark:border-[#2C2C2E] sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                  Preview match:{' '}
                  <span className="font-semibold text-[#1D1D1F] dark:text-white">
                    {match.primaryLaptop.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:text-black dark:hover:bg-[#54ADFF] whitespace-nowrap"
                >
                  <span>Continue to 60s Showdown</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* STEP 2: THE 60-SECOND STORE SHOWDOWN (ONE MOMENT, 1 HEADLINE METRIC + TAP TO REVEAL) */}
      {activeStep === 2 && (
        <section className="mx-auto max-w-[980px] px-4 pt-8 sm:px-6 sm:pt-12 md:px-10">
          {/* Step Back/Next Bar */}
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#0071E3] hover:underline dark:text-[#2997FF]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Edit Routine</span>
            </button>

            <span className="font-mono-tabular text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
              Step 2 of 3
            </span>

            <button
              type="button"
              onClick={() => goToStep(3)}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#0071E3] hover:underline dark:text-[#2997FF]"
            >
              <span>Skip to Store Match</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mx-auto mt-6 max-w-2xl text-center">
            <h1
              className="font-fast-display text-[clamp(1.75rem,4.2vw,2.85rem)] font-bold leading-tight tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]"
              style={{ textWrap: 'balance' }}
            >
              Same price today. Different story later.
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6] sm:text-base">
              Pick any real-world moment to compare your Core Ultra match with a generic lookalike.
            </p>
          </div>

          {/* Segmented Stress Moment Selector */}
          <div
            role="tablist"
            aria-label="Real-world stress moments"
            className="mt-7 flex items-stretch gap-1 overflow-x-auto rounded-2xl bg-[#F5F5F7] p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden dark:bg-[#1D1D1F] sm:grid sm:grid-cols-4 sm:overflow-visible"
          >
            {SHOWDOWN_ROUNDS.map((round) => {
              const isSelected = activeRound === round.id;
              return (
                <button
                  key={round.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={(e) => {
                    triggerHaptic(10, muted);
                    onChangeRound(round.id);
                    e.currentTarget.scrollIntoView({
                      inline: 'center',
                      block: 'nearest',
                      behavior: 'smooth',
                    });
                  }}
                  className={`flex min-h-[42px] shrink-0 items-center justify-center rounded-xl px-3.5 py-2 text-center text-xs font-semibold transition-all whitespace-nowrap ${
                    isSelected
                      ? 'bg-white text-[#1D1D1F] shadow-xs dark:bg-[#2C2C2E] dark:text-white'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-white'
                  }`}
                >
                  <span className="sm:hidden">{round.shortLabel}</span>
                  <span className="hidden sm:inline">{round.buttonLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Calm Scene Context Line */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <div className="font-fast-display text-base font-semibold text-[#1D1D1F] dark:text-white">
                {roundMeta.headline}
              </div>
              <p className="mt-0.5 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                {roundMeta.sceneSummary}
              </p>
            </div>
            {activeRound === 'train_offline' && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0071E3] dark:text-[#2997FF]">
                <WifiOff className="h-3.5 w-3.5" />
                <span>Offline Test</span>
              </span>
            )}
          </div>

          {/* Mobile Quick Switch */}
          <div className="mt-4 flex items-center justify-between gap-2 md:hidden">
            <div className="inline-flex items-center rounded-full bg-[#F5F5F7] p-1 dark:bg-[#1D1D1F]">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8, muted);
                  setShowdownSlideIdx(0);
                  scrollTrackToIdx(showdownTrackRef.current, 0);
                }}
                className={`min-h-[34px] rounded-full px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  showdownSlideIdx === 0
                    ? 'bg-white text-[#1D1D1F] shadow-xs dark:bg-[#2C2C2E] dark:text-white'
                    : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                }`}
              >
                1. Intel AI PC
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8, muted);
                  setShowdownSlideIdx(1);
                  scrollTrackToIdx(showdownTrackRef.current, 1);
                }}
                className={`min-h-[34px] rounded-full px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  showdownSlideIdx === 1
                    ? 'bg-white text-[#1D1D1F] shadow-xs dark:bg-[#2C2C2E] dark:text-white'
                    : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                }`}
              >
                2. Lookalike
              </button>
            </div>
            <span className="font-mono-tabular text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
              {showdownSlideIdx + 1} / 2
            </span>
          </div>

          {/* Comparison Cards: 1 Headline Metric + Reveal Full Telemetry on Tap */}
          <div
            ref={showdownTrackRef}
            onScroll={() => setShowdownSlideIdx(computeNearestSlideIdx(showdownTrackRef.current))}
            className="mt-3 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mt-6 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:pb-0"
          >
            {/* Intel Card */}
            <article className="flex w-[88vw] max-w-[370px] shrink-0 snap-center flex-col justify-between rounded-3xl border border-[#0071E3]/40 bg-white p-6 shadow-xs dark:border-[#2997FF]/45 dark:bg-[#1D1D1F] md:w-auto md:max-w-none">
              <div>
                <div className="flex items-baseline justify-between gap-2 border-b border-[#E5E5EA] pb-4 dark:border-[#2C2C2E]">
                  <div>
                    <div className="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
                      Your Core Ultra Match
                    </div>
                    <h3 className="font-fast-display mt-0.5 text-lg font-semibold text-[#1D1D1F] dark:text-white">
                      {match.primaryLaptop.name}
                    </h3>
                  </div>
                  <div className="font-mono-tabular text-base font-semibold text-[#1D1D1F] dark:text-white">
                    {formatFastInr(match.primaryLaptop.priceInr)}
                  </div>
                </div>

                {/* Single Headline Metric */}
                <div className="mt-5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                      Battery Left
                    </span>
                    <span className="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
                      {telemetry.intel.batteryNote}
                    </span>
                  </div>
                  <div className="font-mono-tabular mt-1 text-4xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
                    {telemetry.intel.batteryLeftPct}%
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E8E8ED] dark:bg-[#2C2C2E]">
                    <div
                      className="h-full rounded-full bg-[#0071E3] transition-all duration-300 dark:bg-[#2997FF]"
                      style={{ width: `${telemetry.intel.batteryLeftPct}%` }}
                    />
                  </div>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#424245] dark:text-[#D1D1D6]">
                  {roundMeta.intelTakeaway}
                </p>

                {showdownMetersExpanded && (
                  <div className="mt-4 border-t border-[#E5E5EA] pt-3 dark:border-[#2C2C2E]">
                    <ShowdownCardMeters telemetry={telemetry.intel} isIntel />
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(6, muted);
                  setShowdownMetersExpanded((prev) => !prev);
                }}
                className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#0071E3] hover:underline dark:text-[#2997FF]"
              >
                <span>{showdownMetersExpanded ? 'Hide full meters' : 'Reveal all 4 live meters'}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${showdownMetersExpanded ? 'rotate-180' : ''}`}
                />
              </button>
            </article>

            {/* Generic Lookalike Card */}
            <article className="flex w-[88vw] max-w-[370px] shrink-0 snap-center flex-col justify-between rounded-3xl border border-[#E5E5EA] bg-[#F5F5F7] p-6 dark:border-[#2C2C2E] dark:bg-[#161617] md:w-auto md:max-w-none">
              <div>
                <div className="flex items-baseline justify-between gap-2 border-b border-[#E5E5EA] pb-4 dark:border-[#2C2C2E]">
                  <div>
                    <div className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                      Same-Price Lookalike
                    </div>
                    <h3 className="font-fast-display mt-0.5 text-lg font-semibold text-[#1D1D1F] dark:text-white">
                      {match.genericRival.label}
                    </h3>
                  </div>
                  <div className="font-mono-tabular text-base font-semibold text-[#6E6E73] dark:text-[#A1A1A6]">
                    ~{formatFastInr(match.genericRival.approxPriceInr)}
                  </div>
                </div>

                {/* Single Headline Metric */}
                <div className="mt-5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                      Battery Left
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        telemetry.generic.batteryLeftPct < 35
                          ? 'text-[#C93424] dark:text-[#FF6961]'
                          : 'text-[#B45309] dark:text-[#FBBF24]'
                      }`}
                    >
                      {telemetry.generic.batteryNote}
                    </span>
                  </div>
                  <div className="font-mono-tabular mt-1 text-4xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
                    {telemetry.generic.batteryLeftPct}%
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E5E5EA] dark:bg-[#2C2C2E]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        telemetry.generic.batteryLeftPct < 35 ? 'bg-[#DC2626]' : 'bg-[#D97706]'
                      }`}
                      style={{ width: `${telemetry.generic.batteryLeftPct}%` }}
                    />
                  </div>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#424245] dark:text-[#D1D1D6]">
                  {roundMeta.genericTakeaway}
                </p>

                {showdownMetersExpanded && (
                  <div className="mt-4 border-t border-[#E5E5EA] pt-3 dark:border-[#2C2C2E]">
                    <ShowdownCardMeters telemetry={telemetry.generic} isIntel={false} />
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(6, muted);
                  setShowdownMetersExpanded((prev) => !prev);
                }}
                className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-white"
              >
                <span>{showdownMetersExpanded ? 'Hide full meters' : 'Reveal all 4 live meters'}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${showdownMetersExpanded ? 'rotate-180' : ''}`}
                />
              </button>
            </article>
          </div>

          {/* Optional 10-Second 3-Engine Explanation Disclosure */}
          <div className="mt-6 rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7] px-5 py-3.5 dark:border-[#2C2C2E] dark:bg-[#1D1D1F]">
            <button
              type="button"
              onClick={() => setShowEnginesNote((prev) => !prev)}
              className="flex min-h-[36px] w-full items-center justify-between gap-3 text-left text-sm font-semibold text-[#1D1D1F] dark:text-white"
            >
              <span>Why Core Ultra stays cool &amp; fast (10-second overview)</span>
              <ChevronDown
                className={`h-4 w-4 text-[#6E6E73] transition-transform ${showEnginesNote ? 'rotate-180' : ''}`}
              />
            </button>
            {showEnginesNote && (
              <div className="mt-3 grid grid-cols-1 gap-4 border-t border-[#E5E5EA] pt-4 dark:border-[#2C2C2E] md:grid-cols-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F] dark:text-white">
                    <Cpu className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                    <span>1. Everyday CPU</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                    20+ browser tabs, Tally, and Excel stay smooth without hesitation.
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F] dark:text-white">
                    <Thermometer className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                    <span>2. Intel Arc Graphics</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                    Canva, reels editing, and 4K video run cleanly inside thin laptops.
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F] dark:text-white">
                    <BatteryCharging className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                    <span>3. AI Boost NPU</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                    Handles call blur and offline notes quietly so battery lasts all day.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Step Footer Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleNextRound}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-5 py-2 text-xs font-semibold text-[#1D1D1F] transition-colors hover:border-[#86868B] dark:border-[#38383D] dark:bg-[#1D1D1F] dark:text-white"
            >
              <span>Try Next Moment</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => goToStep(3)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:text-black dark:hover:bg-[#54ADFF]"
            >
              <span>See Store Match &amp; 30s Check</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 3: ASK THE STORE ADVISOR (BUTTON-FREE SLIDE CARDS) & 30-SECOND CHECK */}
      {activeStep === 3 && (
        <section className="mx-auto max-w-[980px] px-4 pt-8 sm:px-6 sm:pt-12 md:px-10">
          {/* Top Step Controls */}
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#0071E3] hover:underline dark:text-[#2997FF]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to 60s Showdown</span>
            </button>

            <span className="font-mono-tabular text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
              Step 3 of 3
            </span>
          </div>

          <div className="mx-auto mt-6 max-w-2xl text-center">
            <h1
              className="font-fast-display text-[clamp(1.75rem,4.2vw,2.85rem)] font-bold leading-tight tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]"
              style={{ textWrap: 'balance' }}
            >
              Ask the store advisor for this match.
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6] sm:text-base">
              Slide across Croma, Reliance Digital, and Vijay Sales cards. Tap any card to reveal full specs.
            </p>
          </div>

          {/* Pure Slide-Over Store Cards (ZERO <button> elements inside — store & tap-to-reveal native <details>) */}
          <div className="mt-4 text-center font-mono-tabular text-xs text-[#6E6E73] dark:text-[#A1A1A6] lg:hidden">
            Card {advisorSlideIdx + 1} of {match.storePicks.length}
          </div>

          <div
            ref={advisorTrackRef}
            onScroll={() => setAdvisorSlideIdx(computeNearestSlideIdx(advisorTrackRef.current))}
            className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mt-8 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:pb-0"
          >
            {match.storePicks.map((laptop, idx) => {
              const isTopPick = idx === 0;
              const perYearInr = Math.round(laptop.priceInr / 4);
              return (
                <article
                  key={laptop.id}
                  className={`flex w-[86vw] max-w-[360px] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-3xl border p-6 transition-all lg:w-auto lg:max-w-none ${
                    isTopPick
                      ? 'border-[#0071E3] bg-white ring-2 ring-[#0071E3]/20 dark:border-[#2997FF] dark:bg-[#1D1D1F] dark:ring-[#2997FF]/25'
                      : 'border-[#E5E5EA] bg-[#F5F5F7] dark:border-[#2C2C2E] dark:bg-[#161617]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#0071E3] dark:text-[#2997FF]">
                        {laptop.retailerName}
                      </span>
                      <span className="text-[#6E6E73] dark:text-[#A1A1A6]">
                        {isTopPick ? 'Best Match' : laptop.seriesLabel}
                      </span>
                    </div>

                    <h3 className="font-fast-display mt-2 text-lg font-semibold leading-snug text-[#1D1D1F] dark:text-white">
                      {laptop.name}
                    </h3>

                    <div className="mt-3 flex items-baseline justify-between border-b border-[#E5E5EA] pb-4 dark:border-[#2C2C2E]">
                      <span className="font-mono-tabular text-2xl font-bold text-[#1D1D1F] dark:text-white">
                        {formatFastInr(laptop.priceInr)}
                      </span>
                      <span className="font-mono-tabular text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                        {formatFastInr(perYearInr)} / yr
                      </span>
                    </div>

                    {/* 1 Headline Metric */}
                    <div className="mt-4">
                      <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                        Real-World Endurance
                      </div>
                      <div className="font-mono-tabular mt-0.5 text-base font-semibold text-[#1D1D1F] dark:text-white">
                        Up to {laptop.batteryHours}h battery · {laptop.ram}
                      </div>
                    </div>
                  </div>

                  {/* Native Button-Free Tap Disclosure for Full Specs */}
                  <details className="group mt-5 border-t border-[#E5E5EA] pt-3.5 text-xs dark:border-[#2C2C2E]">
                    <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-[#0071E3] dark:text-[#2997FF]">
                      <span>Tap for full specs &amp; SKU</span>
                      <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                    </summary>

                    <div className="mt-3 space-y-2.5 text-[#424245] dark:text-[#D1D1D6]">
                      <p className="leading-relaxed">{laptop.whyItFitsPlain}</p>
                      <dl className="grid grid-cols-2 gap-2 border-t border-[#E5E5EA] pt-2.5 dark:border-[#2C2C2E]">
                        <div>
                          <dt className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">Processor</dt>
                          <dd className="font-semibold text-[#1D1D1F] dark:text-white">
                            {laptop.processor}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">Graphics</dt>
                          <dd className="font-semibold text-[#1D1D1F] dark:text-white">
                            {laptop.graphics}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">Storage &amp; Weight</dt>
                          <dd className="font-mono-tabular font-semibold text-[#1D1D1F] dark:text-white">
                            {laptop.storage} · {laptop.weightKg} kg
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">Store SKU</dt>
                          <dd className="font-mono-tabular font-semibold text-[#1D1D1F] dark:text-white">
                            {laptop.storeSku}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </details>
                </article>
              );
            })}
          </div>

          {/* Passive Slide Dots on Mobile */}
          <div className="mt-2 flex items-center justify-center gap-1.5 lg:hidden" aria-hidden="true">
            {match.storePicks.map((laptop, idx) => (
              <span
                key={laptop.id}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  advisorSlideIdx === idx
                    ? 'w-5 bg-[#0071E3] dark:bg-[#2997FF]'
                    : 'w-1.5 bg-[#D2D2D7] dark:bg-[#38383D]'
                }`}
              />
            ))}
          </div>

          {/* Quiet Hairline 4-Year Value & Advice Row */}
          <div className="mt-8 grid grid-cols-1 gap-6 border-y border-[#E5E5EA] py-6 dark:border-[#2C2C2E] lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="text-xs font-semibold text-[#6E6E73] dark:text-[#A1A1A6]">
                4-Year Cost Comparison ({match.primaryLaptop.retailerName})
              </div>
              <div className="mt-2 space-y-1.5 text-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-medium text-[#1D1D1F] dark:text-white">
                    This Core Ultra AI PC (1 laptop · 4 years)
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#0071E3] dark:text-[#2997FF]">
                    {formatFastInr(match.intelFourYearPerYear)} / yr
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[#6E6E73] dark:text-[#A1A1A6]">
                    Budget rival replaced in {match.genericRival.replacementMonths}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#C93424] dark:text-[#FF6961]">
                    {formatFastInr(match.genericFourYearPerYear)} / yr
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-[#E5E5EA] pt-4 dark:border-[#2C2C2E] lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
              <div className="text-xs font-semibold text-[#6E6E73] dark:text-[#A1A1A6]">
                Skip Paying Extra For
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#424245] dark:text-[#D1D1D6]">
                {match.dontNeedToPayFor}
              </p>
            </div>
          </div>

          {/* 30-Second In-Store Verification Check */}
          <div className="mt-8 rounded-3xl bg-[#F5F5F7] p-5 dark:bg-[#1D1D1F] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
                  <ClipboardCheck className="h-4 w-4" />
                  <span>Before You Pay</span>
                </div>
                <h2 className="font-fast-display mt-1 text-lg font-semibold text-[#1D1D1F] dark:text-white sm:text-xl">
                  30-Second In-Store Verification Check
                </h2>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#6E6E73] dark:text-[#A1A1A6]">
                {completedCheckCount} / {THREE_TAP_STORE_CHECK.length} checked
              </span>
            </div>

            <div
              ref={verifyTrackRef}
              onScroll={() => setVerifySlideIdx(computeNearestSlideIdx(verifyTrackRef.current))}
              className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:pb-0"
            >
              {THREE_TAP_STORE_CHECK.map((step) => {
                const checked = Boolean(checkedSteps[step.id]);
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic(8, muted);
                      setCheckedSteps((prev) => ({ ...prev, [step.id]: !prev[step.id] }));
                    }}
                    aria-pressed={checked}
                    className={`flex min-h-[124px] w-[84vw] max-w-[330px] shrink-0 snap-center flex-col justify-between rounded-2xl border p-4 text-left transition-all md:w-auto md:max-w-none ${
                      checked
                        ? 'border-[#0071E3] bg-white ring-2 ring-[#0071E3]/25 dark:border-[#2997FF] dark:bg-[#262629] dark:ring-[#2997FF]/30'
                        : 'border-[#E5E5EA] bg-white hover:border-[#AEAEB2] dark:border-[#2C2C2E] dark:bg-[#161617]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tabular text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
                          Step 0{step.stepNo}
                        </span>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            checked
                              ? 'border-[#0071E3] bg-[#0071E3] text-white dark:border-[#2997FF] dark:bg-[#2997FF] dark:text-black'
                              : 'border-[#C7C7CC] dark:border-[#48484A]'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                      </div>
                      <div className="font-fast-display mt-2 text-sm font-semibold text-[#1D1D1F] dark:text-white">
                        {step.title}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                        {step.plainInstruction}
                      </p>
                    </div>
                    <p className="mt-3 text-xs font-medium text-[#0071E3] dark:text-[#2997FF]">
                      Look for: {step.whatToLookFor}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 md:hidden">
              <div className="flex items-center">
                {THREE_TAP_STORE_CHECK.map((step, idx) => (
                  <button
                    key={step.id}
                    type="button"
                    aria-label={`Jump to verification step ${step.stepNo}`}
                    onClick={() => {
                      triggerHaptic(6, muted);
                      setVerifySlideIdx(idx);
                      scrollTrackToIdx(verifyTrackRef.current, idx);
                    }}
                    className="inline-flex min-h-[36px] min-w-[28px] items-center justify-center"
                  >
                    <span
                      className={`h-1.5 rounded-full transition-all duration-200 ${
                        verifySlideIdx === idx
                          ? 'w-5 bg-[#0071E3] dark:bg-[#2997FF]'
                          : 'w-1.5 bg-[#D2D2D7] dark:bg-[#38383D]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="font-mono-tabular text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                {verifySlideIdx + 1} / {THREE_TAP_STORE_CHECK.length}
              </span>
            </div>

            {/* Quiet Help Row */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5EA] pt-5 dark:border-[#2C2C2E]">
              <button
                type="button"
                onClick={() => onOpenNova()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0071E3] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:text-black dark:hover:bg-[#54ADFF] whitespace-nowrap"
              >
                <MessageSquareText className="h-4 w-4" />
                <span>Ask NOVA Questions</span>
              </button>

              <button
                type="button"
                onClick={onSwitchToPro}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#0071E3] hover:underline dark:text-[#2997FF]"
              >
                <span>Open Pro Builder &amp; Arcade</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
