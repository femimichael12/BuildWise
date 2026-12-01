import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { MATERIAL_CATEGORIES } from '../data/categories';
import {
  DEFAULT_LOCATION,
  formatSelectedLocation,
} from '../data/nigeriaLocations';
import { useBuildwise } from '../context/BuildwiseContext';
import { ProductCard } from '../components/ProductCard';
import { LocationSelector } from '../components/LocationSelector';
import { AnimatedPlaceholder } from '../components/AnimatedPlaceholder';
import { Button } from '../components/ui/Button';
import { getMaterialPriceSummary } from '../utils/formatters';

type SortOption = 'popular' | 'price-asc' | 'price-desc';

export function MaterialsPage() {
  const {
    materials,
    suppliers,
    verificationRecords,
    selectedLocation,
    setSelectedLocation,
  } = useBuildwise();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') ?? 'all'
  );
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [onlyLocalAvailable, setOnlyLocalAvailable] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q');
    const cat = searchParams.get('category');
    if (q !== null) setQuery(q);
    if (cat !== null) setSelectedCategory(cat);
  }, [searchParams]);

  const brands = useMemo(
    () => Array.from(new Set(materials.map((m) => m.brand))).sort(),
    [materials]
  );

  const filteredMaterials = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matched = materials
      .map((mat) => ({
        mat,
        summary: getMaterialPriceSummary(
          mat,
          selectedLocation,
          suppliers,
          verificationRecords
        ),
      }))
      .filter(({ mat, summary }) => {
        const matchesQuery =
          !q ||
          mat.name.toLowerCase().includes(q) ||
          mat.brand.toLowerCase().includes(q) ||
          mat.specification.toLowerCase().includes(q) ||
          mat.categoryName.toLowerCase().includes(q);

        const matchesCategory =
          selectedCategory === 'all' || mat.categorySlug === selectedCategory;

        const matchesBrand =
          selectedBrand === 'all' || mat.brand === selectedBrand;

        const matchesLocal = !onlyLocalAvailable || summary.hasLocalPrices;

        return matchesQuery && matchesCategory && matchesBrand && matchesLocal;
      });

    matched.sort((a, b) => {
      // Prioritize items with local quotes for the user's selected location
      if (a.summary.hasLocalPrices !== b.summary.hasLocalPrices) {
        return a.summary.hasLocalPrices ? -1 : 1;
      }

      if (sortBy === 'price-asc') {
        const pa = a.summary.lowestPrice ?? Number.MAX_SAFE_INTEGER;
        const pb = b.summary.lowestPrice ?? Number.MAX_SAFE_INTEGER;
        return pa - pb;
      }
      if (sortBy === 'price-desc') {
        const pa = a.summary.lowestPrice ?? -1;
        const pb = b.summary.lowestPrice ?? -1;
        return pb - pa;
      }
      return b.mat.popularityScore - a.mat.popularityScore;
    });

    return matched;
  }, [
    materials,
    suppliers,
    verificationRecords,
    query,
    selectedCategory,
    selectedBrand,
    selectedLocation,
    sortBy,
    onlyLocalAvailable,
  ]);

  const localAvailableCount = filteredMaterials.filter(
    (x) => x.summary.hasLocalPrices
  ).length;

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setSelectedBrand('all');
    setOnlyLocalAvailable(false);
    setSelectedLocation(DEFAULT_LOCATION);
    setSortBy('popular');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[#EAE5DA] pb-7 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#292D32]">
            Building Materials Marketplace
          </h1>
          <p className="mt-1.5 text-sm text-[#525866]">
            Showing material listings prioritized for{' '}
            <strong className="text-[#292D32]">
              {formatSelectedLocation(selectedLocation)}
            </strong>{' '}
            ({localAvailableCount} with local/serving supplier quotes).
          </p>
        </div>
        <p className="text-xs font-medium text-[#5A626E] tabular-nums">
          Showing {filteredMaterials.length} of {materials.length} materials
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mt-6 rounded-2xl border border-[#EAE5DA] bg-white p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-12">
          {/* Search */}
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 z-[2] h-4 w-4 -translate-y-1/2 text-[#6C7480]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              aria-label="Search materials"
              className="h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] pl-10 pr-3 text-sm text-[#292D32] focus:border-[#4D91E8] focus:bg-white focus:outline-none"
            />
            <AnimatedPlaceholder
              visible={query.length === 0}
              paused={searchFocused || query.length > 0}
              className="pl-10 pr-3 text-sm"
            />
          </div>

          {/* Category */}
          <div className="lg:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
              className="h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3 text-sm text-[#292D32] focus:border-[#4D91E8] focus:outline-none cursor-pointer"
            >
              <option value="all">All Categories (10)</option>
              {MATERIAL_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Brand */}
          <div className="lg:col-span-2">
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              aria-label="Filter by brand"
              className="h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3 text-sm text-[#292D32] focus:border-[#4D91E8] focus:outline-none cursor-pointer"
            >
              <option value="all">All Brands</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="lg:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort materials"
              className="h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3 text-sm text-[#292D32] focus:border-[#4D91E8] focus:outline-none cursor-pointer"
            >
              <option value="popular">Most Popular</option>
              <option value="price-asc">Lowest Price</option>
              <option value="price-desc">Highest Price</option>
            </select>
          </div>
        </div>

        {/* Location Dropdowns + Local Availability Toggle */}
        <div className="flex flex-col gap-3 border-t border-[#F3EFE4] pt-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="w-full lg:w-auto lg:min-w-[420px]">
            <LocationSelector
              value={selectedLocation}
              onChange={setSelectedLocation}
              variant="field"
            />
          </div>

          <label className="inline-flex items-start sm:items-center gap-2 text-xs font-semibold text-[#292D32] whitespace-normal sm:whitespace-nowrap cursor-pointer">
            <input
              type="checkbox"
              checked={onlyLocalAvailable}
              onChange={(e) => setOnlyLocalAvailable(e.target.checked)}
              className="mt-0.5 sm:mt-0 h-4 w-4 shrink-0 accent-[#38A875]"
            />
            <span>
              Only show items with local quotes in{' '}
              {formatSelectedLocation(selectedLocation)}
            </span>
          </label>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 min-w-0">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#6C7480]" />
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#292D32] text-white'
                : 'bg-[#F7F4EC] text-[#525866] hover:text-[#292D32]'
            }`}
          >
            All
          </button>
          {MATERIAL_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-[#F6C945] text-[#292D32]'
                  : 'bg-[#F7F4EC] text-[#525866] hover:text-[#292D32]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid or Empty State */}
      {filteredMaterials.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#EAE5DA] bg-white px-6 py-16 text-center">
          <h2 className="font-display text-xl font-bold text-[#292D32]">
            No materials match your filters in{' '}
            {formatSelectedLocation(selectedLocation)}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#525866]">
            Uncheck &ldquo;Only show items with local quotes&rdquo; or switch to
            another Nigerian LGA/State to browse more suppliers.
          </p>
          <div className="mt-6">
            <Button variant="primary" onClick={resetFilters}>
              <RotateCcw className="h-4 w-4" />
              Reset Filters
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredMaterials.map(({ mat }) => (
            <ProductCard key={mat.id} material={mat} />
          ))}
        </div>
      )}
    </div>
  );
}
