import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Check,
  FilePlus2,
} from 'lucide-react';
import { useBuildwise } from '../context/BuildwiseContext';
import { MaterialVisual } from '../components/MaterialVisual';
import { PriceComparisonTable } from '../components/PriceComparisonTable';
import { PriceTrendChart } from '../components/PriceTrendChart';
import { LocationSelector } from '../components/LocationSelector';
import { FreshnessBadge } from '../components/FreshnessBadge';
import { Button } from '../components/ui/Button';
import { formatSelectedLocation } from '../data/nigeriaLocations';
import {
  formatDateTime,
  formatNaira,
  getMaterialPriceSummary,
} from '../utils/formatters';

export function MaterialDetailPage() {
  const { id } = useParams<{ id: string }>();
  const {
    materials,
    suppliers,
    verificationRecords,
    savedMaterialIds,
    toggleSaveMaterial,
    addPriceAlert,
    selectedLocation,
    setSelectedLocation,
  } = useBuildwise();

  const material = materials.find((m) => m.id === id);

  const [alertTarget, setAlertTarget] = useState<string>('');
  const [alertCreated, setAlertCreated] = useState(false);

  if (!material) {
    return (
      <div className="mx-auto max-w-[1000px] px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#292D32]">
          Material not found
        </h1>
        <p className="mt-2 text-sm text-[#525866]">
          The requested product listing could not be found in our catalog.
        </p>
        <Link to="/materials" className="mt-6 inline-block">
          <Button variant="primary">Back to Materials Marketplace</Button>
        </Link>
      </div>
    );
  }

  const isSaved = savedMaterialIds.includes(material.id);
  const summary = getMaterialPriceSummary(
    material,
    selectedLocation,
    suppliers,
    verificationRecords
  );

  const handleAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const baseline = summary.lowestPrice ?? 0;
    const numericTarget =
      Number(alertTarget) || Math.round((baseline || 10000) * 0.95);
    addPriceAlert({
      materialId: material.id,
      materialName: material.name,
      state: selectedLocation.state,
      lga: selectedLocation.lga,
      targetPrice: numericTarget,
      currentPrice: baseline,
    });
    setAlertCreated(true);
    setAlertTarget('');
    setTimeout(() => setAlertCreated(false), 4000);
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0 text-xs font-medium text-[#5A626E]">
          <Link
            to="/materials"
            className="inline-flex items-center gap-1.5 hover:text-[#292D32] whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Materials
          </Link>
          <span aria-hidden="true">/</span>
          <span className="whitespace-nowrap">{material.categoryName}</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#292D32] truncate">{material.name}</span>
        </div>

        <div className="w-full sm:w-auto">
          <LocationSelector
            value={selectedLocation}
            onChange={setSelectedLocation}
            variant="field"
          />
        </div>
      </div>

      {/* Product Overview Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Visual Gallery */}
        <div className="lg:col-span-5 space-y-3">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white">
            <MaterialVisual material={material} className="h-full w-full" />
          </div>
          <div className="rounded-xl border border-[#EAE5DA] bg-white p-4">
            <p className="text-xs font-semibold text-[#292D32]">
              Packaging &amp; Inspection Notes
            </p>
            <ul className="mt-2 space-y-1 text-xs text-[#525866]">
              {material.galleryNotes.map((note, idx) => (
                <li key={idx}>· {note}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Contiguous Spec & Pricing Module */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-[#EAE5DA] bg-white p-6 sm:p-8">
            <p className="text-xs font-semibold text-[#4D91E8]">
              {material.categoryName} · {material.brand}
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-[#292D32] sm:text-3xl">
              {material.name}
            </h1>
            <p className="mt-1.5 text-sm font-medium text-[#5A626E]">
              {material.specification} · Unit: {material.unit}
            </p>

            {/* Location-Specific Price Summary */}
            <div className="mt-5 border-y border-[#F1EDE2] py-5">
              {summary.hasLocalPrices && summary.lowestPrice !== null ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <span className="block text-xs text-[#6C7480]">
                      Lowest Price ({formatSelectedLocation(selectedLocation)})
                    </span>
                    <span className="font-mono text-3xl font-extrabold text-[#292D32] tabular-nums">
                      {formatNaira(summary.lowestPrice)}
                    </span>
                    <span className="block text-xs text-[#5A626E]">
                      per {material.unit} (excl. delivery)
                    </span>
                  </div>

                  <div>
                    <span className="block text-xs text-[#6C7480]">
                      Market Range &amp; Typical
                    </span>
                    <p className="mt-1 font-mono text-base font-bold text-[#292D32] tabular-nums">
                      {summary.highestPrice &&
                      summary.highestPrice !== summary.lowestPrice
                        ? `${formatNaira(summary.lowestPrice)} – ${formatNaira(
                            summary.highestPrice
                          )}`
                        : formatNaira(summary.lowestPrice)}
                    </p>
                    <p className="text-xs text-[#5A626E]">
                      Typical:{' '}
                      <span className="font-mono font-semibold text-[#292D32]">
                        {formatNaira(summary.typicalPrice ?? summary.lowestPrice)}
                      </span>
                    </p>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#267B54]">
                      Available from {summary.supplierCount}{' '}
                      {summary.supplierCount === 1 ? 'supplier' : 'suppliers'}
                    </span>
                    <p className="mt-0.5 text-xs text-[#5A626E] tabular-nums">
                      Last updated:{' '}
                      {summary.lastUpdated
                        ? formatDateTime(summary.lastUpdated)
                        : '—'}
                    </p>
                    <div className="mt-1.5">
                      <FreshnessBadge status={summary.freshness} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <p className="font-display text-lg font-bold text-[#292D32]">
                    Price unavailable — request a quotation
                  </p>
                  <p className="text-xs text-[#525866]">
                    No supplier currently lists {material.name} for{' '}
                    {formatSelectedLocation(selectedLocation)}. Switch location
                    above or submit a local market price.
                  </p>
                  <FreshnessBadge status="Price unavailable" />
                </div>
              )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#525866]">
              {material.description}
            </p>

            {/* Technical Specs */}
            <div className="mt-6">
              <h2 className="font-display text-sm font-bold text-[#292D32]">
                Technical Specifications
              </h2>
              <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
                {material.technicalSpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex justify-between gap-3 border-b border-[#F3EFE4] pb-2 text-xs"
                  >
                    <dt className="text-[#6C7480]">{spec.label}</dt>
                    <dd className="font-semibold text-[#292D32] text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button
                variant={isSaved ? 'primary' : 'secondary'}
                onClick={() => toggleSaveMaterial(material.id)}
              >
                <Bookmark
                  className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`}
                />
                {isSaved ? 'Saved to Watchlist' : 'Save Material'}
              </Button>
              <Link
                to={`/report-price?material=${encodeURIComponent(material.name)}`}
              >
                <Button variant="outline">
                  <FilePlus2 className="h-4 w-4" />
                  Report Observed Price
                </Button>
              </Link>
              <Link to="/estimator">
                <Button variant="ghost">Add to Cost Estimate</Button>
              </Link>
            </div>
          </div>

          {/* Quick Price Alert Widget */}
          <form
            onSubmit={handleAlertSubmit}
            className="rounded-2xl border border-[#EAE5DA] bg-[#FFFDF7] p-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#292D32]">
                  <Bell className="h-3.5 w-3.5 text-[#F47745]" />
                  Set Price Alert for {formatSelectedLocation(selectedLocation)}{' '}
                  (Target in ₦)
                </label>
                <input
                  type="number"
                  min={100}
                  value={alertTarget}
                  onChange={(e) => setAlertTarget(e.target.value)}
                  placeholder={`e.g. ${Math.round(
                    (summary.lowestPrice ?? 12000) * 0.95
                  )}`}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#DFD9CC] bg-white px-3 text-sm font-mono text-[#292D32] focus:border-[#4D91E8] focus:outline-none"
                />
              </div>
              <Button type="submit" variant="primary" size="md" className="h-10">
                Create Alert
              </Button>
            </div>
            {alertCreated && (
              <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#267B54]">
                <Check className="h-3.5 w-3.5" />
                Price alert saved to your Buyer Dashboard.
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Supplier Price Comparison Section */}
      <section className="mt-12">
        <div className="mb-5">
          <h2 className="font-display text-2xl font-extrabold text-[#292D32]">
            Supplier Price Comparison for {formatSelectedLocation(selectedLocation)}
          </h2>
          <p className="mt-1 text-sm text-[#525866]">
            Product unit prices and delivery fees are listed separately for
            transparency.
          </p>
        </div>
        <PriceComparisonTable material={material} />
      </section>

      {/* Historical Price Trend Section */}
      <section className="mt-12 rounded-2xl border border-[#EAE5DA] bg-white p-6 sm:p-8">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#292D32]">
              Sample Benchmark Price History (Lagos)
            </h2>
            <p className="text-xs text-[#6C7480]">
              Specification-isolated historical reference for {material.name} (
              {material.specification})
            </p>
          </div>
          <Link
            to="/price-tracker"
            className="text-xs font-semibold text-[#4D91E8] hover:underline"
          >
            Compare in Price Tracker
          </Link>
        </div>
        <PriceTrendChart points={material.priceHistory} height={240} />
        <p className="mt-3 text-[11px] text-[#6C7480]">
          Sample benchmark data: Historical curve illustrates indicative Naira
          movement for this specification and is not live verified trading data.
        </p>
      </section>
    </div>
  );
}
