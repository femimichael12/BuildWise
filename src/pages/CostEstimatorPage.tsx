import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Info,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { PROJECT_TEMPLATES } from '../data/estimatorTemplates';
import { formatSelectedLocation } from '../data/nigeriaLocations';
import { useBuildwise } from '../context/BuildwiseContext';
import { LocationSelector } from '../components/LocationSelector';
import { Button } from '../components/ui/Button';
import { CostEstimatorLineItem } from '../types/buildwise';
import { formatNaira, getMaterialPriceSummary } from '../utils/formatters';

function buildItemsFromTemplate(
  templateId: string,
  areaValue: number
): CostEstimatorLineItem[] {
  const tpl =
    PROJECT_TEMPLATES.find((t) => t.id === templateId) ?? PROJECT_TEMPLATES[0];
  return tpl.items.map((item, idx) => ({
    id: `est-${idx}-${item.materialId}`,
    materialId: item.materialId,
    quantity: Math.max(
      1,
      Math.round(item.baseQuantity + item.quantityPerUnit * areaValue)
    ),
  }));
}

export function CostEstimatorPage() {
  const {
    materials,
    suppliers,
    verificationRecords,
    selectedLocation,
    setSelectedLocation,
  } = useBuildwise();

  const [selectedTemplateId, setSelectedTemplateId] = useState(
    PROJECT_TEMPLATES[1].id
  );
  const activeTemplate =
    PROJECT_TEMPLATES.find((t) => t.id === selectedTemplateId) ??
    PROJECT_TEMPLATES[0];

  const [areaValue, setAreaValue] = useState<number>(
    activeTemplate.defaultAreaSqm
  );
  const [areaInput, setAreaInput] = useState<string>(
    String(activeTemplate.defaultAreaSqm)
  );
  const [lineItems, setLineItems] = useState<CostEstimatorLineItem[]>(() =>
    buildItemsFromTemplate(
      PROJECT_TEMPLATES[1].id,
      PROJECT_TEMPLATES[1].defaultAreaSqm
    )
  );
  const [addMaterialId, setAddMaterialId] = useState(materials[0]?.id ?? '');

  const handleTemplateChange = (newId: string) => {
    const tpl =
      PROJECT_TEMPLATES.find((t) => t.id === newId) ?? PROJECT_TEMPLATES[0];
    setSelectedTemplateId(newId);
    setAreaValue(tpl.defaultAreaSqm);
    setAreaInput(String(tpl.defaultAreaSqm));
    setLineItems(buildItemsFromTemplate(newId, tpl.defaultAreaSqm));
  };

  const handleAreaInputChange = (raw: string) => {
    setAreaInput(raw);
    const parsed = Number(raw);
    if (raw.trim() !== '' && Number.isFinite(parsed) && parsed > 0) {
      const clamped = Math.min(2000, Math.round(parsed));
      setAreaValue(clamped);
      setLineItems(buildItemsFromTemplate(selectedTemplateId, clamped));
    }
  };

  const handleAreaBlur = () => {
    const parsed = Number(areaInput);
    const safeArea = Math.max(10, Math.min(2000, Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 10));
    setAreaValue(safeArea);
    setAreaInput(String(safeArea));
    setLineItems(buildItemsFromTemplate(selectedTemplateId, safeArea));
  };

  const updateQuantity = (itemId: string, raw: string) => {
    const parsed = raw.trim() === '' ? 0 : Math.max(0, Math.round(Number(raw) || 0));
    setLineItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, quantity: parsed } : item
      )
    );
  };

  const clampQuantityOnBlur = (itemId: string) => {
    setLineItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, quantity: Math.max(1, item.quantity) } : item
      )
    );
  };

  const updateMaterialSelection = (itemId: string, newMatId: string) => {
    setLineItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, materialId: newMatId } : item
      )
    );
  };

  const removeItem = (itemId: string) => {
    setLineItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  const handleAddItem = () => {
    if (!addMaterialId) return;
    setLineItems((prev) => [
      ...prev,
      {
        id: `est-${Date.now()}`,
        materialId: addMaterialId,
        quantity: 10,
      },
    ]);
  };

  const computedRows = useMemo(() => {
    return lineItems.map((item) => {
      const mat = materials.find((m) => m.id === item.materialId);
      if (!mat) {
        return {
          ...item,
          material: undefined,
          unitPrice: 0,
          lineTotal: 0,
          isLocalQuote: false,
        };
      }
      const summary = getMaterialPriceSummary(
        mat,
        selectedLocation,
        suppliers,
        verificationRecords
      );
      const fallbackRef =
        mat.priceHistory[mat.priceHistory.length - 1]?.price ?? 0;
      const unitPrice = summary.lowestPrice ?? fallbackRef;
      const lineTotal = unitPrice * item.quantity;
      return {
        ...item,
        material: mat,
        unitPrice,
        lineTotal,
        isLocalQuote: summary.hasLocalPrices,
      };
    });
  }, [lineItems, materials, suppliers, verificationRecords, selectedLocation]);

  const estimatedTotal = useMemo(
    () => computedRows.reduce((sum, r) => sum + r.lineTotal, 0),
    [computedRows]
  );

  const fallbackCount = computedRows.filter((r) => !r.isLocalQuote).length;
  const locationLabel = formatSelectedLocation(selectedLocation);

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-[#EAE5DA] pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#292D32]">
            BUILDWISE Construction Cost Estimator
          </h1>
          <p className="mt-1.5 text-sm text-[#525866]">
            Plan material quantities and indicative Naira material costs
            (excluding delivery &amp; labour) for{' '}
            <strong className="text-[#292D32]">{locationLabel}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setLineItems(
                buildItemsFromTemplate(selectedTemplateId, areaValue)
              )
            }
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Quantities
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="h-3.5 w-3.5" />
            Print Summary
          </Button>
        </div>
      </div>

      {/* Project Setup Controls */}
      <div className="mt-6 grid grid-cols-1 gap-5 rounded-2xl border border-[#EAE5DA] bg-white p-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-[#5A626E]">
            1. Select Project Type
          </label>
          <select
            value={selectedTemplateId}
            onChange={(e) => handleTemplateChange(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm font-semibold text-[#292D32] focus:border-[#4D91E8] focus:outline-none cursor-pointer"
          >
            {PROJECT_TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-[#6C7480]">
            {activeTemplate.description}
          </p>
        </div>

        <div className="md:col-span-3">
          <label className="block text-xs font-semibold text-[#5A626E]">
            2. Measurement ({activeTemplate.unitLabel})
          </label>
          <div className="mt-1.5 flex items-center gap-2">
            <input
              type="number"
              min={10}
              max={2000}
              value={areaInput}
              onChange={(e) => handleAreaInputChange(e.target.value)}
              onBlur={handleAreaBlur}
              className="h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 font-mono text-sm font-bold text-[#292D32] focus:border-[#4D91E8] focus:outline-none"
            />
          </div>
          <p className="mt-1.5 text-xs text-[#6C7480]">
            Scales baseline quantities automatically.
          </p>
        </div>

        <div className="md:col-span-5">
          <label className="block text-xs font-semibold text-[#5A626E]">
            3. Building Site Location (State / LGA / Area)
          </label>
          <div className="mt-1.5">
            <LocationSelector
              value={selectedLocation}
              onChange={setSelectedLocation}
              variant="field"
            />
          </div>
          <p className="mt-1.5 text-xs text-[#6C7480]">
            {fallbackCount === 0
              ? `Using local reference quotes for ${locationLabel}.`
              : `${fallbackCount} item(s) use Lagos Nov 2026 reference where local quotes are unavailable.`}
          </p>
        </div>
      </div>

      {/* Main Estimator Workspace */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Bill of Materials Table */}
        <div className="lg:col-span-8 space-y-4">
          <div className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE5DA] bg-[#FFFDF7] px-5 py-4">
              <h2 className="font-display text-base font-bold text-[#292D32]">
                Selected Materials &amp; Quantities ({computedRows.length})
              </h2>
              <span className="text-xs text-[#6C7480]">
                Material prices only (delivery &amp; labour excluded)
              </span>
            </div>

            {computedRows.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#525866]">
                No materials in this estimate yet. Add a material below to start
                calculating.
              </div>
            ) : (
              <div className="divide-y divide-[#F3EFE4]">
                {computedRows.map((row) => (
                  <div
                    key={row.id}
                    className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="sm:col-span-5">
                      <select
                        value={row.materialId}
                        onChange={(e) =>
                          updateMaterialSelection(row.id, e.target.value)
                        }
                        aria-label="Select material"
                        className="h-10 w-full rounded-lg border border-[#EAE5DA] bg-[#FFFDF7] px-2.5 text-xs font-semibold text-[#292D32] focus:border-[#4D91E8] focus:outline-none"
                      >
                        {materials.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.unit})
                          </option>
                        ))}
                      </select>
                      {row.material && (
                        <p className="mt-1 text-[11px] text-[#6C7480]">
                          {row.isLocalQuote
                            ? `${locationLabel} quote:`
                            : 'Lagos Nov 2026 ref (no local quote):'}{' '}
                          <span className="font-mono font-semibold text-[#292D32]">
                            {formatNaira(row.unitPrice)}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 sm:col-span-3">
                      <input
                        type="number"
                        min={1}
                        value={row.quantity === 0 ? '' : row.quantity}
                        onChange={(e) =>
                          updateQuantity(row.id, e.target.value)
                        }
                        onBlur={() => clampQuantityOnBlur(row.id)}
                        aria-label="Material quantity"
                        className="h-10 w-24 rounded-lg border border-[#DFD9CC] bg-white px-2.5 font-mono text-sm font-bold text-[#292D32] tabular-nums focus:border-[#4D91E8] focus:outline-none"
                      />
                      <span className="text-xs text-[#6C7480] truncate">
                        {row.material?.unit ?? 'units'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between sm:col-span-4 sm:justify-end sm:gap-4">
                      <span className="font-mono text-sm font-bold text-[#292D32] tabular-nums">
                        {formatNaira(row.lineTotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(row.id)}
                        aria-label="Remove material row"
                        className="rounded-lg p-2 text-[#6C7480] hover:bg-[#FDECE4] hover:text-[#D95338] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Material Row */}
            <div className="flex flex-col gap-2 border-t border-[#EAE5DA] bg-[#FFFDF7] p-4 sm:flex-row sm:items-center">
              <select
                value={addMaterialId}
                onChange={(e) => setAddMaterialId(e.target.value)}
                aria-label="Choose material to add"
                className="h-10 flex-1 rounded-xl border border-[#DFD9CC] bg-white px-3 text-xs font-medium text-[#292D32]"
              >
                {materials.map((m) => {
                  const s = getMaterialPriceSummary(
                    m,
                    selectedLocation,
                    suppliers,
                    verificationRecords
                  );
                  const ref =
                    s.lowestPrice ??
                    m.priceHistory[m.priceHistory.length - 1]?.price ??
                    0;
                  return (
                    <option key={m.id} value={m.id}>
                      {m.name} — {formatNaira(ref)} / {m.unit}
                    </option>
                  );
                })}
              </select>
              <Button
                variant="primary"
                size="sm"
                onClick={handleAddItem}
                className="h-10"
              >
                <Plus className="h-4 w-4" />
                Add Material
              </Button>
            </div>
          </div>
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#EFE3B4] bg-[#FEF6DC] p-6">
            <span className="text-xs font-semibold text-[#5A626E]">
              Estimated Material Total (Indicative)
            </span>
            <p className="mt-2 font-mono text-3xl font-extrabold text-[#292D32] tabular-nums">
              {formatNaira(estimatedTotal)}
            </p>
            <p className="mt-1 text-xs text-[#525866]">
              {computedRows.length} line items · Excludes haulage &amp; labour
            </p>

            <div className="mt-5 space-y-2 border-t border-black/10 pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-[#525866]">Project Type</span>
                <span className="font-semibold text-[#292D32]">
                  {activeTemplate.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525866]">Scope Size</span>
                <span className="font-mono font-semibold text-[#292D32] tabular-nums">
                  {areaValue} {activeTemplate.unitLabel}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525866]">10% Contingency Buffer</span>
                <span className="font-mono font-semibold text-[#292D32] tabular-nums">
                  +{formatNaira(estimatedTotal * 0.1)}
                </span>
              </div>
              <div className="flex justify-between border-t border-black/10 pt-2 text-sm">
                <span className="font-bold text-[#292D32]">
                  With 10% Buffer
                </span>
                <span className="font-mono font-extrabold text-[#292D32] tabular-nums">
                  {formatNaira(estimatedTotal * 1.1)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link to="/suppliers">
                <Button variant="secondary" className="w-full">
                  Find Suppliers for {locationLabel}
                </Button>
              </Link>
              <Link to="/materials">
                <Button variant="outline" className="w-full">
                  Compare Unit Prices
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5 text-xs leading-relaxed text-[#525866]">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-[#4D91E8] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#292D32]">
                  Indicative Estimate Disclaimer
                </p>
                <p className="mt-1">
                  Estimates use reference benchmarks and demonstration listings.
                  Actual quantities, haulage fees, and site labour costs depend
                  on architectural/structural drawings and formal supplier
                  quotations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
