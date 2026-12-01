import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { Material } from '../types/buildwise';
import { MaterialVisual } from './MaterialVisual';
import { FreshnessBadge } from './FreshnessBadge';
import { Button } from './ui/Button';
import { useBuildwise } from '../context/BuildwiseContext';
import { formatSelectedLocation } from '../data/nigeriaLocations';
import {
  formatDateShort,
  formatNaira,
  getMaterialPriceSummary,
} from '../utils/formatters';

export function ProductCard({ material }: { material: Material }) {
  const {
    selectedLocation,
    suppliers,
    verificationRecords,
    savedMaterialIds,
    toggleSaveMaterial,
  } = useBuildwise();
  const isSaved = savedMaterialIds.includes(material.id);

  const summary = getMaterialPriceSummary(
    material,
    selectedLocation,
    suppliers,
    verificationRecords
  );

  const locationLabel = formatSelectedLocation(selectedLocation);
  const topQuote = summary.matchingQuotes[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#F1EDE2]">
        <Link to={`/materials/${material.id}`} className="block h-full w-full">
          <MaterialVisual material={material} className="h-full w-full" />
        </Link>
        <button
          type="button"
          onClick={() => toggleSaveMaterial(material.id)}
          aria-label={
            isSaved
              ? `Remove ${material.name} from saved`
              : `Save ${material.name}`
          }
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
            isSaved
              ? 'border-[#F6C945] bg-[#F6C945] text-[#292D32]'
              : 'border-[#E5DFD2] bg-white/95 text-[#5A626E] hover:text-[#292D32]'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-xs font-medium text-[#5A626E] truncate">
            {material.brand} · {material.unit}
          </p>
          <Link to={`/materials/${material.id}`}>
            <h3 className="mt-1 font-display text-base font-bold text-[#292D32] leading-snug group-hover:text-[#4D91E8] transition-colors">
              {material.name}
            </h3>
          </Link>
          <p className="mt-1 text-xs text-[#6C7480] line-clamp-1">
            {material.specification}
          </p>
        </div>

        <div className="mt-4 pt-4 border-t border-[#F3EFE4]">
          {summary.hasLocalPrices && summary.lowestPrice !== null ? (
            <>
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="block text-[11px] font-medium text-[#6C7480]">
                    {topQuote?.priceSource ?? 'Reference listing'}
                    {summary.highestPrice &&
                    summary.highestPrice > summary.lowestPrice
                      ? ` · Range ${formatNaira(summary.lowestPrice)}–${formatNaira(
                          summary.highestPrice
                        )}`
                      : ''}
                  </span>
                  <span className="font-mono text-lg font-bold text-[#292D32] tabular-nums">
                    {formatNaira(summary.lowestPrice)}
                  </span>
                </div>
                <span className="text-xs font-medium text-[#267B54] tabular-nums shrink-0">
                  {summary.supplierCount}{' '}
                  {summary.supplierCount === 1 ? 'supplier' : 'suppliers'}
                </span>
              </div>

              <div className="mt-2 space-y-1">
                <p className="text-xs text-[#525866] truncate">
                  {topQuote
                    ? `${topQuote.state}, ${topQuote.lga}`
                    : locationLabel}{' '}
                  · Updated{' '}
                  {summary.lastUpdated
                    ? formatDateShort(summary.lastUpdated)
                    : '—'}
                </p>
                <FreshnessBadge status={summary.freshness} />
              </div>
            </>
          ) : (
            <div className="space-y-1.5 py-1">
              <p className="text-sm font-bold text-[#292D32]">
                Price unavailable
              </p>
              <p className="text-xs text-[#5A626E]">
                No local listing for {locationLabel} — request a quotation
              </p>
              <FreshnessBadge status="Price unavailable" />
            </div>
          )}

          <Link to={`/materials/${material.id}`} className="mt-4 block">
            <Button
              variant={summary.hasLocalPrices ? 'primary' : 'outline'}
              size="sm"
              className="w-full"
            >
              {summary.hasLocalPrices ? 'View Prices' : 'Check Availability'}
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
}
