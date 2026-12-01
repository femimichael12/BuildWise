import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Search, Store } from 'lucide-react';
import { MATERIAL_CATEGORIES } from '../data/categories';
import {
  DEFAULT_LOCATION,
  formatSelectedLocation,
} from '../data/nigeriaLocations';
import { useBuildwise } from '../context/BuildwiseContext';
import { SupplierCard } from '../components/SupplierCard';
import { LocationSelector } from '../components/LocationSelector';
import { Button } from '../components/ui/Button';
import { getLocationMatchedSuppliers } from '../utils/locationMatching';

export function SuppliersPage() {
  const { suppliers, selectedLocation, setSelectedLocation } = useBuildwise();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const { localAndServingSuppliers, sameStateOtherSuppliers } = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matchesTextAndCat = (s: (typeof suppliers)[number]) => {
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q) ||
        s.lga.toLowerCase().includes(q) ||
        s.area.toLowerCase().includes(q);
      const matchesCategory =
        categoryFilter === 'all' ||
        s.categoriesSupplied.includes(categoryFilter as never);
      return matchesQuery && matchesCategory;
    };

    const filteredPool = suppliers.filter(matchesTextAndCat);
    return getLocationMatchedSuppliers(filteredPool, selectedLocation);
  }, [suppliers, query, categoryFilter, selectedLocation]);

  const locationLabel = formatSelectedLocation(selectedLocation);

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-[#EAE5DA] pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#292D32]">
            Nigerian Suppliers Directory
          </h1>
          <p className="mt-1.5 text-sm text-[#525866]">
            Suppliers located in or delivering to{' '}
            <strong className="text-[#292D32]">{locationLabel}</strong>.
          </p>
        </div>
        <Link to="/supplier-portal">
          <Button variant="coral" size="md">
            <Store className="h-4 w-4" />
            Register as a Supplier
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-[#EAE5DA] bg-white p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C7480]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search supplier name, street, LGA, or market..."
            className="h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] pl-10 pr-3 text-sm text-[#292D32] focus:border-[#4D91E8] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="md:col-span-4">
          <LocationSelector
            value={selectedLocation}
            onChange={setSelectedLocation}
            variant="field"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter suppliers by material category"
            className="h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3 text-sm text-[#292D32] focus:border-[#4D91E8] focus:outline-none cursor-pointer"
          >
            <option value="all">All Material Categories</option>
            {MATERIAL_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Local & Serving Suppliers */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#292D32]">
            Suppliers Serving {locationLabel} ({localAndServingSuppliers.length})
          </h2>
        </div>

        {localAndServingSuppliers.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE5DA] bg-white px-6 py-12 text-center">
            <h3 className="font-display text-lg font-bold text-[#292D32]">
              No local supplier registered for {locationLabel}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#525866]">
              We do not mark suppliers in other LGAs as local when they do not
              deliver to {locationLabel}. Try selecting a nearby LGA or
              registering a supplier.
            </p>
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => {
                setQuery('');
                setCategoryFilter('all');
                setSelectedLocation(DEFAULT_LOCATION);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Reset to Lagos State
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {localAndServingSuppliers.map(({ supplier, tier }) => (
              <SupplierCard
                key={supplier.id}
                supplier={supplier}
                matchTier={tier}
              />
            ))}
          </div>
        )}
      </section>

      {/* Other Suppliers in Same State (Outside Selected LGA) */}
      {sameStateOtherSuppliers.length > 0 && (
        <section className="mt-12 border-t border-[#EAE5DA] pt-8">
          <div className="mb-4">
            <h2 className="font-display text-lg font-bold text-[#292D32]">
              Other Suppliers in {selectedLocation.state} (Outside{' '}
              {selectedLocation.lga})
            </h2>
            <p className="text-xs text-[#525866]">
              These yards are located elsewhere in {selectedLocation.state} and
              do not list standard delivery to {selectedLocation.lga}. Confirm
              haulage directly.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sameStateOtherSuppliers.map((supplier) => (
              <SupplierCard key={supplier.id} supplier={supplier} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
