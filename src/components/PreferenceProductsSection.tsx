import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  SlidersHorizontal,
} from 'lucide-react';
import { triggerHaptic } from '../game/haptics';
import { EDITORIAL_ART_URLS } from '../game/assets';
import {
  PROCESSOR_OPTIONS,
  GRAPHICS_OPTIONS,
  MEMORY_OPTIONS,
  STORAGE_OPTIONS,
  WORKLOAD_SCENARIOS,
  type PcBuilderConfig,
  type WorkloadScenarioId,
} from '../game/pcBuilderData';
import {
  CATALOG_RETAILERS,
  formatInrPrice,
  rankCatalogByPreferences,
  type CatalogRetailerId,
  type ProductArtKey,
} from '../game/retailCatalogData';

interface PreferenceProductsSectionProps {
  builderConfig: PcBuilderConfig;
  scenario: WorkloadScenarioId;
  matchSource: 'builder' | 'quest';
  questMatchedPcId?: string;
  onApplyProductToBuilder: (next: PcBuilderConfig) => void;
  onJumpToBuilder: () => void;
  onBackStep?: () => void;
}

function ProductEditorialArt({
  artKey,
  alt,
}: {
  artKey: ProductArtKey;
  alt: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = EDITORIAL_ART_URLS[artKey];

  if (failed || !src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#F5F5F7] p-6 text-center text-xs font-medium text-[#6E6E73] dark:bg-[#161617] dark:text-[#A1A1A6]">
        {alt}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] dark:brightness-95"
    />
  );
}

