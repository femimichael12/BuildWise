import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { Supplier } from '../types/buildwise';
import { MATERIAL_CATEGORIES } from '../data/categories';
import { Button } from './ui/Button';
import { useBuildwise } from '../context/BuildwiseContext';
import { MatchTier } from '../utils/locationMatching';

export function SupplierCard({
  supplier,
  matchTier,
}: {
  supplier: Supplier;
  matchTier?: MatchTier;
}) {
  const { savedSupplierIds, toggleSaveSupplier, verificationRecords } =
    useBuildwise();
  const isSaved = savedSupplierIds.includes(supplier.id);

  const hasValidVerification =
    supplier.verificationStatus === 'Verified' &&
    Boolean(supplier.verificationRecordId) &&
    verificationRecords.some((r) => r.id === supplier.verificationRecordId);

  const categoryLabels = supplier.categoriesSupplied
    .map(
      (slug) =>
        MATERIAL_CATEGORIES.find((c) => c.slug === slug)?.name.split(' & ')[0] ??
        slug
    )
    .slice(0, 3)
    .join(' · ');

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#EAE5DA] bg-white p-5 transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              style={{ backgroundColor: supplier.brandColor }}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-sm font-extrabold text-white"
            >
              {supplier.initials}
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-[#292D32] truncate">
                {supplier.name}
              </h3>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-[#5A626E]">
                <MapPin className="h-3.5 w-3.5 text-[#F47745] shrink-0" />
                <span className="truncate">
                  {supplier.area}, {supplier.lga}, {supplier.state}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleSaveSupplier(supplier.id)}
            aria-label={isSaved ? 'Remove saved supplier' : 'Save supplier'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              isSaved
                ? 'border-[#F6C945] bg-[#F6C945] text-[#292D32]'
                : 'border-[#EAE5DA] bg-[#FFFDF7] text-[#5A626E] hover:text-[#292D32]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#525866] line-clamp-2">
          {supplier.description}
        </p>

        <div className="mt-4 space-y-1.5 border-t border-[#F3EFE4] pt-3">
          <p className="text-xs text-[#5A626E] truncate">
            <span className="font-semibold text-[#292D32]">Supplies:</span>{' '}
            {categoryLabels}
          </p>
          {matchTier && matchTier !== 'none' && matchTier !== 'state-only' && (
            <p className="text-xs font-medium text-[#2F6FC2]">
              {matchTier === 'exact-area'
                ? `Located in ${supplier.area}, ${supplier.lga}`
                : matchTier === 'exact-lga'
                ? `Located in ${supplier.lga}`
                : `Delivers to your selected LGA`}
            </p>
          )}
          <p className="text-xs font-medium">
            {hasValidVerification ? (
              <span className="inline-flex items-center gap-1 text-[#267B54]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified Record (Demo)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[#B8840E]">
                <Clock className="h-3.5 w-3.5" />
                {supplier.verificationStatus === 'Pending'
                  ? 'Awaiting verification'
                  : 'Unverified demo profile'}
              </span>
            )}
          </p>
        </div>
      </div>

      <Link to={`/suppliers/${supplier.id}`} className="mt-4 block">
        <Button variant="outline" size="sm" className="w-full">
          View Supplier
        </Button>
      </Link>
    </article>
  );
}
