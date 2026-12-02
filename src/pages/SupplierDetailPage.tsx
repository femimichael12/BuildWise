import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Truck,
} from 'lucide-react';
import { useBuildwise } from '../context/BuildwiseContext';
import { MATERIAL_CATEGORIES } from '../data/categories';
import { FreshnessBadge } from '../components/FreshnessBadge';
import { MaterialVisual } from '../components/MaterialVisual';
import { Button } from '../components/ui/Button';
import {
  formatDateTime,
  formatNaira,
  getQuoteFreshnessStatus,
} from '../utils/formatters';

export function SupplierDetailPage() {
  const { id } = useParams<{ id: string }>();
  const {
    suppliers,
    materials,
    verificationRecords,
    savedSupplierIds,
    toggleSaveSupplier,
  } = useBuildwise();

  const supplier = suppliers.find((s) => s.id === id);

  if (!supplier) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#292D32]">
          Supplier profile not found
        </h1>
        <Link to="/suppliers" className="mt-6 inline-block">
          <Button variant="primary">Back to Suppliers Directory</Button>
        </Link>
      </div>
    );
  }

  const isSaved = savedSupplierIds.includes(supplier.id);
  const verificationRecord = supplier.verificationRecordId
    ? verificationRecords.find((r) => r.id === supplier.verificationRecordId)
    : undefined;

  const supplierQuotes = materials.flatMap((mat) =>
    mat.quotes
      .filter((q) => q.supplierId === supplier.id)
      .map((q) => ({ material: mat, quote: q }))
  );

  const categoryNames = supplier.categoriesSupplied.map(
    (slug) => MATERIAL_CATEGORIES.find((c) => c.slug === slug)?.name ?? slug
  );

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to="/suppliers"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A626E] hover:text-[#292D32]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Suppliers Directory
        </Link>
      </div>

      {/* Supplier Header Card */}
      <div className="rounded-2xl border border-[#EAE5DA] bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <div
              style={{ backgroundColor: supplier.brandColor }}
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-display text-xl font-extrabold text-white"
            >
              {supplier.initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-2xl font-extrabold text-[#292D32] sm:text-3xl">
                  {supplier.name}
                </h1>
                {verificationRecord ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#267B54]">
                    <CheckCircle2 className="h-4 w-4" />
                    Verified ({verificationRecord.method})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B8840E]">
                    <Clock className="h-4 w-4" />
                    {supplier.verificationStatus === 'Pending'
                      ? 'Awaiting verification'
                      : 'Unverified demo profile'}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm text-[#525866] max-w-2xl leading-relaxed">
                {supplier.description}
              </p>
            </div>
          </div>

          <Button
            variant={isSaved ? 'primary' : 'outline'}
            onClick={() => toggleSaveSupplier(supplier.id)}
            className="self-start shrink-0"
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            {isSaved ? 'Saved Supplier' : 'Save Supplier'}
          </Button>
        </div>

        {/* Contact & Coverage Grid */}
        <div className="mt-7 grid grid-cols-1 gap-4 border-t border-[#F1EDE2] pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#6C7480]">
              State, LGA &amp; Address
            </span>
            <p className="flex items-start gap-1.5 text-xs font-medium text-[#292D32]">
              <MapPin className="h-4 w-4 text-[#F47745] shrink-0 mt-0.5" />
              <span>
                {supplier.area}, {supplier.lga}, {supplier.state} —{' '}
                {supplier.address}
              </span>
            </p>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#6C7480]">
              Contact Details (Sample)
            </span>
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#292D32]">
              <Phone className="h-3.5 w-3.5 text-[#4D91E8]" />
              {supplier.phone}
            </p>
            <p className="flex items-center gap-1.5 text-xs text-[#525866]">
              <Mail className="h-3.5 w-3.5 text-[#4D91E8]" />
              {supplier.email}
            </p>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#6C7480]">
              Served LGAs &amp; Delivery
            </span>
            <p className="flex items-start gap-1.5 text-xs font-medium text-[#292D32]">
              <Truck className="h-4 w-4 text-[#38A875] shrink-0 mt-0.5" />
              <span>{supplier.deliveryCoverage}</span>
            </p>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#6C7480]">
              Categories Supplied
            </span>
            <p className="text-xs font-medium text-[#292D32]">
              {categoryNames.join(' · ')}
            </p>
          </div>
        </div>
      </div>

      {/* Product Listings & Price Quotations */}
      <section className="mt-10">
        <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#292D32]">
              Available Material Quotations
            </h2>
            <p className="text-sm text-[#525866]">
              Product prices and delivery charges listed separately
            </p>
          </div>
          <span className="text-xs text-[#6C7480]">
            {supplierQuotes.length} active sample listings
          </span>
        </div>

        {supplierQuotes.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE5DA] bg-white p-10 text-center text-sm text-[#525866]">
            No material quotations published for this demonstration supplier yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {supplierQuotes.map(({ material, quote }) => {
              const freshness = getQuoteFreshnessStatus(
                quote,
                verificationRecords
              );
              return (
                <div
                  key={quote.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#EAE5DA] bg-white p-5"
                >
                  <div>
                    <div className="flex items-start gap-3.5">
                      <Link
                        to={`/materials/${material.id}`}
                        className="shrink-0 overflow-hidden rounded-xl border border-[#EAE5DA]"
                      >
                        <MaterialVisual
                          material={material}
                          compact
                          className="h-16 w-20"
                        />
                      </Link>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#5A626E]">
                          {material.categoryName} · {material.unit}
                        </p>
                        <Link to={`/materials/${material.id}`}>
                          <h3 className="mt-1 font-display text-base font-bold text-[#292D32] hover:text-[#4D91E8] leading-snug">
                            {material.name}
                          </h3>
                        </Link>
                      </div>
                    </div>
                    <p className="mt-3 text-xs text-[#6C7480]">
                      Min. order: {quote.minimumOrder} · Delivery fee:{' '}
                      {quote.deliveryFee !== null
                        ? formatNaira(quote.deliveryFee)
                        : 'On request'}
                    </p>
                    <div className="mt-2">
                      <FreshnessBadge status={freshness} />
                    </div>
                  </div>

                  <div className="mt-4 flex items-end justify-between border-t border-[#F3EFE4] pt-4">
                    <div>
                      <span className="block text-[11px] text-[#6C7480]">
                        {quote.priceSource}
                      </span>
                      <span className="font-mono text-xl font-bold text-[#292D32] tabular-nums">
                        {formatNaira(quote.unitPrice)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[11px] text-[#6C7480] mb-1.5">
                        {formatDateTime(quote.lastUpdated)}
                      </span>
                      <Link to={`/materials/${material.id}`}>
                        <Button size="sm" variant="primary">
                          Compare Prices
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
