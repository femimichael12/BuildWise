import { Link } from 'react-router-dom';
import { Truck } from 'lucide-react';
import { Material, SupplierQuote } from '../types/buildwise';
import { useBuildwise } from '../context/BuildwiseContext';
import { FreshnessBadge } from './FreshnessBadge';
import { formatSelectedLocation } from '../data/nigeriaLocations';
import {
  formatDateTime,
  formatNaira,
  getMaterialPriceSummary,
  getQuoteFreshnessStatus,
} from '../utils/formatters';
import { Button } from './ui/Button';

interface PriceComparisonTableProps {
  material: Material;
}

export function PriceComparisonTable({ material }: PriceComparisonTableProps) {
  const { suppliers, selectedLocation, verificationRecords } = useBuildwise();

  const summary = getMaterialPriceSummary(
    material,
    selectedLocation,
    suppliers,
    verificationRecords
  );

  const quotesToShow = summary.matchingQuotes;
  const lowestPrice = summary.lowestPrice ?? 0;

  const renderQuoteRowDesktop = (quote: SupplierQuote, isLowest: boolean) => {
    const supplier = suppliers.find((s) => s.id === quote.supplierId);
    const freshness = getQuoteFreshnessStatus(quote, verificationRecords);

    return (
      <tr key={quote.id} className="transition-colors hover:bg-[#FFFDF7]">
        <td className="px-5 py-4">
          {supplier ? (
            <Link
              to={`/suppliers/${supplier.id}`}
              className="font-semibold text-[#292D32] hover:text-[#4D91E8] transition-colors"
            >
              {supplier.name}
            </Link>
          ) : (
            'Demonstration Supplier'
          )}
          <span className="block text-[11px] text-[#6C7480]">
            {quote.priceSource} · {quote.inStock ? 'In stock' : 'Out of stock'}
          </span>
        </td>
        <td className="px-5 py-4 text-xs text-[#5A626E]">
          <span className="font-medium text-[#292D32]">{quote.area}</span>
          <span className="block">
            {quote.lga}, {quote.state}
          </span>
        </td>
        <td className="px-5 py-4 text-right font-mono font-bold tabular-nums">
          <span className={isLowest ? 'text-[#267B54]' : 'text-[#292D32]'}>
            {formatNaira(quote.unitPrice)}
          </span>
          <span className="block text-[11px] font-sans font-normal text-[#6C7480]">
            Material unit ({material.unit})
          </span>
        </td>
        <td className="px-5 py-4 text-xs text-[#525866]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#292D32] tabular-nums">
            <Truck className="h-3.5 w-3.5 text-[#4D91E8] shrink-0" />
            {quote.deliveryFee !== null
              ? formatNaira(quote.deliveryFee)
              : 'On request'}
          </span>
          <span className="block text-[11px] text-[#6C7480] mt-0.5">
            {quote.deliveryFeeNote}
          </span>
        </td>
        <td className="px-5 py-4 text-xs text-[#5A626E] tabular-nums">
          {formatDateTime(quote.lastUpdated)}
        </td>
        <td className="px-5 py-4">
          <FreshnessBadge status={freshness} />
        </td>
      </tr>
    );
  };

  if (quotesToShow.length === 0) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-6 text-center sm:text-left">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-base font-bold text-[#292D32]">
                Price unavailable — request a quotation for{' '}
                {formatSelectedLocation(selectedLocation)}
              </p>
              <p className="mt-1 text-xs text-[#525866]">
                No local supplier currently lists {material.name} (
                {material.specification}) with confirmed delivery to{' '}
                {formatSelectedLocation(selectedLocation)}.
              </p>
            </div>
            <Link to="/report-price">
              <Button variant="primary" size="sm">
                Submit Local Price / Request Quote
              </Button>
            </Link>
          </div>
        </div>

        {summary.sameStateAlternativeQuotes.length > 0 && (
          <div className="rounded-2xl border border-[#EAE5DA] bg-[#FFFDF7] p-5">
            <p className="text-xs font-bold text-[#292D32]">
              Other yards in {selectedLocation.state} (check delivery directly —
              outside your selected LGA)
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {summary.sameStateAlternativeQuotes.map((q) => {
                const sup = suppliers.find((s) => s.id === q.supplierId);
                return (
                  <div
                    key={q.id}
                    className="flex items-center justify-between rounded-xl border border-[#EAE5DA] bg-white p-3.5 text-xs"
                  >
                    <div>
                      <Link
                        to={sup ? `/suppliers/${sup.id}` : '/suppliers'}
                        className="font-bold text-[#292D32] hover:text-[#4D91E8]"
                      >
                        {sup?.name ?? 'Supplier'}
                      </Link>
                      <p className="text-[#5A626E]">
                        Located in {q.area}, {q.lga} (not local to{' '}
                        {selectedLocation.lga})
                      </p>
                    </div>
                    <span className="font-mono font-bold text-[#292D32] tabular-nums">
                      {formatNaira(q.unitPrice)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full space-y-3">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#EAE5DA] bg-[#FFFDF7] text-xs font-semibold text-[#5A626E]">
              <th className="px-5 py-3.5">Supplier &amp; Source</th>
              <th className="px-5 py-3.5">Supplier Location</th>
              <th className="px-5 py-3.5 text-right">
                Material Unit Price ({material.unit})
              </th>
              <th className="px-5 py-3.5">Delivery Fee (Separate)</th>
              <th className="px-5 py-3.5">Last Updated</th>
              <th className="px-5 py-3.5">Price Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3EFE4] text-sm">
            {quotesToShow.map((quote) =>
              renderQuoteRowDesktop(quote, quote.unitPrice === lowestPrice)
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {quotesToShow.map((quote) => {
          const supplier = suppliers.find((s) => s.id === quote.supplierId);
          const isLowest = quote.unitPrice === lowestPrice;
          const freshness = getQuoteFreshnessStatus(quote, verificationRecords);

          return (
            <div
              key={quote.id}
              className="rounded-2xl border border-[#EAE5DA] bg-white p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] text-[#5A626E]">
                    {quote.priceSource}
                  </p>
                  <Link
                    to={supplier ? `/suppliers/${supplier.id}` : '/suppliers'}
                    className="font-display text-sm font-bold text-[#292D32]"
                  >
                    {supplier?.name ?? 'Demonstration Supplier'}
                  </Link>
                </div>
                <div className="text-right">
                  <span
                    className={`font-mono text-base font-bold tabular-nums ${
                      isLowest ? 'text-[#267B54]' : 'text-[#292D32]'
                    }`}
                  >
                    {formatNaira(quote.unitPrice)}
                  </span>
                  <span className="block text-[11px] text-[#6C7480]">
                    per {material.unit}
                  </span>
                </div>
              </div>

              <div className="text-xs text-[#5A626E] pt-2 border-t border-[#F3EFE4] space-y-1">
                <p>
                  {quote.area}, {quote.lga}, {quote.state}
                </p>
                <p>
                  Delivery fee:{' '}
                  <strong className="font-mono text-[#292D32]">
                    {quote.deliveryFee !== null
                      ? formatNaira(quote.deliveryFee)
                      : 'On request'}
                  </strong>{' '}
                  · {quote.deliveryFeeNote}
                </p>
                <p className="tabular-nums">
                  Updated {formatDateTime(quote.lastUpdated)}
                </p>
              </div>
              <FreshnessBadge status={freshness} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
