import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FilePlus2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useBuildwise } from '../context/BuildwiseContext';
import { formatSelectedLocation } from '../data/nigeriaLocations';
import { PriceTrendChart } from '../components/PriceTrendChart';
import { LocationSelector } from '../components/LocationSelector';
import { FreshnessBadge } from '../components/FreshnessBadge';
import { Button } from '../components/ui/Button';
import {
  formatDateTime,
  formatNaira,
  getMaterialPriceSummary,
  getPercentageChange,
} from '../utils/formatters';

export function PriceTrackerPage() {
  const {
    materials,
    suppliers,
    verificationRecords,
    selectedLocation,
    setSelectedLocation,
  } = useBuildwise();
  const [selectedMaterialId, setSelectedMaterialId] = useState(
    materials[0]?.id ?? 'mat-dangote-cement'
  );
  const [range, setRange] = useState<'3M' | '6M' | '1Y'>('1Y');

  const activeMaterial =
    materials.find((m) => m.id === selectedMaterialId) ?? materials[0];

  const summary = getMaterialPriceSummary(
    activeMaterial,
    selectedLocation,
    suppliers,
    verificationRecords
  );

  const chartPoints = useMemo(() => {
    const base = activeMaterial?.priceHistory ?? [];
    return range === '3M'
      ? base.slice(-2)
      : range === '6M'
      ? base.slice(-4)
      : base;
  }, [activeMaterial, range]);

  const latestBenchPrice =
    chartPoints[chartPoints.length - 1]?.price ?? 0;
  const previousBenchPrice =
    chartPoints.length > 1
      ? chartPoints[chartPoints.length - 2].price
      : latestBenchPrice;
  const startBenchPrice = chartPoints[0]?.price ?? latestBenchPrice;
  const momChange = getPercentageChange(previousBenchPrice, latestBenchPrice);
  const periodChange = getPercentageChange(startBenchPrice, latestBenchPrice);

  const locationLabel = formatSelectedLocation(selectedLocation);

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-[#EAE5DA] pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#292D32]">
            Nigerian Building Material Price Tracker
          </h1>
          <p className="mt-1.5 text-sm text-[#525866]">
            Inspect specification-isolated Naira reference trends and local
            supplier availability for{' '}
            <strong className="text-[#292D32]">{locationLabel}</strong>.
          </p>
        </div>
        <Link to="/report-price">
          <Button variant="primary" size="md">
            <FilePlus2 className="h-4 w-4" />
            Submit Market Price
          </Button>
        </Link>
      </div>

      {/* Controls */}
      <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-[#EAE5DA] bg-white p-5 md:grid-cols-12">
        <div className="md:col-span-5">
          <label className="block text-xs font-semibold text-[#5A626E]">
            Building Material &amp; Exact Specification
          </label>
          <select
            value={selectedMaterialId}
            onChange={(e) => setSelectedMaterialId(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm font-medium text-[#292D32] focus:border-[#4D91E8] focus:outline-none cursor-pointer"
          >
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.unit})
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-[#5A626E]">
            State / LGA / Area
          </label>
          <div className="mt-1.5">
            <LocationSelector
              value={selectedLocation}
              onChange={setSelectedLocation}
              variant="field"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <span className="block text-xs font-semibold text-[#5A626E]">
            Time Horizon
          </span>
          <div className="mt-1.5 flex h-11 items-center gap-1 rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] p-1">
            {(['3M', '6M', '1Y'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`flex-1 h-full rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  range === r
                    ? 'bg-[#292D32] text-white'
                    : 'text-[#525866] hover:text-[#292D32]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <span className="text-xs font-medium text-[#6C7480]">
            Local Lowest Quote ({locationLabel})
          </span>
          {summary.hasLocalPrices && summary.lowestPrice !== null ? (
            <>
              <p className="mt-1.5 font-mono text-2xl font-extrabold text-[#292D32] tabular-nums">
                {formatNaira(summary.lowestPrice)}
              </p>
              <div className="mt-1.5">
                <FreshnessBadge status={summary.freshness} />
              </div>
            </>
          ) : (
            <>
              <p className="mt-1.5 text-base font-bold text-[#292D32]">
                Price unavailable
              </p>
              <p className="mt-1 text-xs text-[#6C7480]">
                Request quotation for {locationLabel}
              </p>
            </>
          )}
        </div>

        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <span className="text-xs font-medium text-[#6C7480]">
            Lagos Reference Benchmark (Nov 2026)
          </span>
          <p className="mt-1.5 font-mono text-2xl font-extrabold text-[#292D32] tabular-nums">
            {formatNaira(latestBenchPrice)}
          </p>
          <p className="mt-1 text-xs text-[#6C7480]">
            Previous: {formatNaira(previousBenchPrice)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <span className="text-xs font-medium text-[#6C7480]">
            Recent Benchmark Shift
          </span>
          <div className="mt-1.5 flex items-center gap-2">
            {momChange <= 0 ? (
              <span className="inline-flex items-center gap-1 font-mono text-2xl font-extrabold text-[#267B54] tabular-nums">
                <TrendingDown className="h-5 w-5" />
                {momChange}%
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-mono text-2xl font-extrabold text-[#D95338] tabular-nums">
                <TrendingUp className="h-5 w-5" />
                +{momChange}%
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#6C7480]">
            {momChange <= 0 ? 'Price eased slightly' : 'Upward price pressure'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <span className="text-xs font-medium text-[#6C7480]">
            {range} Cumulative Shift
          </span>
          <div className="mt-1.5 flex items-center gap-2">
            {periodChange <= 0 ? (
              <span className="inline-flex items-center gap-1 font-mono text-2xl font-extrabold text-[#267B54] tabular-nums">
                <TrendingDown className="h-5 w-5" />
                {periodChange}%
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-mono text-2xl font-extrabold text-[#D95338] tabular-nums">
                <TrendingUp className="h-5 w-5" />
                +{periodChange}%
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#6C7480]">
            {summary.lastUpdated
              ? `Updated ${formatDateTime(summary.lastUpdated)}`
              : 'Lagos benchmark series'}
          </p>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="mt-6 rounded-2xl border border-[#EAE5DA] bg-white p-6 sm:p-8">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#292D32]">
              {activeMaterial?.name} — Lagos Reference Series ({activeMaterial?.specification})
            </h2>
            <p className="text-xs text-[#6C7480]">
              Prices are not assumed identical across states; local quotes for{' '}
              {locationLabel} appear in the KPI card above when available.
            </p>
          </div>
          <Link
            to={`/materials/${activeMaterial?.id}`}
            className="text-xs font-semibold text-[#4D91E8] hover:underline"
          >
            View supplier quotes for this item
          </Link>
        </div>

        <PriceTrendChart points={chartPoints} height={290} />
        <p className="mt-3 text-[11px] text-[#6C7480]">
          Sample benchmark data: Historical curve illustrates indicative Lagos
          Naira movement for this specification and is not live verified trading
          data.
        </p>
      </div>

      {/* All Materials Snapshot Table */}
      <section className="mt-10">
        <h2 className="font-display text-xl font-extrabold text-[#292D32]">
          All Tracked Materials Overview — {locationLabel}
        </h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-[#EAE5DA] bg-white">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-[#EAE5DA] bg-[#FFFDF7] text-xs font-semibold text-[#5A626E]">
                <th className="px-5 py-3.5">Material &amp; Spec</th>
                <th className="px-5 py-3.5">Unit</th>
                <th className="px-5 py-3.5 text-right">
                  Local Lowest ({locationLabel})
                </th>
                <th className="px-5 py-3.5 text-right">Lagos Ref. Shift</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFE4] text-sm">
              {materials.map((mat) => {
                const matSummary = getMaterialPriceSummary(
                  mat,
                  selectedLocation,
                  suppliers,
                  verificationRecords
                );
                const hist = mat.priceHistory;
                const latest = hist[hist.length - 1]?.price ?? 0;
                const prev =
                  hist.length > 1 ? hist[hist.length - 2].price : latest;
                const delta = getPercentageChange(prev, latest);
                return (
                  <tr key={mat.id} className="hover:bg-[#FFFDF7]">
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-[#292D32]">
                        {mat.name}
                      </span>
                      <span className="block text-[11px] text-[#6C7480]">
                        {mat.specification}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5A626E]">
                      {mat.unit}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold text-[#292D32] tabular-nums">
                      {matSummary.hasLocalPrices && matSummary.lowestPrice !== null
                        ? formatNaira(matSummary.lowestPrice)
                        : 'Unavailable'}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums">
                      {delta <= 0 ? (
                        <span className="inline-flex items-center gap-1 text-[#267B54]">
                          <TrendingDown className="h-3.5 w-3.5" />
                          {delta}%
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#D95338]">
                          <TrendingUp className="h-3.5 w-3.5" />
                          +{delta}%
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <FreshnessBadge status={matSummary.freshness} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedMaterialId(mat.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="text-xs font-semibold text-[#4D91E8] hover:underline cursor-pointer"
                      >
                        Load Chart
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
