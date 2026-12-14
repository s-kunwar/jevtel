import { useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BatteryCharging,
  BatteryWarning,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Fan,
  Flame,
  Gauge,
  HardDrive,
  MemoryStick,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
  Wind,
  Zap,
} from 'lucide-react';
import { EDITORIAL_ART_URLS } from '../game/assets';
import {
  COOLING_OPTIONS,
  GRAPHICS_OPTIONS,
  MEMORY_OPTIONS,
  PROCESSOR_OPTIONS,
  STORAGE_OPTIONS,
  WORKLOAD_SCENARIOS,
  resolveCutawayArtKey,
  simulatePcBenchmark,
  type CutawayArtKey,
  type PartArtKey,
  type PcBuilderConfig,
  type WorkloadScenarioId,
} from '../game/pcBuilderData';
import { triggerHaptic } from '../game/haptics';

interface AiPcForgeSectionProps {
  viewMode: 'configure' | 'benchmark';
  config: PcBuilderConfig;
  onChangeConfig: (next: PcBuilderConfig) => void;
  scenario: WorkloadScenarioId;
  onChangeScenario: (next: WorkloadScenarioId) => void;
  xessEnabled: boolean;
  onToggleXess: () => void;
  onBackStep?: () => void;
  onNextStep?: () => void;
}

type SlotCategoryKey = 'processor' | 'graphics' | 'memory' | 'storage' | 'cooling';

interface LeaderAnchors {
  topLeft: [number, number];
  topRight: [number, number];
  bottomLeft: [number, number];
  bottomRight: [number, number];
  heatOrigin: [number, number];
  airflowStart: [number, number];
  airflowEnd: [number, number];
  fanCenter: [number, number];
}

const CUTAWAY_ANCHORS: Record<CutawayArtKey, LeaderAnchors> = {
  bargainTrap: {
    topLeft: [356, 330],
    topRight: [466, 256],
    bottomLeft: [288, 386],
    bottomRight: [538, 344],
    heatOrigin: [356, 320],
    airflowStart: [466, 256],
    airflowEnd: [520, 210],
    fanCenter: [466, 256],
  },
  ultra5Ultrabook: {
    topLeft: [362, 224],
    topRight: [604, 214],
    bottomLeft: [294, 424],
    bottomRight: [556, 290],
    heatOrigin: [362, 224],
    airflowStart: [362, 224],
    airflowEnd: [604, 214],
    fanCenter: [604, 214],
  },
  ultra7Arc: {
    topLeft: [392, 240],
    topRight: [552, 294],
    bottomLeft: [292, 416],
    bottomRight: [542, 392],
    heatOrigin: [392, 240],
    airflowStart: [392, 240],
    airflowEnd: [542, 392],
    fanCenter: [542, 392],
  },
  ultraX9Pro: {
    topLeft: [324, 266],
    topRight: [518, 194],
    bottomLeft: [404, 316],
    bottomRight: [540, 376],
    heatOrigin: [404, 316],
    airflowStart: [232, 326],
    airflowEnd: [518, 194],
    fanCenter: [518, 194],
  },
  rtx4060Dual: {
    topLeft: [382, 226],
    topRight: [468, 272],
    bottomLeft: [288, 306],
    bottomRight: [442, 358],
    heatOrigin: [468, 272],
    airflowStart: [262, 188],
    airflowEnd: [615, 312],
    fanCenter: [615, 312],
  },
};

const SLOT_TABS: { key: SlotCategoryKey; label: string }[] = [
  { key: 'processor', label: 'Processor' },
  { key: 'graphics', label: 'Graphics' },
  { key: 'memory', label: 'Memory' },
  { key: 'storage', label: 'Storage' },
  { key: 'cooling', label: 'Cooling' },
];

