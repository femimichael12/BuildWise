import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Plus, Store } from 'lucide-react';
import { useBuildwise } from '../context/BuildwiseContext';
import { MATERIAL_CATEGORIES } from '../data/categories';
import {
  NIGERIAN_STATES,
  getAreasForLga,
  getLgasForState,
} from '../data/nigeriaLocations';
import { Button } from '../components/ui/Button';
import { FreshnessBadge } from '../components/FreshnessBadge';
import { CategorySlug } from '../types/buildwise';
import {
  formatDateTime,
  formatNaira,
  getQuoteFreshnessStatus,
} from '../utils/formatters';

export function SupplierPortalPage() {
  const {
    suppliers,
    materials,
    verificationRecords,
    registerSupplier,
    addSupplierQuote,
  } = useBuildwise();

  const [tab, setTab] = useState<'dashboard' | 'register'>('dashboard');
  const [activeSupplierId, setActiveSupplierId] = useState(
    suppliers[0]?.id ?? 'sup-eko-depot'
  );

  const activeSupplier =
    suppliers.find((s) => s.id === activeSupplierId) ?? suppliers[0];

  // Add Quote Form
  const [quoteMaterialId, setQuoteMaterialId] = useState(materials[0]?.id ?? '');
  const [quotePrice, setQuotePrice] = useState('');
  const [quoteDeliveryFee, setQuoteDeliveryFee] = useState('');
  const [quoteArea, setQuoteArea] = useState('');
  const [quoteMinOrder, setQuoteMinOrder] = useState('20 units');
  const [quoteDelivery, setQuoteDelivery] = useState(true);
  const [quoteSaved, setQuoteSaved] = useState(false);

  // Register Supplier Form
  const [bizName, setBizName] = useState('');
  const [bizDesc, setBizDesc] = useState('');
  const [bizState, setBizState] = useState('Lagos');
  const [bizLga, setBizLga] = useState('Ikeja');
  const [bizArea, setBizArea] = useState('Alausa');
  const [bizServedLgas, setBizServedLgas] = useState<string[]>(['Ikeja']);
  const [bizAddress, setBizAddress] = useState('');
  const [bizPhone, setBizPhone] = useState('');
  const [bizEmail, setBizEmail] = useState('');
  const [bizCats, setBizCats] = useState<CategorySlug[]>(['cement-aggregates']);
  const [regSuccess, setRegSuccess] = useState(false);

  const activeSupplierAreas = useMemo(
    () =>
      activeSupplier
        ? getAreasForLga(activeSupplier.state, activeSupplier.lga)
        : [],
    [activeSupplier]
  );

  const regLgas = useMemo(() => getLgasForState(bizState), [bizState]);
  const regAreas = useMemo(
    () => (bizLga ? getAreasForLga(bizState, bizLga) : []),
    [bizState, bizLga]
  );

  const selectedMaterial = materials.find((m) => m.id === quoteMaterialId);

  const myQuotes = materials.flatMap((mat) =>
    mat.quotes
      .filter((q) => q.supplierId === activeSupplier?.id)
      .map((q) => ({ material: mat, quote: q }))
  );

  const handleBizStateChange = (nextState: string) => {
    setBizState(nextState);
    const nextLgas = getLgasForState(nextState);
    const firstLga = nextLgas[0]?.name ?? '';
    setBizLga(firstLga);
    setBizArea('');
    setBizServedLgas(firstLga ? [firstLga] : []);
  };

  const handleBizLgaChange = (nextLga: string) => {
    setBizLga(nextLga);
    setBizArea('');
    setBizServedLgas((prev) =>
      prev.includes(nextLga) ? prev : [...prev, nextLga]
    );
  };

  const handleToggleServedLga = (lgaName: string) => {
    setBizServedLgas((prev) =>
      prev.includes(lgaName)
        ? prev.filter((l) => l !== lgaName)
        : [...prev, lgaName]
    );
  };

  const handleAddQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSupplier || !selectedMaterial || !quotePrice) return;
    const parsedDeliveryFee =
      quoteDelivery && quoteDeliveryFee.trim() !== ''
        ? Number(quoteDeliveryFee)
        : null;

    addSupplierQuote({
      supplierId: activeSupplier.id,
      materialId: selectedMaterial.id,
      specificationId: selectedMaterial.specificationId,
      unitPrice: Number(quotePrice),
      deliveryFee: parsedDeliveryFee,
      deliveryFeeNote: quoteDelivery
        ? parsedDeliveryFee !== null
          ? `Flat delivery within ${activeSupplier.lga} (separate from unit price)`
          : 'Delivery fee quoted on confirmation (excl. unit price)'
        : 'Yard pickup only (no delivery fee)',
      state: activeSupplier.state,
      lga: activeSupplier.lga,
      area: quoteArea.trim() || activeSupplier.area,
      deliveryAvailable: quoteDelivery,
      deliveryNote: quoteDelivery
        ? `Dispatches within ${activeSupplier.lga}, ${activeSupplier.state}`
        : 'Yard pickup only',
      minimumOrder: quoteMinOrder.trim() || '10 units',
      inStock: true,
    });
    setQuotePrice('');
    setQuoteDeliveryFee('');
    setQuoteArea('');
    setQuoteSaved(true);
    setTimeout(() => setQuoteSaved(false), 3500);
  };

  const handleToggleCat = (slug: CategorySlug) => {
    setBizCats((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]
    );
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bizName.trim() || !bizAddress.trim() || !bizLga) return;
    const servedLgaList =
      bizServedLgas.length > 0
        ? Array.from(new Set([bizLga, ...bizServedLgas]))
        : [bizLga];

    registerSupplier({
      name: `${bizName.trim()} (Demo)`,
      description:
        bizDesc.trim() ||
        'Building materials merchant registered through BUILDWISE Supplier Portal.',
      state: bizState,
      lga: bizLga,
      area: bizArea.trim() || bizLga,
      address: bizAddress.trim(),
      phone: bizPhone.trim() || '+234 800 555 0199 (Sample)',
      email: bizEmail.trim() || 'sales@supplier-demo.ng',
      categoriesSupplied:
        bizCats.length > 0 ? bizCats : ['cement-aggregates'],
      yearsActive: 1,
      deliveryCoverage: `Dispatches across ${servedLgaList.join(', ')} (${bizState})`,
      servedLocations: [{ state: bizState, lgas: servedLgaList }],
    });
    setBizName('');
    setBizDesc('');
    setBizAddress('');
    setBizPhone('');
    setBizEmail('');
    setRegSuccess(true);
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#EAE5DA] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#F47745]">
            Supplier Workspace &amp; Onboarding
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#292D32]">
            BUILDWISE Supplier Portal
          </h1>
          <p className="mt-1 text-sm text-[#525866]">
            Manage your business profile, publish specification-specific unit
            quotations with separate delivery terms, or register a new depot.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#EAE5DA] bg-white p-1 self-start">
          <button
            type="button"
            onClick={() => setTab('dashboard')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'dashboard'
                ? 'bg-[#292D32] text-white'
                : 'text-[#525866] hover:text-[#292D32]'
            }`}
          >
            Supplier Dashboard
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'register'
                ? 'bg-[#F47745] text-white'
                : 'text-[#525866] hover:text-[#292D32]'
            }`}
          >
            Supplier Registration
          </button>
        </div>
      </div>

      {tab === 'dashboard' ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Business Profile & Add Quotation */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-[#EAE5DA] bg-white p-6">
              <label className="block text-xs font-semibold text-[#6C7480]">
                Switch Demo Supplier Profile
              </label>
              <select
                value={activeSupplierId}
                onChange={(e) => setActiveSupplierId(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3 text-sm font-semibold text-[#292D32]"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.lga}, {s.state})
                  </option>
                ))}
              </select>

              {activeSupplier && (
                <div className="mt-5 space-y-2 border-t border-[#F3EFE4] pt-4 text-xs">
                  <p className="font-display text-base font-bold text-[#292D32]">
                    {activeSupplier.name}
                  </p>
                  <p className="text-[#525866]">
                    {activeSupplier.area}, {activeSupplier.lga},{' '}
                    {activeSupplier.state}
                  </p>
                  <p className="text-[#6C7480]">{activeSupplier.address}</p>
                  <p className="font-semibold">
                    Status:{' '}
                    <span
                      className={
                        activeSupplier.verificationStatus === 'Verified'
                          ? 'text-[#267B54]'
                          : 'text-[#B8840E]'
                      }
                    >
                      {activeSupplier.verificationStatus}
                    </span>
                  </p>
                  <Link
                    to={`/suppliers/${activeSupplier.id}`}
                    className="inline-block pt-1 font-semibold text-[#4D91E8] hover:underline"
                  >
                    View Public Profile
                  </Link>
                </div>
              )}
            </div>

            {/* Publish New Quotation */}
            <form
              onSubmit={handleAddQuote}
              className="rounded-2xl border border-[#EAE5DA] bg-white p-6 space-y-4"
            >
              <div>
                <h2 className="font-display text-lg font-bold text-[#292D32]">
                  Publish Price Quotation
                </h2>
                <p className="mt-0.5 text-xs text-[#6C7480]">
                  New submissions enter as Awaiting verification until reviewed.
                </p>
              </div>

              {quoteSaved && (
                <div className="flex items-center gap-1.5 rounded-xl bg-[#E7F6EE] p-3 text-xs font-semibold text-[#267B54]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Quotation added to the marketplace comparison table!
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#292D32]">
                  Select Material &amp; Specification
                </label>
                <select
                  value={quoteMaterialId}
                  onChange={(e) => setQuoteMaterialId(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3 text-sm text-[#292D32]"
                >
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — {m.specification} ({m.unit})
                    </option>
                  ))}
                </select>
                {selectedMaterial && (
                  <p className="mt-1 text-[11px] text-[#6C7480]">
                    Spec ID: {selectedMaterial.specificationId} · Brand:{' '}
                    {selectedMaterial.brand}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#292D32]">
                    Unit Price (₦, excl. delivery) *
                  </label>
                  <input
                    type="number"
                    required
                    min={50}
                    value={quotePrice}
                    onChange={(e) => setQuotePrice(e.target.value)}
                    placeholder="e.g. 13500"
                    className="mt-1.5 h-10 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3 font-mono text-sm text-[#292D32]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#292D32]">
                    Delivery Fee (₦, optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={!quoteDelivery}
                    value={quoteDeliveryFee}
                    onChange={(e) => setQuoteDeliveryFee(e.target.value)}
                    placeholder={quoteDelivery ? 'e.g. 25000' : 'Pickup only'}
                    className="mt-1.5 h-10 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3 font-mono text-sm text-[#292D32] disabled:bg-[#F3EFE4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#292D32]">
                    Depot / Yard Area
                  </label>
                  <input
                    type="text"
                    list="supplier-area-suggestions"
                    value={quoteArea}
                    onChange={(e) => setQuoteArea(e.target.value)}
                    placeholder={activeSupplier?.area ?? 'Area'}
                    className="mt-1.5 h-10 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3 text-sm text-[#292D32]"
                  />
                  <datalist id="supplier-area-suggestions">
                    {activeSupplierAreas.map((a) => (
                      <option key={a} value={a} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#292D32]">
                    Min. Order
                  </label>
                  <input
                    type="text"
                    value={quoteMinOrder}
                    onChange={(e) => setQuoteMinOrder(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3 text-sm text-[#292D32]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#292D32] cursor-pointer">
                <input
                  type="checkbox"
                  checked={quoteDelivery}
                  onChange={(e) => setQuoteDelivery(e.target.checked)}
                  className="h-4 w-4 accent-[#38A875]"
                />
                Delivery available to buyer construction site
              </label>

              <Button type="submit" variant="primary" className="w-full">
                <Plus className="h-4 w-4" />
                Publish Quotation
              </Button>
            </form>
          </div>

          {/* Right: Active Quotations Table */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white">
              <div className="border-b border-[#EAE5DA] bg-[#FFFDF7] px-6 py-4">
                <h2 className="font-display text-base font-bold text-[#292D32]">
                  Active Product Listings &amp; Quotations ({myQuotes.length})
                </h2>
              </div>

              {myQuotes.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#525866]">
                  No quotations published under this supplier yet. Use the form
                  to add your first quotation.
                </div>
              ) : (
                <div className="divide-y divide-[#F3EFE4]">
                  {myQuotes.map(({ material, quote }) => {
                    const freshness = getQuoteFreshnessStatus(
                      quote,
                      verificationRecords
                    );
                    return (
                      <div
                        key={quote.id}
                        className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              to={`/materials/${material.id}`}
                              className="font-display text-sm font-bold text-[#292D32] hover:text-[#4D91E8]"
                            >
                              {material.name}
                            </Link>
                            <FreshnessBadge status={freshness} />
                          </div>
                          <p className="text-xs text-[#5A626E]">
                            {material.specification} · {material.unit} ·{' '}
                            {quote.area}, {quote.lga}, {quote.state} · Min:{' '}
                            {quote.minimumOrder}
                          </p>
                          <p className="text-[11px] text-[#6C7480]">
                            {quote.deliveryFee !== null
                              ? `Separate delivery: ${formatNaira(
                                  quote.deliveryFee
                                )}`
                              : quote.deliveryFeeNote}
                          </p>
                        </div>
                        <div className="sm:text-right shrink-0">
                          <span className="font-mono text-base font-bold text-[#292D32] tabular-nums">
                            {formatNaira(quote.unitPrice)}
                          </span>
                          <span className="block text-[11px] text-[#6C7480]">
                            Updated {formatDateTime(quote.lastUpdated)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Supplier Registration Form */
        <form
          onSubmit={handleRegister}
          className="mx-auto max-w-3xl rounded-2xl border border-[#EAE5DA] bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDECE4] text-[#F47745]">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#292D32]">
                Register Your Building-Material Business
              </h2>
              <p className="text-xs text-[#525866]">
                Applications enter with Pending verification status until
                reviewed by a BUILDWISE administrator.
              </p>
            </div>
          </div>

          {regSuccess && (
            <div className="rounded-xl border border-[#CBEAD9] bg-[#E7F6EE] p-4 text-xs text-[#267B54]">
              <p className="font-bold">
                Supplier registration submitted (Pending Verification)!
              </p>
              <p className="mt-1 text-[#292D32]">
                You can inspect it in the{' '}
                <Link to="/suppliers" className="underline font-semibold">
                  Suppliers Directory
                </Link>{' '}
                or approve it from the{' '}
                <Link to="/admin" className="underline font-semibold">
                  Admin Console
                </Link>
                .
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#292D32]">
                Business / Yard Name *
              </label>
              <input
                type="text"
                required
                value={bizName}
                onChange={(e) => setBizName(e.target.value)}
                placeholder="e.g. Victoria Island Cement & Steel"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                State / FCT *
              </label>
              <select
                value={bizState}
                onChange={(e) => handleBizStateChange(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32]"
              >
                {NIGERIAN_STATES.map((st) => (
                  <option key={st.code} value={st.name}>
                    {st.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                Local Government Area *
              </label>
              <select
                value={bizLga}
                onChange={(e) => handleBizLgaChange(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32]"
              >
                {regLgas.map((l) => (
                  <option key={l.name} value={l.name}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                Area / Neighbourhood *
              </label>
              <input
                type="text"
                list="reg-area-suggestions"
                value={bizArea}
                onChange={(e) => setBizArea(e.target.value)}
                placeholder="e.g. Alausa, Marina, Wuse II"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32]"
              />
              <datalist id="reg-area-suggestions">
                {regAreas.map((a) => (
                  <option key={a} value={a} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                Yard / Showroom Street Address *
              </label>
              <input
                type="text"
                required
                value={bizAddress}
                onChange={(e) => setBizAddress(e.target.value)}
                placeholder="e.g. Plot 18, Ogba Industrial Estate"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                Business Phone
              </label>
              <input
                type="tel"
                value={bizPhone}
                onChange={(e) => setBizPhone(e.target.value)}
                placeholder="+234 800 ..."
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                Business Email
              </label>
              <input
                type="email"
                value={bizEmail}
                onChange={(e) => setBizEmail(e.target.value)}
                placeholder="sales@yourdepot.ng"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32]"
              />
            </div>

            <div className="sm:col-span-2">
              <span className="block text-xs font-semibold text-[#292D32]">
                LGAs Delivered To in {bizState}
              </span>
              <div className="mt-2 grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto rounded-xl border border-[#EAE5DA] bg-[#FFFDF7] p-3 sm:grid-cols-3">
                {regLgas.map((l) => (
                  <label
                    key={l.name}
                    className="flex items-center gap-2 text-xs text-[#292D32] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={bizServedLgas.includes(l.name)}
                      onChange={() => handleToggleServedLga(l.name)}
                      className="h-3.5 w-3.5 accent-[#38A875]"
                    />
                    <span className="truncate">{l.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#292D32]">
                Business Description
              </label>
              <textarea
                rows={3}
                value={bizDesc}
                onChange={(e) => setBizDesc(e.target.value)}
                placeholder="Describe your stocked materials, delivery fleet, and minimum order policies..."
                className="mt-1.5 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] p-3.5 text-sm text-[#292D32]"
              />
            </div>

            <div className="sm:col-span-2">
              <span className="block text-xs font-semibold text-[#292D32]">
                Material Categories Supplied
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {MATERIAL_CATEGORIES.map((cat) => (
                  <label
                    key={cat.slug}
                    className="flex items-center gap-2 rounded-lg border border-[#EAE5DA] bg-[#FFFDF7] px-3 py-2 text-xs text-[#292D32] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={bizCats.includes(cat.slug)}
                      onChange={() => handleToggleCat(cat.slug)}
                      className="h-3.5 w-3.5 accent-[#F47745]"
                    />
                    <span className="truncate">{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <Button type="submit" variant="coral" size="lg">
            Submit Supplier Application
          </Button>
        </form>
      )}
    </div>
  );
}
