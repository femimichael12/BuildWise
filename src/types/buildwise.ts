export type VerificationStatus = 'Verified' | 'Pending' | 'Unverified';

export type ModerationStatus = 'Pending' | 'Approved' | 'Rejected';

export type PriceFreshnessStatus =
  | 'Verified recently'
  | 'Recently updated'
  | 'Awaiting verification'
  | 'Outdated'
  | 'Price unavailable';

export type PriceSource =
  | 'Reference Listing (Nov 2026)'
  | 'Demo Supplier Quotation'
  | 'Supplier Portal Submission';

export type CategorySlug =
  | 'cement-aggregates'
  | 'blocks-bricks'
  | 'steel-reinforcement'
  | 'roofing-materials'
  | 'plumbing-materials'
  | 'electrical-materials'
  | 'paints-finishes'
  | 'tiles-flooring'
  | 'doors-windows'
  | 'tools-equipment';

export interface MaterialCategory {
  id: string;
  slug: CategorySlug;
  name: string;
  shortDescription: string;
  pastelBg: string;
  accentColor: string;
  iconName: string;
  materialCount: number;
}

export interface ProductSpecification {
  id: string;
  materialId: string;
  brand: string;
  gradeOrSize: string;
  unit: string;
  attributes: { label: string; value: string }[];
}

export interface VerificationRecord {
  id: string;
  targetType: 'quote' | 'supplier' | 'report';
  targetId: string;
  verifiedBy: string;
  verifiedAt: string;
  method: string;
  notes: string;
}

export interface PricePoint {
  date: string; // YYYY-MM-DD
  label: string;
  price: number;
  state: string;
  specificationId: string;
}

export interface ServedArea {
  state: string;
  lgas: string[];
}

export interface SupplierQuote {
  id: string;
  supplierId: string;
  materialId: string;
  specificationId: string;
  unitPrice: number;
  deliveryFee: number | null;
  deliveryFeeNote: string;
  state: string;
  lga: string;
  area: string;
  deliveryAvailable: boolean;
  deliveryNote: string;
  minimumOrder: string;
  lastUpdated: string; // ISO datetime string
  priceSource: PriceSource;
  verificationStatus: VerificationStatus;
  verificationRecordId?: string;
  inStock: boolean;
}

export type VisualVariant =
  | 'photo'
  | 'bua-cement'
  | 'lafarge-cement'
  | 'block-6inch'
  | 'rebar-16mm'
  | 'cable-reel'
  | 'upvc-pipe'
  | 'paint-bucket'
  | 'sharp-sand'
  | 'granite-stone'
  | 'security-door';

export interface Material {
  id: string;
  slug: string;
  name: string;
  brand: string;
  specification: string;
  specificationId: string;
  categorySlug: CategorySlug;
  categoryName: string;
  unit: string;
  description: string;
  imageUrl?: string;
  visualVariant: VisualVariant;
  galleryNotes: string[];
  technicalSpecs: { label: string; value: string }[];
  popularityScore: number;
  isFeatured: boolean;
  quotes: SupplierQuote[];
  priceHistory: PricePoint[];
}

export interface Supplier {
  id: string;
  name: string;
  initials: string;
  brandColor: string;
  description: string;
  state: string;
  lga: string;
  area: string;
  address: string;
  phone: string;
  email: string;
  categoriesSupplied: CategorySlug[];
  verificationStatus: VerificationStatus;
  verificationRecordId?: string;
  yearsActive: number;
  deliveryCoverage: string;
  servedLocations: ServedArea[];
  isDemo: boolean;
}

export interface PriceReport {
  id: string;
  materialName: string;
  brandAndSpec: string;
  observedPrice: number;
  unit: string;
  supplierName: string;
  state: string;
  lga: string;
  area?: string;
  dateObserved: string;
  receiptName?: string;
  submittedBy: string;
  status: ModerationStatus;
  submittedAt: string;
}

export interface PriceAlert {
  id: string;
  materialId: string;
  materialName: string;
  state: string;
  lga: string | null;
  targetPrice: number;
  currentPrice: number;
  createdAt: string;
}

export interface CostEstimatorLineItem {
  id: string;
  materialId: string;
  quantity: number;
  customNote?: string;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  defaultAreaSqm: number;
  unitLabel: string;
  items: { materialId: string; quantityPerUnit: number; baseQuantity: number }[];
}

export type UserRole = 'buyer' | 'supplier' | 'admin';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  state: string;
  lga: string | null;
  businessName?: string;
}
