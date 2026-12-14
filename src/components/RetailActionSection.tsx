import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Copy,
  Gamepad2,
  MessageSquareText,
  SlidersHorizontal,
} from 'lucide-react';
import { TINY_SWORDS_AVATARS } from '../game/assets';
import { RETAILERS, STORE_FLOOR_CHECKLIST, type RetailerId } from '../game/landingData';
import {
  COOLING_OPTIONS,
  GRAPHICS_OPTIONS,
  MEMORY_OPTIONS,
  PROCESSOR_OPTIONS,
  STORAGE_OPTIONS,
  solveBuilderStoreMatch,
  type PcBuilderConfig,
} from '../game/pcBuilderData';

interface RetailActionSectionProps {
  builderConfig: PcBuilderConfig;
  matchSource: 'builder' | 'quest';
  questMatchedPcId?: string;
  onLaunchArcade: () => void;
  onAdjustParts: () => void;
  onAskNova?: (prompt?: string) => void;
  onBackStep?: () => void;
  onNextStep?: () => void;
}

export function RetailActionSection({
  builderConfig,
  matchSource,
  questMatchedPcId,
  onLaunchArcade,
  onAdjustParts,
  onAskNova,
  onBackStep,
  onNextStep,
}: RetailActionSectionProps) {
  const [retailerId, setRetailerId] = useState<RetailerId>('croma');
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [showFullSetup, setShowFullSetup] = useState(false);

  const retailer = RETAILERS.find((r) => r.id === retailerId) ?? RETAILERS[0];
  const storeMatch = solveBuilderStoreMatch(
    builderConfig,
    retailer,
    matchSource,
    questMatchedPcId
  );
  const verifiedCount = STORE_FLOOR_CHECKLIST.filter((c) => checkedIds[c.id]).length;

  const selectedCpuLabel =
    PROCESSOR_OPTIONS.find((p) => p.id === builderConfig.processor)?.label ?? '';
  const selectedGpuLabel =
    GRAPHICS_OPTIONS.find((g) => g.id === builderConfig.graphics)?.label ?? '';
  const selectedMemLabel =
    MEMORY_OPTIONS.find((m) => m.id === builderConfig.memory)?.label ?? '';
  const selectedSsdLabel =
    STORAGE_OPTIONS.find((s) => s.id === builderConfig.storage)?.label ?? '';
  const selectedCoolLabel =
    COOLING_OPTIONS.find((c) => c.id === builderConfig.cooling)?.label ?? '';

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyStoreCard = async () => {
    try {
      await navigator.clipboard.writeText(storeMatch.copyPayload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="store-guide"
      className="bg-white py-10 transition-colors duration-200 dark:bg-black sm:py-14"
    >
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 md:px-10">
        {/* Quiet Section Header */}
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
            03 · Store Floor Match &amp; Checklist
          </p>
          <h2
            className="font-editorial mt-1.5 text-2xl font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] sm:text-3xl md:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Bring this exact spec to the store floor.
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6] sm:text-base">
            Synced from your {matchSource === 'quest' ? 'quest with Byte' : 'laptop configuration'}.
          </p>
        </div>

        {/* 2-Column Clean Editorial Cards */}
        <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Left Half: Store Floor Match (1-Line Summary + 3 Scannable Bullets) */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#E5E5EA] bg-[#F5F5F7] p-6 dark:border-[#2C2C2E] dark:bg-[#1D1D1F] sm:p-7 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5EA] pb-4 dark:border-[#2C2C2E]">
                <h3 className="font-editorial text-xl font-semibold text-[#1D1D1F] dark:text-white">
                  Your Store Match
                </h3>
                <span className="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
                  {matchSource === 'quest' ? 'From Byte’s Quest' : 'From Builder'}
                </span>
              </div>

              {storeMatch.warningIfBargain && (
                <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#F5C6C2] bg-[#FFF5F5] p-3.5 text-xs leading-relaxed text-[#B91C1C] dark:border-[#5C2320] dark:bg-[#2A1515] dark:text-[#FCA5A5]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626] dark:text-[#FF6961]" />
                  <span>{storeMatch.warningIfBargain}</span>
                </div>
              )}

              {/* Tier Summary */}
              <div className="mt-5 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white dark:border-[#38383D] dark:bg-[#161617]">
                  <img
                    src={TINY_SWORDS_AVATARS[0]}
                    alt="Byte Seal"
                    referrerPolicy="no-referrer"
                    className="pixelated h-9 w-9 object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
                    {storeMatch.badgeLabel}
                  </div>
                  <h4 className="font-editorial mt-0.5 text-2xl font-bold text-[#1D1D1F] dark:text-white">
                    {storeMatch.recommendedTier}
                  </h4>
                </div>
              </div>

              {/* 1-Line Verdict + 3 Crisp Scannable Bullets */}
              <p className="mt-4 text-sm font-medium leading-relaxed text-[#1D1D1F] dark:text-[#F5F5F7]">
                {storeMatch.reason}
              </p>

              <ul className="mt-4 space-y-2 border-t border-[#E5E5EA] pt-4 text-sm text-[#424245] dark:border-[#2C2C2E] dark:text-[#D1D1D6]">
                <li>· Target store spec: <strong className="font-mono-tabular text-[#0071E3] dark:text-[#2997FF]">{storeMatch.specSummary}</strong></li>
                <li>· Processor: <strong className="font-medium text-[#1D1D1F] dark:text-white">{selectedCpuLabel}</strong></li>
                <li>· Memory &amp; storage: <strong className="font-medium text-[#1D1D1F] dark:text-white">{selectedMemLabel} · {selectedSsdLabel}</strong></li>
              </ul>

              {/* Tap-to-Reveal Remaining Configuration */}
              <button
                type="button"
                onClick={() => setShowFullSetup((prev) => !prev)}
                className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#0071E3] hover:underline dark:text-[#2997FF]"
              >
                <span>{showFullSetup ? 'Hide graphics & cooling details' : 'Reveal graphics & cooling details'}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${showFullSetup ? 'rotate-180' : ''}`}
                />
              </button>

              {showFullSetup && (
                <div className="mt-3 space-y-1.5 rounded-2xl border border-[#E5E5EA] bg-white p-4 text-xs dark:border-[#2C2C2E] dark:bg-[#161617]">
                  <div className="flex justify-between gap-4">
                    <span className="text-[#6E6E73] dark:text-[#A1A1A6]">Graphics</span>
                    <span className="font-semibold text-[#1D1D1F] dark:text-white">{selectedGpuLabel}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#6E6E73] dark:text-[#A1A1A6]">Cooling</span>
                    <span className="font-semibold text-[#1D1D1F] dark:text-white">{selectedCoolLabel}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E5E5EA] pt-4 dark:border-[#2C2C2E]">
              <button
                type="button"
                onClick={onAdjustParts}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#0071E3] hover:underline dark:text-[#2997FF] whitespace-nowrap"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Adjust Parts</span>
              </button>
              <button
                type="button"
                onClick={onLaunchArcade}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#424245] hover:text-[#1D1D1F] dark:text-[#D1D1D6] dark:hover:text-white whitespace-nowrap"
              >
                <Gamepad2 className="h-3.5 w-3.5" />
                <span>Play Byte&apos;s Quest</span>
              </button>
              {onAskNova && (
                <button
                  type="button"
                  onClick={() => onAskNova('Review my current setup and tell me if it fits my needs')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#0071E3] hover:underline dark:text-[#2997FF] whitespace-nowrap"
                >
                  <MessageSquareText className="h-3.5 w-3.5" />
                  <span>Ask NOVA</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Half: Retailer Selector + 4-Item Physical Checklist + Ask Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#E5E5EA] bg-[#F5F5F7] p-6 dark:border-[#2C2C2E] dark:bg-[#1D1D1F] sm:p-7 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-editorial text-xl font-semibold text-[#1D1D1F] dark:text-white">
                  Store Floor Checklist
                </h3>
                <span className="font-mono-tabular text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
                  {verifiedCount}/{STORE_FLOOR_CHECKLIST.length} Verified
                </span>
              </div>

              {/* Retailer Segmented Switch */}
              <div
                role="tablist"
                aria-label="Retail partner store"
                className="mt-4 grid grid-cols-3 gap-1 rounded-2xl bg-[#E8E8ED] p-1 dark:bg-[#2C2C2E]"
              >
                {RETAILERS.map((r) => {
                  const active = r.id === retailerId;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setRetailerId(r.id)}
                      className={`min-h-[40px] rounded-xl px-2 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#1D1D1F] shadow-xs dark:bg-[#3A3A3C] dark:text-white'
                          : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-white'
                      }`}
                    >
                      {r.name}
                    </button>
                  );
                })}
              </div>

              <p className="mt-3.5 text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                {retailer.floorTip}
              </p>

              {/* 4 Physical Checks */}
              <div className="mt-4 divide-y divide-[#E5E5EA] border-y border-[#E5E5EA] dark:divide-[#2C2C2E] dark:border-[#2C2C2E]">
                {STORE_FLOOR_CHECKLIST.map((item) => {
                  const checked = !!checkedIds[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleCheck(item.id)}
                      className="flex min-h-[52px] w-full items-start gap-3 py-3 text-left transition-colors hover:bg-white/60 dark:hover:bg-[#262629]/60"
                    >
                      {checked ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0071E3] dark:text-[#2997FF]" />
                      ) : (
                        <Circle className="mt-0.5 h-5 w-5 shrink-0 text-[#AEAEB2] dark:text-[#6E6E73]" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              checked
                                ? 'text-[#0071E3] line-through dark:text-[#2997FF]'
                                : 'text-[#1D1D1F] dark:text-white'
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="font-mono-tabular text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                            {item.badgeCheck}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                          {item.howToVerify}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean Copyable Store Ask-Card */}
            <div className="mt-5 rounded-2xl border border-[#E5E5EA] bg-white p-4 dark:border-[#2C2C2E] dark:bg-[#161617]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1D1D1F] dark:text-white">
                  {retailer.name} Salesperson Script
                </span>
                <button
                  type="button"
                  onClick={handleCopyStoreCard}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#0071E3] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:text-black dark:hover:bg-[#54ADFF] whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Checklist</span>
                    </>
                  )}
                </button>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#424245] dark:text-[#D1D1D6]">
                &ldquo;{storeMatch.askScript}&rdquo;
              </p>
            </div>
          </div>
        </div>

        {/* Guided Step Navigation */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          {onBackStep && (
            <button
              type="button"
              onClick={onBackStep}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-5 py-2 text-xs font-semibold text-[#1D1D1F] transition-colors hover:border-[#86868B] dark:border-[#38383D] dark:bg-[#1D1D1F] dark:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Stress Tests</span>
            </button>
          )}

          {onNextStep && (
            <button
              type="button"
              onClick={onNextStep}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:text-black dark:hover:bg-[#54ADFF]"
            >
              <span>Browse Matched Laptops</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
