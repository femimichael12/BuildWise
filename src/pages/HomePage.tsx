import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  Search,
  Store,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { MATERIAL_CATEGORIES } from '../data/categories';
import { formatSelectedLocation } from '../data/nigeriaLocations';
import { useBuildwise } from '../context/BuildwiseContext';
import { CategoryCard } from '../components/CategoryCard';
import { ProductCard } from '../components/ProductCard';
import { PriceComparisonTable } from '../components/PriceComparisonTable';
import { PriceTrendChart } from '../components/PriceTrendChart';
import { LocationSelector } from '../components/LocationSelector';
import { SupplierCard } from '../components/SupplierCard';
import { AnimatedPlaceholder } from '../components/AnimatedPlaceholder';
import { Button } from '../components/ui/Button';
import {
  formatDateShort,
  formatNaira,
  getPercentageChange,
} from '../utils/formatters';
import { getLocationMatchedSuppliers } from '../utils/locationMatching';

export function HomePage() {
  const { materials, suppliers, selectedLocation, setSelectedLocation } =
    useBuildwise();
  const navigate = useNavigate();

  const [heroQuery, setHeroQuery] = useState('');
  const [heroSearchFocused, setHeroSearchFocused] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const featuredMaterials = useMemo(
    () => materials.filter((m) => m.isFeatured).slice(0, 8),
    [materials]
  );

  const [compareMaterialId, setCompareMaterialId] = useState(
    materials[0]?.id ?? 'mat-dangote-cement'
  );
  const compareMaterial =
    materials.find((m) => m.id === compareMaterialId) ?? materials[0];

  const [trendMaterialId, setTrendMaterialId] = useState(
    materials[0]?.id ?? 'mat-dangote-cement'
  );
  const [trendRange, setTrendRange] = useState<'3M' | '6M' | '1Y'>('1Y');

  const trendMaterial =
    materials.find((m) => m.id === trendMaterialId) ?? materials[0];

  const filteredTrendPoints = useMemo(() => {
    const pts = trendMaterial?.priceHistory ?? [];
    if (trendRange === '3M') return pts.slice(-2);
    if (trendRange === '6M') return pts.slice(-4);
    return pts;
  }, [trendMaterial, trendRange]);

  const currentTrendPrice =
    filteredTrendPoints[filteredTrendPoints.length - 1]?.price ?? 0;
  const previousTrendPrice =
    filteredTrendPoints.length > 1
      ? filteredTrendPoints[filteredTrendPoints.length - 2].price
      : currentTrendPrice;
  const rangeStartPrice = filteredTrendPoints[0]?.price ?? currentTrendPrice;
  const pctChange = getPercentageChange(previousTrendPrice, currentTrendPrice);
  const rangePctChange = getPercentageChange(rangeStartPrice, currentTrendPrice);

  const featuredSuppliers = useMemo(() => {
    const { localAndServingSuppliers } = getLocationMatchedSuppliers(
      suppliers,
      selectedLocation
    );
    if (localAndServingSuppliers.length >= 4) {
      return localAndServingSuppliers.slice(0, 4).map((x) => x.supplier);
    }
    const localIds = new Set(
      localAndServingSuppliers.map((x) => x.supplier.id)
    );
    const others = suppliers.filter((s) => !localIds.has(s.id));
    return [
      ...localAndServingSuppliers.map((x) => x.supplier),
      ...others,
    ].slice(0, 4);
  }, [suppliers, selectedLocation]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroQuery.trim()) params.set('q', heroQuery.trim());
    navigate(`/materials?${params.toString()}`);
  };

  const activeLocationLabel = formatSelectedLocation(selectedLocation);

  return (
    <div className="bg-[#FFFDF7]">
      {/* 1. HERO SECTION */}
      <section className="border-b border-[#EAE5DA] bg-white">
        <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            {/* Left Copy & Search */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-xs font-semibold tracking-wide text-[#F47745]">
                Nigeria Building-Material Marketplace &amp; Price Intelligence
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#292D32] text-balance sm:text-5xl leading-[1.12]">
                Everything You Need to Build. At Prices You Can Compare.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#525866] sm:text-lg">
                Discover building materials, compare supplier prices and make
                smarter construction decisions with BUILDWISE.
              </p>

              {/* Prominent Material Search Bar + Cascading Location Selector */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-7 rounded-2xl border border-[#DFD9CC] bg-[#FFFDF7] p-2 shadow-xs"
              >
                <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 z-[2] h-4 w-4 -translate-y-1/2 text-[#6C7480]" />
                    <input
                      type="search"
                      value={heroQuery}
                      onChange={(e) => setHeroQuery(e.target.value)}
                      onFocus={() => setHeroSearchFocused(true)}
                      onBlur={() => setHeroSearchFocused(false)}
                      aria-label="Search materials in Nigeria"
                      className="h-11 w-full rounded-xl bg-white pl-10 pr-4 text-sm text-[#292D32] placeholder:text-[#7A818D] border border-transparent focus:border-[#4D91E8] focus:outline-none"
                    />
                    <AnimatedPlaceholder
                      visible={heroQuery.length === 0}
                      paused={heroSearchFocused || heroQuery.length > 0}
                      className="pl-10 pr-4 text-sm"
                    />
                  </div>

                  <div className="w-full md:w-auto">
                    <LocationSelector
                      value={selectedLocation}
                      onChange={setSelectedLocation}
                      variant="field"
                    />
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    variant="primary"
                    className="h-11 w-full md:w-auto shrink-0"
                  >
                    Search
                  </Button>
                </div>
              </form>

              {/* Hero CTAs */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link to="/materials">
                  <Button variant="secondary" size="lg">
                    Explore Materials
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/supplier-portal">
                  <Button variant="coral" size="lg">
                    Become a Supplier
                  </Button>
                </Link>
                <Link
                  to="/estimator"
                  className="px-3 py-2 text-sm font-semibold text-[#4D91E8] hover:text-[#2F6FC2] transition-colors"
                >
                  Open Cost Estimator
                </Link>
              </div>
            </div>

            {/* Right Hero Photography */}
            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-[#EAE5DA] bg-[#F6F2E7]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_buildwise_yard_1796116126496.jpg"
                    alt="Sunlit Nigerian building materials warehouse stocked with cement pallets, steel reinforcement rods, blocks, and roofing sheets"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[300px] flex-col items-center justify-center p-8 text-center">
                    <Store className="h-12 w-12 text-[#F47745]" />
                    <p className="mt-3 font-display text-lg font-bold text-[#292D32]">
                      BUILDWISE Supply Network
                    </p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#292D32]/85 via-[#292D32]/45 to-transparent p-5 text-white">
                  <p className="text-xs font-medium text-[#F6C945]">
                    All 36 States + FCT Abuja · 774 Official LGAs
                  </p>
                  <p className="mt-0.5 text-sm font-semibold">
                    Compare cement, rebar, blocks, roofing &amp; finishes for{' '}
                    {activeLocationLabel}.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Summary Strip below Hero */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#F1EDE2] pt-8 lg:grid-cols-4">
            <div className="rounded-xl bg-[#FEF6DC] p-4">
              <p className="font-display text-xl font-extrabold text-[#292D32] tabular-nums">
                10 Categories
              </p>
              <p className="mt-0.5 text-xs text-[#525866]">
                Foundation to finishing supplies
              </p>
            </div>
            <div className="rounded-xl bg-[#E7F6EE] p-4">
              <p className="font-display text-xl font-extrabold text-[#292D32] tabular-nums">
                37 States · 774 LGAs
              </p>
              <p className="mt-0.5 text-xs text-[#525866]">
                State, LGA &amp; area-level pricing
              </p>
            </div>
            <div className="rounded-xl bg-[#EBF2FC] p-4">
              <p className="font-display text-xl font-extrabold text-[#292D32] tabular-nums">
                Nov 2026 Benchmarks
              </p>
              <p className="mt-0.5 text-xs text-[#525866]">
                Realistic Nigerian reference figures
              </p>
            </div>
            <div className="rounded-xl bg-[#FDECE4] p-4">
              <p className="font-display text-xl font-extrabold text-[#292D32] tabular-nums">
                7 Project Templates
              </p>
              <p className="mt-0.5 text-xs text-[#525866]">
                Interactive material cost estimator
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR MATERIAL CATEGORIES */}
      <section className="mx-auto max-w-[1380px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#292D32] sm:text-3xl">
              Popular Material Categories
            </h2>
            <p className="mt-1.5 text-sm text-[#525866]">
              Explore Nigerian construction supplies by building stage and trade.
            </p>
          </div>
          <Link
            to="/materials"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4D91E8] hover:text-[#2F6FC2]"
          >
            View all materials
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {MATERIAL_CATEGORIES.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      {/* 3. POPULAR BUILDING MATERIALS */}
      <section className="border-y border-[#EAE5DA] bg-white py-14">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#292D32] sm:text-3xl">
                Popular Building Materials
              </h2>
              <p className="mt-1.5 text-sm text-[#525866]">
                Location-specific reference listings in Nigerian Naira (₦) for{' '}
                <span className="font-semibold text-[#292D32]">
                  {activeLocationLabel}
                </span>
              </p>
            </div>
            <Link to="/materials">
              <Button variant="outline" size="sm">
                Browse All {materials.length} Materials
              </Button>
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredMaterials.map((material) => (
              <ProductCard key={material.id} material={material} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. PRICE COMPARISON SECTION */}
      <section className="mx-auto max-w-[1380px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#292D32] sm:text-3xl">
              Compare Prices Before You Buy.
            </h2>
            <p className="mt-1.5 text-sm text-[#525866]">
              Material unit prices and delivery fees separated clearly for{' '}
              <strong className="text-[#292D32]">{activeLocationLabel}</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#EAE5DA] bg-white p-1.5">
            {featuredMaterials.slice(0, 4).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setCompareMaterialId(m.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  compareMaterialId === m.id
                    ? 'bg-[#292D32] text-white'
                    : 'text-[#525866] hover:bg-[#FFFDF7] hover:text-[#292D32]'
                }`}
              >
                {m.name.split(' ').slice(0, 3).join(' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-7">
          {compareMaterial && <PriceComparisonTable material={compareMaterial} />}
        </div>

        <p className="mt-3 text-xs text-[#6C7480]">
          Reference &amp; demonstration notice: Figures marked as Reference
          Listing (Nov 2026) or Demo Supplier Quotation are benchmark examples—not
          guaranteed live shop prices.
        </p>
      </section>

      {/* 5. PRICE INTELLIGENCE SECTION */}
      <section className="border-y border-[#EAE5DA] bg-white py-14">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#292D32] sm:text-3xl">
                  Know the Market Before You Build.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#525866]">
                  Track sample Naira price movements by exact brand and
                  specification before placing bulk orders.
                </p>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-semibold text-[#292D32]">
                  Select Material to Inspect
                </label>
                <select
                  value={trendMaterialId}
                  onChange={(e) => setTrendMaterialId(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm font-medium text-[#292D32] focus:border-[#4D91E8] focus:outline-none cursor-pointer"
                >
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.unit})
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Movement Summary */}
              <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[#EAE5DA] bg-[#FFFDF7] p-5">
                <div>
                  <span className="text-xs font-medium text-[#6C7480]">
                    Lagos Reference (Nov 2026)
                  </span>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#292D32] tabular-nums">
                    {formatNaira(currentTrendPrice)}
                  </p>
                  <span className="mt-1 block text-xs text-[#6C7480]">
                    Previous: {formatNaira(previousTrendPrice)}
                  </span>
                </div>

                <div>
                  <span className="text-xs font-medium text-[#6C7480]">
                    Period Change ({trendRange})
                  </span>
                  <div className="mt-1 flex items-center gap-1.5">
                    {rangePctChange <= 0 ? (
                      <span className="inline-flex items-center gap-1 font-mono text-xl font-bold text-[#267B54] tabular-nums">
                        <TrendingDown className="h-5 w-5" />
                        {rangePctChange}%
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-xl font-bold text-[#D95338] tabular-nums">
                        <TrendingUp className="h-5 w-5" />
                        +{rangePctChange}%
                      </span>
                    )}
                  </div>
                  <span className="mt-1 block text-xs text-[#6C7480]">
                    Month-on-month:{' '}
                    {pctChange <= 0 ? `${pctChange}%` : `+${pctChange}%`}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link to="/price-tracker">
                  <Button variant="primary" size="md">
                    Open Full Price Tracker
                  </Button>
                </Link>
                <Link to="/report-price">
                  <Button variant="outline" size="md">
                    Report a Market Price
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#EAE5DA] bg-[#FFFDF7] p-5 sm:p-6">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#292D32]">
                      {trendMaterial?.name}
                    </h3>
                    <p className="text-xs text-[#6C7480]">
                      Lagos specification benchmark series · Last point{' '}
                      {formatDateShort(
                        filteredTrendPoints[filteredTrendPoints.length - 1]
                          ?.date ?? '2026-11-28'
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 rounded-xl border border-[#EAE5DA] bg-white p-1 self-start">
                    {(['3M', '6M', '1Y'] as const).map((range) => (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setTrendRange(range)}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                          trendRange === range
                            ? 'bg-[#4D91E8] text-white'
                            : 'text-[#5A626E] hover:text-[#292D32]'
                        }`}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                </div>

                <PriceTrendChart points={filteredTrendPoints} height={250} />

                <p className="mt-3 text-[11px] text-[#6C7480]">
                  Sample benchmark data: Historical curve illustrates indicative
                  Naira movement for this specification and is not live verified
                  trading data.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FEATURED SUPPLIERS */}
      <section className="mx-auto max-w-[1380px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#292D32] sm:text-3xl">
              Featured Suppliers
            </h2>
            <p className="mt-1.5 text-sm text-[#525866]">
              Suppliers matched or serving{' '}
              <strong className="text-[#292D32]">{activeLocationLabel}</strong>{' '}
              followed by regional demonstration depots.
            </p>
          </div>
          <Link
            to="/suppliers"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4D91E8] hover:text-[#2F6FC2]"
          >
            Explore supplier directory
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredSuppliers.map((supplier) => (
            <SupplierCard key={supplier.id} supplier={supplier} />
          ))}
        </div>
      </section>

      {/* 7. COST ESTIMATOR PROMOTION & 8. BECOME A SUPPLIER */}
      <section className="mx-auto max-w-[1380px] px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Cost Estimator Promo Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#EFE3B4] bg-[#FEF6DC] p-6 sm:p-10">
            <div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F6C945] text-[#292D32]">
                <Calculator className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-[#292D32] sm:text-3xl text-balance">
                Planning a Project? Know What It Could Cost.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525866] sm:text-base">
                Estimate your material expenses before visiting suppliers or
                starting construction. Customize rooms, blocks, cement, rebar,
                and finishes in Naira.
              </p>
            </div>
            <div className="mt-7">
              <Link to="/estimator">
                <Button variant="secondary" size="lg">
                  Calculate My Costs
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Become a Supplier Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#F6D5C6] bg-[#FDECE4] p-6 sm:p-10">
            <div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F47745] text-white">
                <Store className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-[#292D32] sm:text-3xl text-balance">
                Put Your Building Materials in Front of More Buyers.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525866] sm:text-base">
                Join BUILDWISE as a distributor, depot, or hardware merchant.
                Publish unit quotations, reach contractors across Nigeria, and
                manage inquiries cleanly.
              </p>
            </div>
            <div className="mt-7">
              <Link to="/supplier-portal">
                <Button variant="coral" size="lg">
                  Become a Supplier
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