export function PreferenceProductsSection({
  builderConfig,
  scenario,
  matchSource,
  questMatchedPcId,
  onApplyProductToBuilder,
  onJumpToBuilder,
  onBackStep,
}: PreferenceProductsSectionProps) {
  const [retailerFilter, setRetailerFilter] = useState<CatalogRetailerId>('all');
  const [copiedSkuId, setCopiedSkuId] = useState<string | null>(null);
  const [loadedProductId, setLoadedProductId] = useState<string | null>(null);
  const [expandedCardIds, setExpandedCardIds] = useState<Record<string, boolean>>({});
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const rankedItems = rankCatalogByPreferences(
    builderConfig,
    scenario,
    retailerFilter,
    questMatchedPcId
  );

  useEffect(() => {
    setActiveSlideIdx(0);
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [retailerFilter, builderConfig.processor, builderConfig.graphics]);

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || rankedItems.length === 0) return;
    const cardWidth = Math.max(1, el.clientWidth * 0.86);
    const idx = Math.round(el.scrollLeft / cardWidth);
    setActiveSlideIdx(Math.max(0, Math.min(rankedItems.length - 1, idx)));
  };

  const scrollToSlide = (idx: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(rankedItems.length - 1, idx));
    const child = el.children[clamped] as HTMLElement | undefined;
    if (child) {
      child.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    }
    setActiveSlideIdx(clamped);
    triggerHaptic(6);
  };

  const cpuLabel =
    PROCESSOR_OPTIONS.find((p) => p.id === builderConfig.processor)?.label ?? 'Core Ultra';
  const gpuLabel =
    GRAPHICS_OPTIONS.find((g) => g.id === builderConfig.graphics)?.label ?? 'Arc Graphics';
  const ramLabel =
    MEMORY_OPTIONS.find((m) => m.id === builderConfig.memory)?.label ?? '16GB';
  const ssdLabel =
    STORAGE_OPTIONS.find((s) => s.id === builderConfig.storage)?.label ?? '1TB';
  const scenarioLabel =
    WORKLOAD_SCENARIOS.find((s) => s.id === scenario)?.shortLabel ?? 'Daily AI';

  const handleCopySku = async (productId: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSkuId(productId);
      window.setTimeout(() => {
        setCopiedSkuId((curr) => (curr === productId ? null : curr));
      }, 2200);
    } catch {
      setCopiedSkuId(null);
    }
  };

  const handleLoadIntoBuilder = (productId: string, config: PcBuilderConfig) => {
    onApplyProductToBuilder(config);
    setLoadedProductId(productId);
    window.setTimeout(() => {
      setLoadedProductId((curr) => (curr === productId ? null : curr));
    }, 2000);
  };

  const toggleCardSpecs = (productId: string) => {
    triggerHaptic(6);
    setExpandedCardIds((prev) => ({ ...prev, [productId]: !prev[productId] }));
  };

  return (
    <section
      id="recommended-products"
      className="bg-white py-10 transition-colors duration-200 dark:bg-black sm:py-14"
    >
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 md:px-10">
        {/* Quiet Header + Store Filter */}
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
              04 · Matched Store Laptops
            </p>
            <h2
              className="font-editorial mt-1.5 text-2xl font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] sm:text-3xl md:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Laptops ranked for your exact setup.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6] sm:text-base">
              Tap any card to reveal full processor, graphics, memory, and battery specs.
            </p>
          </div>

          {/* Apple Segmented Retailer Filter */}
          <div
            role="tablist"
            aria-label="Filter laptops by retailer"
            className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl bg-[#F5F5F7] p-1 dark:bg-[#1D1D1F] md:inline-flex md:flex-wrap"
          >
            {CATALOG_RETAILERS.map((retailer) => {
              const active = retailer.id === retailerFilter;
              return (
                <button
                  key={retailer.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    triggerHaptic(8);
                    setRetailerFilter(retailer.id);
                  }}
                  className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#1D1D1F] shadow-xs dark:bg-[#3A3A3C] dark:text-white'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-white'
                  }`}
                >
                  {retailer.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quiet Active Filter Line */}
        <div className="mt-6 hidden flex-wrap items-center justify-between gap-3 border-y border-[#E5E5EA] py-3 text-xs dark:border-[#2C2C2E] sm:flex">
          <div className="flex flex-wrap items-center gap-x-2.5 text-[#424245] dark:text-[#D1D1D6]">
            <span className="font-semibold text-[#0071E3] dark:text-[#2997FF]">
              {matchSource === 'quest' ? 'Quest Match' : 'Setup Filter'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{cpuLabel.replace(' (Series 3)', '')}</span>
            <span aria-hidden="true">·</span>
            <span>{gpuLabel.replace(' Laptop GPU', '').replace(' (with XeSS)', '')}</span>
            <span aria-hidden="true">·</span>
            <span>{ramLabel.replace(' Dual-Channel Memory', '').replace(' High-Speed Memory', '')}</span>
            <span aria-hidden="true">·</span>
            <span>{ssdLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#1D1D1F] dark:text-white">{scenarioLabel}</span>
          </div>

          <button
            type="button"
            onClick={onJumpToBuilder}
            className="inline-flex items-center gap-1.5 font-semibold text-[#0071E3] hover:underline dark:text-[#2997FF] whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Change Setup</span>
          </button>
        </div>

        {/* Mobile Carousel Controls */}
        <div className="mt-5 flex items-center justify-between text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] md:hidden">
          <span>Swipe models ({activeSlideIdx + 1} / {rankedItems.length})</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollToSlide(activeSlideIdx - 1)}
              disabled={activeSlideIdx <= 0}
              aria-label="Previous laptop"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D2D2D7] bg-white text-[#1D1D1F] disabled:opacity-35 dark:border-[#38383D] dark:bg-[#1D1D1F] dark:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeSlideIdx + 1)}
              disabled={activeSlideIdx >= rankedItems.length - 1}
              aria-label="Next laptop"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D2D2D7] bg-white text-[#1D1D1F] disabled:opacity-35 dark:border-[#38383D] dark:bg-[#1D1D1F] dark:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Product Cards: Clean Header, 1 Headline Metric, Reveal Specs on Tap */}
        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:mt-8 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:pb-0 lg:grid-cols-3"
        >
          {rankedItems.map(({ product, matchPct, isTopMatch, matchReasons }) => {
            const copied = copiedSkuId === product.id;
            const loaded = loadedProductId === product.id;
            const specsOpen = !!expandedCardIds[product.id];

            return (
              <article
                key={product.id}
                className="group flex w-[86vw] max-w-[360px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-[#E5E5EA] bg-[#F5F5F7] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-[#2C2C2E] dark:bg-[#1D1D1F] md:w-auto md:max-w-none md:shrink"
              >
                {/* 4:3 Studio Illustration */}
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#E5E5EA] bg-white dark:border-[#2C2C2E] dark:bg-[#161617]">
                  <ProductEditorialArt
                    artKey={product.artKey}
                    alt={`${product.brand} ${product.name}`}
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    {/* Quiet Inline Metadata */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                      <span className="font-semibold uppercase tracking-wide">
                        {product.brand} · {product.retailerName}
                      </span>
                      <span
                        className={`font-mono-tabular font-semibold ${
                          isTopMatch ? 'text-[#0071E3] dark:text-[#2997FF]' : ''
                        }`}
                      >
                        {isTopMatch ? `Best Match · ${matchPct}%` : `${matchPct}% Fit`}
                      </span>
                    </div>

                    {/* Product Name + Price */}
                    <div className="mt-2 flex items-baseline justify-between gap-3">
                      <h3 className="font-editorial text-lg font-semibold leading-snug text-[#1D1D1F] dark:text-white">
                        {product.name}
                      </h3>
                      <span className="font-mono-tabular text-base font-bold text-[#1D1D1F] dark:text-white shrink-0">
                        {formatInrPrice(product.priceInr)}
                      </span>
                    </div>

                    {/* 1 Headline Metric */}
                    <div className="mt-3 text-sm font-medium text-[#424245] dark:text-[#D1D1D6]">
                      Up to <span className="font-mono-tabular font-semibold text-[#1D1D1F] dark:text-white">{product.batteryHours}h</span> battery · <span className="font-mono-tabular">{product.weightKg} kg</span>
                    </div>

                    {/* Tap-to-Reveal Full Specs */}
                    <button
                      type="button"
                      onClick={() => toggleCardSpecs(product.id)}
                      className="mt-3 inline-flex min-h-[34px] items-center gap-1.5 text-xs font-semibold text-[#0071E3] hover:underline dark:text-[#2997FF]"
                    >
                      <span>{specsOpen ? 'Hide specs' : 'Reveal full specs'}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${specsOpen ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {specsOpen && (
                      <div className="mt-3 space-y-3 border-t border-[#E5E5EA] pt-3 text-xs dark:border-[#2C2C2E]">
                        <p className="leading-relaxed text-[#424245] dark:text-[#D1D1D6]">
                          {matchReasons.join(' · ')}
                        </p>
                        <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
                          <div>
                            <dt className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">Processor</dt>
                            <dd className="truncate font-semibold text-[#1D1D1F] dark:text-white">
                              {product.processorLabel}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">Graphics</dt>
                            <dd className="truncate font-semibold text-[#1D1D1F] dark:text-white">
                              {product.graphicsLabel}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">Memory &amp; SSD</dt>
                            <dd className="truncate font-mono-tabular font-semibold text-[#1D1D1F] dark:text-white">
                              {product.ramLabel.split(' ')[0]} · {product.storageLabel.replace(' NVMe SSD', '')}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">Availability</dt>
                            <dd className="truncate font-medium text-[#0071E3] dark:text-[#2997FF]">
                              {product.availability.split(' · ')[0]}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    )}
                  </div>

                  {/* Calm Action Row */}
                  <div className="mt-5 flex items-center gap-2 border-t border-[#E5E5EA] pt-4 dark:border-[#2C2C2E]">
                    <a
                      href={product.storeSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0071E3] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:text-black dark:hover:bg-[#54ADFF] whitespace-nowrap"
                    >
                      <span>View at {product.retailerName}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        handleLoadIntoBuilder(product.id, { ...product.builderMatch });
                      }}
                      title="Load these exact laptop parts into the PC Builder"
                      className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#D2D2D7] bg-white px-3.5 py-2 text-xs font-semibold text-[#1D1D1F] transition-colors hover:border-[#86868B] dark:border-[#38383D] dark:bg-[#161617] dark:text-white whitespace-nowrap shrink-0"
                    >
                      {loaded ? 'Loaded' : 'Test'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(8);
                        handleCopySku(
                          product.id,
                          `${product.brand} ${product.name} (${product.retailerName} SKU: ${product.storeSku}) — ${product.processorLabel}, ${product.ramLabel}, ${product.storageLabel} @ ${formatInrPrice(product.priceInr)}`
                        );
                      }}
                      aria-label={`Copy ${product.brand} ${product.name} store SKU`}
                      title={`Copy Store SKU (${product.storeSku})`}
                      className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full border border-[#D2D2D7] bg-white text-[#424245] transition-colors hover:border-[#86868B] hover:text-[#1D1D1F] dark:border-[#38383D] dark:bg-[#161617] dark:text-[#D1D1D6] shrink-0"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Mobile Dots */}
        {rankedItems.length > 1 && (
          <div className="mt-4 flex items-center justify-center gap-1.5 md:hidden">
            {rankedItems.map(({ product }, idx) => (
              <button
                key={product.id}
                type="button"
                aria-label={`View matched laptop ${idx + 1}`}
                onClick={() => scrollToSlide(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === activeSlideIdx
                    ? 'w-6 bg-[#0071E3] dark:bg-[#2997FF]'
                    : 'w-2 bg-[#D2D2D7] dark:bg-[#38383D]'
                }`}
              />
            ))}
          </div>
        )}

        {onBackStep && (
          <div className="mt-8 flex justify-start">
            <button
              type="button"
              onClick={onBackStep}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-5 py-2 text-xs font-semibold text-[#1D1D1F] transition-colors hover:border-[#86868B] dark:border-[#38383D] dark:bg-[#1D1D1F] dark:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Store Checklist</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
