import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, FileUp, ShieldAlert } from 'lucide-react';
import { useBuildwise } from '../context/BuildwiseContext';
import {
  NIGERIAN_STATES,
  getAreasForLga,
  getLgasForState,
} from '../data/nigeriaLocations';
import { Button } from '../components/ui/Button';
import { formatDateShort, formatNaira } from '../utils/formatters';

export function ReportPricePage() {
  const {
    materials,
    priceReports,
    submitPriceReport,
    currentUser,
    selectedLocation,
  } = useBuildwise();
  const [searchParams] = useSearchParams();

  const [materialName, setMaterialName] = useState(
    searchParams.get('material') ?? materials[0]?.name ?? ''
  );
  const [brandAndSpec, setBrandAndSpec] = useState('');
  const [observedPrice, setObservedPrice] = useState('');
  const [unit, setUnit] = useState('50kg Bag');
  const [supplierName, setSupplierName] = useState('');
  const initialState = selectedLocation.state || 'Lagos';
  const [stateName, setStateName] = useState(initialState);
  const [lgaName, setLgaName] = useState(
    selectedLocation.lga || getLgasForState(initialState)[0]?.name || ''
  );
  const [areaName, setAreaName] = useState(selectedLocation.area || '');
  const [dateObserved, setDateObserved] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [receiptName, setReceiptName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const lgas = useMemo(() => getLgasForState(stateName), [stateName]);
  const areas = useMemo(
    () => (lgaName ? getAreasForLga(stateName, lgaName) : []),
    [stateName, lgaName]
  );

  const handleStateChange = (nextState: string) => {
    setStateName(nextState);
    const nextLgas = getLgasForState(nextState);
    setLgaName(nextLgas[0]?.name ?? '');
    setAreaName('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReceiptName(file.name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!materialName.trim() || !observedPrice || !supplierName.trim()) return;

    submitPriceReport({
      materialName: materialName.trim(),
      brandAndSpec: brandAndSpec.trim() || 'Standard market specification',
      observedPrice: Number(observedPrice),
      unit: unit.trim(),
      supplierName: supplierName.trim(),
      state: stateName,
      lga: lgaName,
      area: areaName.trim() || undefined,
      dateObserved,
      receiptName: receiptName || undefined,
      submittedBy: currentUser?.name ?? 'Community Contributor',
    });

    setSubmitted(true);
    setBrandAndSpec('');
    setObservedPrice('');
    setSupplierName('');
    setReceiptName('');
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#EAE5DA] pb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#292D32]">
          Report an Observed Material Price
        </h1>
        <p className="mt-1.5 text-sm text-[#525866]">
          Community-submitted price reports remain separate from verified
          supplier quotations until reviewed.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Submission Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 space-y-5 rounded-2xl border border-[#EAE5DA] bg-white p-6 sm:p-8"
        >
          <div className="rounded-xl border border-[#EFE3B4] bg-[#FEF6DC] p-4 text-xs leading-relaxed text-[#525866]">
            <div className="flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 text-[#B8840E] shrink-0 mt-0.5" />
              <p>
                <strong className="text-[#292D32]">
                  Pending Verification Rule:
                </strong>{' '}
                All community price submissions enter the moderation queue as{' '}
                <strong className="text-[#292D32]">Pending</strong> and are not
                treated as verified supplier quotations until approved.
              </p>
            </div>
          </div>

          {submitted && (
            <div className="rounded-xl border border-[#CBEAD9] bg-[#E7F6EE] p-4 text-xs text-[#267B54]">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                Price report submitted with Pending verification status!
              </div>
              <p className="mt-1 text-[#292D32]">
                View your submission in the{' '}
                <Link to="/dashboard" className="underline font-semibold">
                  Buyer Dashboard
                </Link>{' '}
                or moderate it in the{' '}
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
                Material Name *
              </label>
              <input
                type="text"
                required
                list="buildwise-material-options"
                value={materialName}
                onChange={(e) => setMaterialName(e.target.value)}
                placeholder="e.g. Dangote 3X Cement 50kg"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32] focus:border-[#4D91E8] focus:bg-white focus:outline-none"
              />
              <datalist id="buildwise-material-options">
                {materials.map((m) => (
                  <option key={m.id} value={m.name} />
                ))}
              </datalist>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#292D32]">
                Brand &amp; Technical Specification
              </label>
              <input
                type="text"
                value={brandAndSpec}
                onChange={(e) => setBrandAndSpec(e.target.value)}
                placeholder="e.g. Grade 42.5R, 12m full length, 9-inch hollow"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32] focus:border-[#4D91E8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                Observed Unit Price (₦, excl. delivery) *
              </label>
              <input
                type="number"
                required
                min={50}
                value={observedPrice}
                onChange={(e) => setObservedPrice(e.target.value)}
                placeholder="e.g. 13500"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 font-mono text-sm text-[#292D32] focus:border-[#4D91E8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                Unit of Measurement *
              </label>
              <input
                type="text"
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="e.g. 50kg Bag, 12m Length, Per Block"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32] focus:border-[#4D91E8] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#292D32]">
                Supplier / Market Yard Name *
              </label>
              <input
                type="text"
                required
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                placeholder="e.g. Mile 12 Building Yard"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32] focus:border-[#4D91E8] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Cascading State / LGA / Area */}
            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                State / FCT *
              </label>
              <select
                value={stateName}
                onChange={(e) => handleStateChange(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32] cursor-pointer"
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
                value={lgaName}
                onChange={(e) => {
                  setLgaName(e.target.value);
                  setAreaName('');
                }}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32] cursor-pointer"
              >
                {lgas.map((l) => (
                  <option key={l.name} value={l.name}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                Area / Neighbourhood
              </label>
              <input
                type="text"
                list="report-area-suggestions"
                value={areaName}
                onChange={(e) => setAreaName(e.target.value)}
                placeholder="e.g. Alausa, Marina, Sango-Ota"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32]"
              />
              <datalist id="report-area-suggestions">
                {areas.map((a) => (
                  <option key={a} value={a} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                Date Observed *
              </label>
              <input
                type="date"
                required
                value={dateObserved}
                onChange={(e) => setDateObserved(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#292D32]">
                Optional Receipt / Quotation Image
              </label>
              <label className="mt-1.5 flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#C9C1B0] bg-[#FFFDF7] px-3.5 text-xs text-[#525866] hover:border-[#4D91E8]">
                <FileUp className="h-4 w-4 text-[#4D91E8] shrink-0" />
                <span className="truncate">
                  {receiptName || 'Attach receipt or invoice photo'}
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
            Submit Price Report
          </Button>
        </form>

        {/* Recent Submissions Queue */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#EAE5DA] bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#292D32]">
              Recent Community Price Reports
            </h2>
            <p className="mt-1 text-xs text-[#6C7480]">
              Community submissions are tracked separately from supplier
              quotations.
            </p>

            <div className="mt-4 divide-y divide-[#F3EFE4]">
              {priceReports.slice(0, 6).map((rep) => (
                <div key={rep.id} className="py-3.5 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-[#292D32]">
                      {rep.materialName}
                    </p>
                    <span className="font-mono text-sm font-bold text-[#292D32] tabular-nums">
                      {formatNaira(rep.observedPrice)}
                    </span>
                  </div>
                  <p className="text-xs text-[#525866]">
                    {rep.supplierName} ·{' '}
                    {rep.area ? `${rep.area}, ` : ''}
                    {rep.lga}, {rep.state} · {formatDateShort(rep.dateObserved)}
                  </p>
                  <p className="text-xs font-semibold">
                    Status:{' '}
                    <span
                      className={
                        rep.status === 'Approved'
                          ? 'text-[#267B54]'
                          : rep.status === 'Rejected'
                          ? 'text-[#D95338]'
                          : 'text-[#B8840E]'
                      }
                    >
                      {rep.status}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