function PartArtThumb({
  artKey,
  alt,
  fallbackIcon,
  isWarning = false,
}: {
  artKey?: PartArtKey;
  alt: string;
  fallbackIcon: ReactNode;
  isWarning?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = artKey ? EDITORIAL_ART_URLS[artKey] : undefined;

  if (!src || imgFailed) {
    return (
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
          isWarning
            ? 'border-[#F5C6C2] bg-[#FFF5F5] text-[#C93424] dark:border-[#5C2320] dark:bg-[#2A1515] dark:text-[#FF6961]'
            : 'border-[#E5E5EA] bg-[#F5F5F7] text-[#424245] dark:border-[#38383D] dark:bg-[#2C2C2E] dark:text-[#D1D1D6]'
        }`}
      >
        {fallbackIcon}
      </div>
    );
  }

  return (
    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] dark:border-[#38383D] dark:bg-[#2C2C2E]">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover dark:brightness-95"
      />
    </div>
  );
}

export function AiPcForgeSection({
  viewMode,
  config,
  onChangeConfig,
  scenario,
  onChangeScenario,
  xessEnabled,
  onToggleXess,
  onBackStep,
  onNextStep,
}: AiPcForgeSectionProps) {
  const [activeSlot, setActiveSlot] = useState<SlotCategoryKey>('processor');
  const [xrayImgError, setXrayImgError] = useState(false);
  const [showBuildManifest, setShowBuildManifest] = useState(false);
  const [showCoolingCompat, setShowCoolingCompat] = useState(false);

  const benchmark = simulatePcBenchmark(config, scenario, xessEnabled);
  const cutawayKey = resolveCutawayArtKey(config);
  const anchors = CUTAWAY_ANCHORS[cutawayKey];

  const isBargainCpu = config.processor === 'bargain_0';
  const isThrottled = benchmark.thermalState === 'throttled';
  const isWarm = benchmark.thermalState === 'warm';

  const activeScenarioMeta =
    WORKLOAD_SCENARIOS.find((s) => s.id === scenario) ?? WORKLOAD_SCENARIOS[0];

  const thermalStatusColor = isThrottled
    ? 'text-[#C93424] dark:text-[#FF6961]'
    : isWarm
      ? 'text-[#B45309] dark:text-[#FBBF24]'
      : 'text-[#0071E3] dark:text-[#2997FF]';

  const selectedCpu =
    PROCESSOR_OPTIONS.find((o) => o.id === config.processor) ?? PROCESSOR_OPTIONS[2];
  const selectedGpu =
    GRAPHICS_OPTIONS.find((o) => o.id === config.graphics) ?? GRAPHICS_OPTIONS[1];
  const selectedMem =
    MEMORY_OPTIONS.find((o) => o.id === config.memory) ?? MEMORY_OPTIONS[2];
  const selectedSsd =
    STORAGE_OPTIONS.find((o) => o.id === config.storage) ?? STORAGE_OPTIONS[1];
  const selectedCool =
    COOLING_OPTIONS.find((o) => o.id === config.cooling) ?? COOLING_OPTIONS[1];

  const activeSelectedOption =
    activeSlot === 'processor'
      ? selectedCpu
      : activeSlot === 'graphics'
        ? selectedGpu
        : activeSlot === 'memory'
          ? selectedMem
          : activeSlot === 'storage'
            ? selectedSsd
            : selectedCool;

  const cutawayImages: { key: CutawayArtKey; src: string; alt: string }[] = [
    {
      key: 'bargainTrap',
      src: EDITORIAL_ART_URLS.xrayBargainTrap,
      alt: 'Cutaway of a budget laptop showing one overheated chip and a small battery.',
    },
    {
      key: 'ultra5Ultrabook',
      src: EDITORIAL_ART_URLS.xrayCoreUltra5,
      alt: 'Cutaway of an Intel Core Ultra 5 laptop with copper heatpipe and large all-day battery.',
    },
    {
      key: 'ultra7Arc',
      src: EDITORIAL_ART_URLS.xrayCoreUltra,
      alt: 'Cutaway of an Intel Core Ultra 7 laptop with CPU, Arc graphics, and built-in AI tiles.',
    },
    {
      key: 'ultraX9Pro',
      src: EDITORIAL_ART_URLS.xrayCoreUltraX9,
      alt: 'Cutaway of an Intel Core Ultra X9 laptop with full vapor chamber and twin fans.',
    },
    {
      key: 'rtx4060Dual',
      src: EDITORIAL_ART_URLS.xrayRtx4060,
      alt: 'Cutaway of an Intel Core Ultra laptop paired with dedicated RTX 4060 graphics.',
    },
  ];

  const pinStroke = isThrottled ? '#DC2626' : '#0071E3';

  const aiVerdict =
    benchmark.tokensPerSec >= 35
      ? 'Instant Offline AI'
      : benchmark.tokensPerSec >= 15
        ? 'Smooth Built-in AI'
        : 'Relies on Cloud';

  const fpsVerdict =
    benchmark.fps >= 85
      ? 'Silky High Refresh'
      : benchmark.fps >= 45
        ? 'Smooth Everyday Play'
        : 'Drops Frames';

  const batteryVerdict =
    benchmark.batteryAfter4HrPct >= 65
      ? 'Full-Day Ready'
      : benchmark.batteryAfter4HrPct >= 35
        ? 'Needs Evening Charge'
        : 'Drains Fast';

  return (
    <section
      id="pc-builder"
      className="bg-white py-10 transition-colors duration-200 dark:bg-black sm:py-14"
    >
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 md:px-10">
        {viewMode === 'configure' ? (
          <>
            {/* Quiet Step Header + Preset Bar */}
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <p className="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
                  01 · Configure Laptop Parts
                </p>
                <h2
                  className="font-editorial mt-1.5 text-2xl font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] sm:text-3xl md:text-4xl"
                  style={{ textWrap: 'balance' }}
                >
                  Swap five parts. Watch how it behaves inside.
                </h2>
              </div>

              {/* Clean Quick Presets */}
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    onChangeConfig({
                      processor: 'bargain_0',
                      graphics: 'basic_igpu',
                      memory: 'ram_8gb',
                      storage: 'ssd_512gb',
                      cooling: 'slim_single',
                    });
                  }}
                  className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                    config.processor === 'bargain_0'
                      ? 'border-[#C93424] bg-[#FFF5F5] text-[#C93424] dark:border-[#FF6961] dark:bg-[#2A1515] dark:text-[#FF6961]'
                      : 'border-[#D2D2D7] bg-white text-[#424245] hover:border-[#86868B] dark:border-[#38383D] dark:bg-[#1D1D1F] dark:text-[#D1D1D6]'
                  }`}
                >
                  Budget Trap
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    onChangeConfig({
                      processor: 'ultra5_225h',
                      graphics: 'basic_igpu',
                      memory: 'ram_16gb',
                      storage: 'ssd_512gb',
                      cooling: 'dual_vapor',
                    });
                  }}
                  className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                    config.processor === 'ultra5_225h' && config.graphics === 'basic_igpu'
                      ? 'border-[#0071E3] bg-[#F5F9FF] text-[#0071E3] dark:border-[#2997FF] dark:bg-[#0A192F] dark:text-[#2997FF]'
                      : 'border-[#D2D2D7] bg-white text-[#424245] hover:border-[#86868B] dark:border-[#38383D] dark:bg-[#1D1D1F] dark:text-[#D1D1D6]'
                  }`}
                >
                  Student Ultrabook
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    onChangeConfig({
                      processor: 'ultra7_355',
                      graphics: 'arc_b390_xess',
                      memory: 'ram_32gb',
                      storage: 'ssd_1tb',
                      cooling: 'dual_vapor',
                    });
                  }}
                  className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                    config.processor === 'ultra7_355' && config.graphics === 'arc_b390_xess'
                      ? 'border-[#0071E3] bg-[#F5F9FF] text-[#0071E3] dark:border-[#2997FF] dark:bg-[#0A192F] dark:text-[#2997FF]'
                      : 'border-[#D2D2D7] bg-white text-[#424245] hover:border-[#86868B] dark:border-[#38383D] dark:bg-[#1D1D1F] dark:text-[#D1D1D6]'
                  }`}
                >
                  Core Ultra 7
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    onChangeConfig({
                      processor: 'ultra_x9_388h',
                      graphics: 'rtx_4060',
                      memory: 'ram_32gb',
                      storage: 'ssd_2tb',
                      cooling: 'pro_airflow',
                    });
                  }}
                  className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                    config.processor === 'ultra_x9_388h' && config.graphics === 'rtx_4060'
                      ? 'border-[#0071E3] bg-[#F5F9FF] text-[#0071E3] dark:border-[#2997FF] dark:bg-[#0A192F] dark:text-[#2997FF]'
                      : 'border-[#D2D2D7] bg-white text-[#424245] hover:border-[#86868B] dark:border-[#38383D] dark:bg-[#1D1D1F] dark:text-[#D1D1D6]'
                  }`}
                >
                  Creator RTX
                </button>
              </div>
            </div>

            {/* 2-Column Guided Configurator */}
            <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              {/* Left: 5 Hardware Slots (1 Headline Metric + Tap-to-Reveal Details) */}
              <div className="flex flex-col justify-between rounded-3xl border border-[#E5E5EA] bg-[#F5F5F7] p-5 dark:border-[#2C2C2E] dark:bg-[#1D1D1F] sm:p-6 lg:col-span-5">
                <div>
                  {/* Slot Segmented Bar */}
                  <div
                    role="tablist"
                    aria-label="Hardware customization slots"
                    className="no-scrollbar flex gap-1 overflow-x-auto rounded-2xl bg-[#E8E8ED] p-1 dark:bg-[#2C2C2E] sm:grid sm:grid-cols-5 sm:overflow-visible"
                  >
                    {SLOT_TABS.map((tab) => {
                      const active = activeSlot === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            triggerHaptic(8);
                            setActiveSlot(tab.key);
                          }}
                          className={`min-h-[40px] flex-1 shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap sm:px-1 sm:truncate ${
                            active
                              ? 'bg-white text-[#1D1D1F] shadow-xs dark:bg-[#3A3A3C] dark:text-white'
                              : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Option Cards: Clean Title + Single Metric Highlight */}
                  <div className="mt-4 space-y-2.5">
                    {activeSlot === 'processor' &&
                      PROCESSOR_OPTIONS.map((opt) => {
                        const active = config.processor === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onChangeConfig({ ...config, processor: opt.id })}
                            className={`flex min-h-[60px] w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                              active
                                ? opt.isBargain
                                  ? 'border-[#C93424] bg-white ring-2 ring-[#C93424]/25 dark:border-[#FF6961] dark:bg-[#262629]'
                                  : 'border-[#0071E3] bg-white ring-2 ring-[#0071E3]/25 dark:border-[#2997FF] dark:bg-[#262629] dark:ring-[#2997FF]/30'
                                : 'border-[#E5E5EA] bg-white hover:border-[#AEAEB2] dark:border-[#2C2C2E] dark:bg-[#161617]'
                            }`}
                          >
                            <PartArtThumb
                              artKey={opt.artKey}
                              alt={opt.label}
                              fallbackIcon={<Cpu className="h-5 w-5" />}
                              isWarning={opt.isBargain}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-semibold text-[#1D1D1F] dark:text-white">
                                {opt.label}
                              </div>
                              <div
                                className={`mt-0.5 text-xs font-medium ${
                                  active
                                    ? opt.isBargain
                                      ? 'text-[#C93424] dark:text-[#FF6961]'
                                      : 'text-[#0071E3] dark:text-[#2997FF]'
                                    : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                                }`}
                              >
                                {opt.tierHint}
                              </div>
                            </div>
                          </button>
                        );
                      })}

                    {activeSlot === 'graphics' &&
                      GRAPHICS_OPTIONS.map((opt) => {
                        const active = config.graphics === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onChangeConfig({ ...config, graphics: opt.id })}
                            className={`flex min-h-[60px] w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                              active
                                ? 'border-[#0071E3] bg-white ring-2 ring-[#0071E3]/25 dark:border-[#2997FF] dark:bg-[#262629] dark:ring-[#2997FF]/30'
                                : 'border-[#E5E5EA] bg-white hover:border-[#AEAEB2] dark:border-[#2C2C2E] dark:bg-[#161617]'
                            }`}
                          >
                            <PartArtThumb
                              artKey={opt.artKey}
                              alt={opt.label}
                              fallbackIcon={<MonitorPlay className="h-5 w-5" />}
                              isWarning={opt.isBargain}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-semibold text-[#1D1D1F] dark:text-white">
                                {opt.label}
                              </div>
                              <div
                                className={`mt-0.5 text-xs font-medium ${
                                  active ? 'text-[#0071E3] dark:text-[#2997FF]' : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                                }`}
                              >
                                {opt.tierHint}
                              </div>
                            </div>
                          </button>
                        );
                      })}

                    {activeSlot === 'memory' &&
                      MEMORY_OPTIONS.map((opt) => {
                        const active = config.memory === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onChangeConfig({ ...config, memory: opt.id })}
                            className={`flex min-h-[60px] w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                              active
                                ? 'border-[#0071E3] bg-white ring-2 ring-[#0071E3]/25 dark:border-[#2997FF] dark:bg-[#262629] dark:ring-[#2997FF]/30'
                                : 'border-[#E5E5EA] bg-white hover:border-[#AEAEB2] dark:border-[#2C2C2E] dark:bg-[#161617]'
                            }`}
                          >
                            <PartArtThumb
                              artKey={opt.artKey}
                              alt={opt.label}
                              fallbackIcon={<MemoryStick className="h-5 w-5" />}
                              isWarning={opt.isBargain}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-semibold text-[#1D1D1F] dark:text-white">
                                {opt.label}
                              </div>
                              <div
                                className={`mt-0.5 text-xs font-medium ${
                                  active ? 'text-[#0071E3] dark:text-[#2997FF]' : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                                }`}
                              >
                                {opt.tierHint}
                              </div>
                            </div>
                          </button>
                        );
                      })}

                    {activeSlot === 'storage' &&
                      STORAGE_OPTIONS.map((opt) => {
                        const active = config.storage === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onChangeConfig({ ...config, storage: opt.id })}
                            className={`flex min-h-[60px] w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                              active
                                ? 'border-[#0071E3] bg-white ring-2 ring-[#0071E3]/25 dark:border-[#2997FF] dark:bg-[#262629] dark:ring-[#2997FF]/30'
                                : 'border-[#E5E5EA] bg-white hover:border-[#AEAEB2] dark:border-[#2C2C2E] dark:bg-[#161617]'
                            }`}
                          >
                            <PartArtThumb
                              artKey={opt.artKey}
                              alt={opt.label}
                              fallbackIcon={<HardDrive className="h-5 w-5" />}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-semibold text-[#1D1D1F] dark:text-white">
                                {opt.label}
                              </div>
                              <div
                                className={`mt-0.5 text-xs font-medium ${
                                  active ? 'text-[#0071E3] dark:text-[#2997FF]' : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                                }`}
                              >
                                {opt.tierHint}
                              </div>
                            </div>
                          </button>
                        );
                      })}

                    {activeSlot === 'cooling' &&
                      COOLING_OPTIONS.map((opt) => {
                        const active = config.cooling === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onChangeConfig({ ...config, cooling: opt.id })}
                            className={`flex min-h-[60px] w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                              active
                                ? 'border-[#0071E3] bg-white ring-2 ring-[#0071E3]/25 dark:border-[#2997FF] dark:bg-[#262629] dark:ring-[#2997FF]/30'
                                : 'border-[#E5E5EA] bg-white hover:border-[#AEAEB2] dark:border-[#2C2C2E] dark:bg-[#161617]'
                            }`}
                          >
                            <PartArtThumb
                              artKey={opt.artKey}
                              alt={opt.label}
                              fallbackIcon={<Wind className="h-5 w-5" />}
                              isWarning={opt.isBargain}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-semibold text-[#1D1D1F] dark:text-white">
                                {opt.label}
                              </div>
                              <div
                                className={`mt-0.5 text-xs font-medium ${
                                  active ? 'text-[#0071E3] dark:text-[#2997FF]' : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                                }`}
                              >
                                {opt.tierHint}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </div>

                {/* Selected Part Summary + Expandable 5-Slot Spec Manifest */}
                <div className="mt-5 border-t border-[#E5E5EA] pt-4 dark:border-[#2C2C2E]">
                  <p className="text-sm leading-relaxed text-[#424245] dark:text-[#D1D1D6]">
                    <span className="font-semibold text-[#1D1D1F] dark:text-white">Selected: </span>
                    {activeSelectedOption.shortTag}
                  </p>

                  <button
                    type="button"
                    onClick={() => setShowBuildManifest((prev) => !prev)}
                    className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#0071E3] hover:underline dark:text-[#2997FF]"
                  >
                    <span>{showBuildManifest ? 'Hide full build summary' : 'View all 5 selected parts'}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${showBuildManifest ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {showBuildManifest && (
                    <div className="mt-3 divide-y divide-[#E5E5EA] rounded-2xl border border-[#E5E5EA] bg-white px-3.5 py-1 text-xs dark:divide-[#2C2C2E] dark:border-[#2C2C2E] dark:bg-[#161617]">
                      {(
                        [
                          { slot: 'processor' as SlotCategoryKey, name: 'Processor', val: selectedCpu.label },
                          { slot: 'graphics' as SlotCategoryKey, name: 'Graphics', val: selectedGpu.label },
                          { slot: 'memory' as SlotCategoryKey, name: 'Memory', val: selectedMem.label },
                          { slot: 'storage' as SlotCategoryKey, name: 'Storage', val: selectedSsd.label },
                          { slot: 'cooling' as SlotCategoryKey, name: 'Cooling', val: selectedCool.label },
                        ] as const
                      ).map((row) => (
                        <button
                          key={row.slot}
                          type="button"
                          onClick={() => setActiveSlot(row.slot)}
                          className="flex min-h-[38px] w-full items-center justify-between gap-3 py-1.5 text-left hover:text-[#0071E3] dark:hover:text-[#2997FF]"
                        >
                          <span className="text-[#6E6E73] dark:text-[#A1A1A6]">{row.name}</span>
                          <span className="truncate font-semibold text-[#1D1D1F] dark:text-white">
                            {row.val}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Clean Cutaway Visual Stage */}
              <div className="flex flex-col justify-between rounded-3xl border border-[#E5E5EA] bg-[#F5F5F7] p-5 dark:border-[#2C2C2E] dark:bg-[#1D1D1F] sm:p-6 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                  <h3 className="font-editorial text-lg font-semibold text-[#1D1D1F] dark:text-white">
                    Internal Cutaway Preview
                  </h3>
                  <span className={`inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold ${thermalStatusColor}`}>
                    {isThrottled ? <Flame className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                    <span>{benchmark.chassisTempC}°C · {benchmark.thermalLabel}</span>
                  </span>
                </div>

                {/* Cutaway Stage */}
                <div className="relative w-full overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white aspect-[4/3] dark:border-[#2C2C2E] dark:bg-[#161617]">
                  {!xrayImgError ? (
                    cutawayImages.map((imgItem) => (
                      <img
                        key={imgItem.key}
                        src={imgItem.src}
                        alt={imgItem.alt}
                        referrerPolicy="no-referrer"
                        onError={() => setXrayImgError(true)}
                        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 dark:brightness-95 ${
                          cutawayKey === imgItem.key ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    ))
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-8 text-center">
                      <Cpu className="h-12 w-12 text-[#0071E3] dark:text-[#2997FF]" />
                      <span className="font-editorial text-xl font-bold text-[#1D1D1F] dark:text-white">
                        {selectedCpu.label}
                      </span>
                    </div>
                  )}

                  {isThrottled && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_48%_52%,rgba(220,38,38,0.14),transparent_58%)]"
                    />
                  )}

                  <svg
                    aria-hidden="true"
                    viewBox="0 0 800 600"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    {isThrottled ? (
                      <path
                        d={`M${anchors.heatOrigin[0] - 18} ${anchors.heatOrigin[1]} Q${anchors.heatOrigin[0] - 2} ${anchors.heatOrigin[1] - 45} ${anchors.heatOrigin[0] - 14} ${anchors.heatOrigin[1] - 90}`}
                        fill="none"
                        stroke="#DC2626"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        className="animate-heat-ripple"
                      />
                    ) : (
                      <path
                        d={`M${anchors.airflowStart[0]} ${anchors.airflowStart[1]} Q${(anchors.airflowStart[0] + anchors.airflowEnd[0]) / 2} ${Math.min(anchors.airflowStart[1], anchors.airflowEnd[1]) - 36} ${anchors.airflowEnd[0]} ${anchors.airflowEnd[1]}`}
                        fill="none"
                        stroke="#0071E3"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        opacity="0.72"
                        className="animate-pulse-route"
                      />
                    )}

                    <circle
                      cx={anchors.topLeft[0]}
                      cy={anchors.topLeft[1]}
                      r="4"
                      fill="#FFFFFF"
                      stroke={pinStroke}
                      strokeWidth="2"
                    />
                    <circle
                      cx={anchors.topRight[0]}
                      cy={anchors.topRight[1]}
                      r="4"
                      fill="#FFFFFF"
                      stroke={pinStroke}
                      strokeWidth="2"
                    />
                  </svg>

                  {/* Calm Top Corner Labels */}
                  <div className="pointer-events-none absolute top-3 left-3 max-w-[46%] rounded-xl border border-[#E5E5EA] bg-white/92 px-2.5 py-1.5 backdrop-blur-xs dark:border-[#38383D] dark:bg-[#1D1D1F]/92">
                    <div className="text-[10px] font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                      Processor
                    </div>
                    <div className="truncate text-xs font-semibold text-[#1D1D1F] dark:text-white">
                      {isBargainCpu ? 'Budget Chip (Hot)' : selectedCpu.label.replace('Intel ', '')}
                    </div>
                  </div>

                  <div className="pointer-events-none absolute top-3 right-3 max-w-[46%] rounded-xl border border-[#E5E5EA] bg-white/92 px-2.5 py-1.5 text-right backdrop-blur-xs dark:border-[#38383D] dark:bg-[#1D1D1F]/92">
                    <div className="text-[10px] font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                      Graphics &amp; AI
                    </div>
                    <div className="truncate text-xs font-semibold text-[#1D1D1F] dark:text-white">
                      {config.graphics === 'rtx_4060'
                        ? 'RTX 4060'
                        : config.graphics === 'arc_b390_xess'
                          ? 'Intel Arc B390'
                          : 'Basic Graphics'}
                    </div>
                  </div>
                </div>

                {/* Single Quiet Footer Readout */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5EA] pt-3.5 text-sm dark:border-[#2C2C2E]">
                  <div className="flex items-center gap-2">
                    <Fan
                      className={`h-4 w-4 shrink-0 ${
                        isThrottled
                          ? 'animate-fan-shake text-[#C93424] dark:text-[#FF6961]'
                          : 'animate-fan-spin text-[#0071E3] dark:text-[#2997FF]'
                      }`}
                    />
                    <span className="font-medium text-[#1D1D1F] dark:text-white">{benchmark.fanLabel}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {benchmark.batteryAfter4HrPct <= 35 ? (
                      <BatteryWarning className="h-4 w-4 text-[#C93424] dark:text-[#FF6961]" />
                    ) : (
                      <BatteryCharging className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                    )}
                    <span className="text-[#424245] dark:text-[#D1D1D6]">
                      4-Hr Battery:{' '}
                      <strong className="font-mono-tabular font-semibold text-[#1D1D1F] dark:text-white">
                        {benchmark.batteryAfter4HrPct}%
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {onNextStep && (
              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  onClick={onNextStep}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:text-black dark:hover:bg-[#54ADFF]"
                >
                  <span>Continue to Stress Tests</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          /* STEP 2: REAL-WORLD STRESS TESTS & PLAIN-ENGLISH VERDICTS */
          <>
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <p className="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
                  02 · Real-World Stress Tests
                </p>
                <h2
                  className="font-editorial mt-1.5 text-2xl font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] sm:text-3xl md:text-4xl"
                  style={{ textWrap: 'balance' }}
                >
                  Test everyday workloads before you buy.
                </h2>
              </div>

              {/* Intel XeSS Boost Switch */}
              <div className="flex items-center gap-3 rounded-full border border-[#E5E5EA] bg-[#F5F5F7] px-4 py-1.5 dark:border-[#2C2C2E] dark:bg-[#1D1D1F] self-start lg:self-end">
                <span className="text-xs font-semibold text-[#1D1D1F] dark:text-white">
                  Intel XeSS Frame Boost
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={xessEnabled}
                  onClick={() => {
                    triggerHaptic(10);
                    onToggleXess();
                  }}
                  className={`min-h-[32px] rounded-full px-3 py-1 font-mono-tabular text-xs font-semibold transition-colors ${
                    xessEnabled
                      ? 'bg-[#0071E3] text-white dark:bg-[#2997FF] dark:text-black'
                      : 'bg-[#E5E5EA] text-[#424245] dark:bg-[#2C2C2E] dark:text-[#D1D1D6]'
                  }`}
                >
                  {xessEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: 6 Workload Switchers + Structured 1-Line Summary + Bullets */}
              <div className="flex flex-col justify-between gap-6 lg:col-span-6">
                <div
                  role="tablist"
                  aria-label="Real-world laptop stress tests"
                  className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                >
                  {WORKLOAD_SCENARIOS.map((item) => {
                    const active = item.id === scenario;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          triggerHaptic(8);
                          onChangeScenario(item.id);
                        }}
                        className={`flex min-h-[54px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-all ${
                          active
                            ? 'border-[#0071E3] bg-white font-semibold text-[#1D1D1F] ring-2 ring-[#0071E3]/25 dark:border-[#2997FF] dark:bg-[#1D1D1F] dark:text-white dark:ring-[#2997FF]/30'
                            : 'border-[#E5E5EA] bg-[#F5F5F7] text-[#424245] hover:border-[#AEAEB2] dark:border-[#2C2C2E] dark:bg-[#161617] dark:text-[#D1D1D6]'
                        }`}
                      >
                        <span className="leading-snug">{item.label}</span>
                        <Zap
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[#0071E3] dark:text-[#2997FF]' : 'text-[#86868B]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Readable 1-Line Diagnosis + 3 Scannable Bullets */}
                <div className="rounded-3xl border border-[#E5E5EA] bg-[#F5F5F7] p-5 dark:border-[#2C2C2E] dark:bg-[#1D1D1F]">
                  <div className="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
                    Hardware Takeaway · {activeScenarioMeta.shortLabel}
                  </div>
                  <p className="mt-1.5 text-sm font-semibold leading-relaxed text-[#1D1D1F] dark:text-white">
                    {benchmark.energyRouteNote}
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-[#424245] dark:text-[#D1D1D6]">
                    <li>· Cooling stays {benchmark.thermalLabel.toLowerCase()} ({benchmark.chassisTempC}°C chassis)</li>
                    <li>· AI tasks: {aiVerdict} ({benchmark.tokensPerSec} answers/sec)</li>
                    <li>· Battery after 4 hours: {benchmark.batteryAfter4HrPct}% ({batteryVerdict})</li>
                  </ul>
                </div>
              </div>

              {/* Right: Plain-English Verdicts Paired with Clean Progress Bars */}
              <div className="rounded-3xl border border-[#E5E5EA] bg-[#F5F5F7] p-6 dark:border-[#2C2C2E] dark:bg-[#1D1D1F] lg:col-span-6">
                <div className="space-y-5">
                  {/* Offline AI Speed */}
                  <div>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="inline-flex items-center gap-2 font-semibold text-[#1D1D1F] dark:text-white">
                        <Sparkles className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                        <span>Offline AI Speed</span>
                      </span>
                      <span className="font-mono-tabular text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
                        {aiVerdict} · {benchmark.tokensPerSec}/s
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E5E5EA] dark:bg-[#2C2C2E]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          benchmark.tokensPerSec < 15 ? 'bg-[#DC2626]' : 'bg-[#0071E3] dark:bg-[#2997FF]'
                        }`}
                        style={{
                          width: `${Math.min(100, Math.round((benchmark.tokensPerSec / benchmark.tokensMax) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Gaming & Motion Smoothness */}
                  <div>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="inline-flex items-center gap-2 font-semibold text-[#1D1D1F] dark:text-white">
                        <Gauge className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                        <span>Motion Smoothness</span>
                      </span>
                      <span
                        className={`font-mono-tabular text-xs font-semibold ${
                          benchmark.fps < 35
                            ? 'text-[#C93424] dark:text-[#FF6961]'
                            : 'text-[#0071E3] dark:text-[#2997FF]'
                        }`}
                      >
                        {fpsVerdict} · {benchmark.fps} FPS
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E5E5EA] dark:bg-[#2C2C2E]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          benchmark.fps < 35 ? 'bg-[#DC2626]' : 'bg-[#0071E3] dark:bg-[#2997FF]'
                        }`}
                        style={{
                          width: `${Math.min(100, Math.round((benchmark.fps / benchmark.fpsMax) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* 4-Hour Battery Left */}
                  <div>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="inline-flex items-center gap-2 font-semibold text-[#1D1D1F] dark:text-white">
                        <BatteryCharging className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                        <span>Battery Left (4 Hours)</span>
                      </span>
                      <span
                        className={`font-mono-tabular text-xs font-semibold ${
                          benchmark.batteryAfter4HrPct < 35
                            ? 'text-[#C93424] dark:text-[#FF6961]'
                            : 'text-[#0071E3] dark:text-[#2997FF]'
                        }`}
                      >
                        {batteryVerdict} · {benchmark.batteryAfter4HrPct}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E5E5EA] dark:bg-[#2C2C2E]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          benchmark.batteryAfter4HrPct < 35
                            ? 'bg-[#DC2626]'
                            : 'bg-[#0071E3] dark:bg-[#2997FF]'
                        }`}
                        style={{ width: `${benchmark.batteryAfter4HrPct}%` }}
                      />
                    </div>
                  </div>

                  {/* App & File Load Speed */}
                  <div>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="inline-flex items-center gap-2 font-semibold text-[#1D1D1F] dark:text-white">
                        <HardDrive className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                        <span>App &amp; File Load</span>
                      </span>
                      <span className="font-mono-tabular text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
                        {benchmark.storageSpeedLabel} · {benchmark.storageSpeedPct}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E5E5EA] dark:bg-[#2C2C2E]">
                      <div
                        className="h-full rounded-full bg-[#0071E3] transition-all duration-300 dark:bg-[#2997FF]"
                        style={{ width: `${benchmark.storageSpeedPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Expandable Cooling & Windows Details */}
                <div className="mt-5 border-t border-[#E5E5EA] pt-4 dark:border-[#2C2C2E]">
                  <button
                    type="button"
                    onClick={() => setShowCoolingCompat((prev) => !prev)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#0071E3] hover:underline dark:text-[#2997FF]"
                  >
                    <span>{showCoolingCompat ? 'Hide cooling & compatibility' : 'Show cooling effort & Windows support'}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${showCoolingCompat ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {showCoolingCompat && (
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-[#E5E5EA] bg-white px-3.5 py-2.5 text-xs dark:border-[#2C2C2E] dark:bg-[#161617]">
                        <span className="text-[#6E6E73] dark:text-[#A1A1A6]">Fan Effort: </span>
                        <strong className="font-mono-tabular text-[#1D1D1F] dark:text-white">
                          {benchmark.fanSpeedPct}% ({benchmark.fanLabel})
                        </strong>
                      </div>
                      <div className="flex items-center gap-1.5 rounded-2xl border border-[#E5E5EA] bg-white px-3.5 py-2.5 text-xs dark:border-[#2C2C2E] dark:bg-[#161617]">
                        <ShieldCheck className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                        <span className="font-semibold text-[#1D1D1F] dark:text-white">
                          {benchmark.x86CompatibilityPct}% Native Windows Apps
                        </span>
                      </div>
                    </div>
                  )}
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
                  <span>Back to Configure</span>
                </button>
              )}

              {onNextStep && (
                <button
                  type="button"
                  onClick={onNextStep}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:text-black dark:hover:bg-[#54ADFF]"
                >
                  <span>Continue to Store Floor Check</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
