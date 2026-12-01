import {
  Material,
  PriceFreshnessStatus,
  SupplierQuote,
  VerificationRecord,
} from '../types/buildwise';
import { SelectedLocation } from '../data/nigeriaLocations';
import { getLocationMatchedQuotes } from './locationMatching';

const REFERENCE_NOW = new Date('2026-12-01T09:00:00Z').getTime();

export function formatNaira(amount: number): string {
  if (!Number.isFinite(amount)) return '₦0';
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatDateShort(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatDateTime(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

export function getQuoteFreshnessStatus(
  quote: SupplierQuote,
  verificationRecords: VerificationRecord[]
): PriceFreshnessStatus {
  const updatedMs = new Date(quote.lastUpdated).getTime();
  const ageDays = Number.isNaN(updatedMs)
    ? 999
    : (REFERENCE_NOW - updatedMs) / (1000 * 60 * 60 * 24);

  if (ageDays > 30) {
    return 'Outdated';
  }

  const hasValidRecord =
    quote.verificationStatus === 'Verified' &&
    Boolean(quote.verificationRecordId) &&
    verificationRecords.some((r) => r.id === quote.verificationRecordId);

  if (hasValidRecord) {
    return 'Verified recently';
  }

  if (quote.verificationStatus === 'Pending') {
    return 'Awaiting verification';
  }

  return 'Recently updated';
}

export interface LocationPriceSummary {
  hasLocalPrices: boolean;
  lowestPrice: number | null;
  highestPrice: number | null;
  typicalPrice: number | null;
  supplierCount: number;
  lastUpdated: string | null;
  freshness: PriceFreshnessStatus;
  matchingQuotes: SupplierQuote[];
  sameStateAlternativeQuotes: SupplierQuote[];
}

export function getMaterialPriceSummary(
  material: Material,
  location: SelectedLocation,
  suppliers: { id: string; servedLocations: { state: string; lgas: string[] }[] }[],
  verificationRecords: VerificationRecord[]
): LocationPriceSummary {
  const { matchingQuotes, sameStateOtherQuotes } = getLocationMatchedQuotes(
    material.quotes,
    location,
    suppliers
  );

  // Strict specification isolation: only compute stats for matchingQuotes of this material's specificationId
  const specQuotes = matchingQuotes.filter(
    (q) => q.specificationId === material.specificationId
  );

  if (specQuotes.length === 0) {
    return {
      hasLocalPrices: false,
      lowestPrice: null,
      highestPrice: null,
      typicalPrice: null,
      supplierCount: 0,
      lastUpdated: null,
      freshness: 'Price unavailable',
      matchingQuotes: [],
      sameStateAlternativeQuotes: sameStateOtherQuotes,
    };
  }

  const prices = specQuotes.map((q) => q.unitPrice);
  const lowestPrice = Math.min(...prices);
  const highestPrice = Math.max(...prices);
  const typicalPrice = Math.round(
    prices.reduce((sum, p) => sum + p, 0) / prices.length
  );

  const sortedByDate = [...specQuotes].sort((a, b) =>
    b.lastUpdated.localeCompare(a.lastUpdated)
  );
  const newestQuote = sortedByDate[0];

  const uniqueSuppliers = new Set(specQuotes.map((q) => q.supplierId)).size;

  const freshness = getQuoteFreshnessStatus(newestQuote, verificationRecords);

  return {
    hasLocalPrices: true,
    lowestPrice,
    highestPrice,
    typicalPrice,
    supplierCount: uniqueSuppliers,
    lastUpdated: newestQuote.lastUpdated,
    freshness,
    matchingQuotes: [...specQuotes].sort((a, b) => a.unitPrice - b.unitPrice),
    sameStateAlternativeQuotes: sameStateOtherQuotes,
  };
}

export function getLatestUpdatedDate(material: Material): string {
  if (material.quotes.length === 0) return '2026-11-28T10:00:00';
  const sorted = [...material.quotes].sort((a, b) =>
    b.lastUpdated.localeCompare(a.lastUpdated)
  );
  return sorted[0].lastUpdated;
}

export function getPercentageChange(previous: number, current: number): number {
  if (previous <= 0) return 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}
