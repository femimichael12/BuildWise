import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Bookmark, FilePlus2, Trash2 } from 'lucide-react';
import { useBuildwise } from '../context/BuildwiseContext';
import {
  NIGERIAN_STATES,
  getLgasForState,
} from '../data/nigeriaLocations';
import { Button } from '../components/ui/Button';
import { ProductCard } from '../components/ProductCard';
import { SupplierCard } from '../components/SupplierCard';
import {
  formatDateShort,
  formatNaira,
  getMaterialPriceSummary,
} from '../utils/formatters';

export function UserDashboardPage() {
  const {
    currentUser,
    materials,
    suppliers,
    verificationRecords,
    selectedLocation,
    savedMaterialIds,
    savedSupplierIds,
    priceAlerts,
    priceReports,
    addPriceAlert,
    removePriceAlert,
  } = useBuildwise();

  const [newAlertMatId, setNewAlertMatId] = useState(materials[0]?.id ?? '');
  const [newAlertState, setNewAlertState] = useState(
    selectedLocation.state || 'Lagos'
  );
  const [newAlertLga, setNewAlertLga] = useState(
    selectedLocation.lga ?? ''
  );
  const [newAlertPrice, setNewAlertPrice] = useState('');

  const lgasForAlertState = useMemo(
    () => getLgasForState(newAlertState),
    [newAlertState]
  );

  const savedMaterials = materials.filter((m) =>
    savedMaterialIds.includes(m.id)
  );
  const savedSuppliers = suppliers.filter((s) =>
    savedSupplierIds.includes(s.id)
  );

  const handleStateChange = (nextState: string) => {
    setNewAlertState(nextState);
    setNewAlertLga('');
  };

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const mat = materials.find((m) => m.id === newAlertMatId);
    if (!mat || !newAlertPrice) return;
    const summary = getMaterialPriceSummary(
      mat,
      {
        state: newAlertState,
        lga: newAlertLga || null,
        area: null,
      },
      suppliers,
      verificationRecords
    );
    addPriceAlert({
      materialId: mat.id,
      materialName: mat.name,
      state: newAlertState,
      lga: newAlertLga || null,
      targetPrice: Number(newAlertPrice),
      currentPrice: summary.lowestPrice ?? 0,
    });
    setNewAlertPrice('');
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#EAE5DA] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#4D91E8]">
            Buyer &amp; Builder Workspace
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#292D32]">
            {currentUser ? `Welcome, ${currentUser.name}` : 'My BUILDWISE Dashboard'}
          </h1>
          <p className="mt-1 text-sm text-[#525866]">
            Track saved building materials, preferred suppliers, location-specific
            price alerts, and your submitted market reports.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/report-price">
            <Button variant="primary" size="sm">
              <FilePlus2 className="h-4 w-4" />
              Report a Price
            </Button>
          </Link>
          <Link to="/estimator">
            <Button variant="outline" size="sm">
              Cost Estimator
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <span className="text-xs text-[#6C7480]">Saved Materials</span>
          <p className="mt-1 font-mono text-2xl font-extrabold text-[#292D32] tabular-nums">
            {savedMaterials.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <span className="text-xs text-[#6C7480]">Saved Suppliers</span>
          <p className="mt-1 font-mono text-2xl font-extrabold text-[#292D32] tabular-nums">
            {savedSuppliers.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <span className="text-xs text-[#6C7480]">Active Price Alerts</span>
          <p className="mt-1 font-mono text-2xl font-extrabold text-[#292D32] tabular-nums">
            {priceAlerts.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <span className="text-xs text-[#6C7480]">Submitted Price Reports</span>
          <p className="mt-1 font-mono text-2xl font-extrabold text-[#292D32] tabular-nums">
            {priceReports.length}
          </p>
        </div>
      </div>

      {/* Saved Materials */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-[#292D32]">
            Saved Materials
          </h2>
          <Link to="/materials" className="text-xs font-semibold text-[#4D91E8]">
            Browse more materials
          </Link>
        </div>
        {savedMaterials.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE5DA] bg-white p-8 text-center">
            <Bookmark className="mx-auto h-8 w-8 text-[#959CA6]" />
            <p className="mt-2 text-sm font-semibold text-[#292D32]">
              No saved materials yet
            </p>
            <p className="mt-1 text-xs text-[#525866]">
              Bookmark materials while browsing to compare them quickly later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {savedMaterials.map((mat) => (
              <ProductCard key={mat.id} material={mat} />
            ))}
          </div>
        )}
      </section>

      {/* Saved Suppliers */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-[#292D32]">
            Saved Suppliers
          </h2>
          <Link to="/suppliers" className="text-xs font-semibold text-[#4D91E8]">
            Explore suppliers
          </Link>
        </div>
        {savedSuppliers.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE5DA] bg-white p-8 text-center text-sm text-[#525866]">
            No suppliers saved yet. Visit the Suppliers Directory to save trusted
            yards.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {savedSuppliers.map((sup) => (
              <SupplierCard key={sup.id} supplier={sup} />
            ))}
          </div>
        )}
      </section>

      {/* Price Alerts & Submitted Reports */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Price Alerts */}
        <section className="lg:col-span-6 rounded-2xl border border-[#EAE5DA] bg-white p-6">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#F47745]" />
            <h2 className="font-display text-lg font-extrabold text-[#292D32]">
              Price Alerts
            </h2>
          </div>

          <form
            onSubmit={handleCreateAlert}
            className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl bg-[#FFFDF7] p-3.5 border border-[#EAE5DA] sm:grid-cols-12"
          >
            <select
              value={newAlertMatId}
              onChange={(e) => setNewAlertMatId(e.target.value)}
              aria-label="Material for price alert"
              className="h-9 rounded-lg border border-[#DFD9CC] bg-white px-2.5 text-xs text-[#292D32] sm:col-span-12"
            >
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.unit})
                </option>
              ))}
            </select>
            <select
              value={newAlertState}
              onChange={(e) => handleStateChange(e.target.value)}
              aria-label="State for price alert"
              className="h-9 rounded-lg border border-[#DFD9CC] bg-white px-2 text-xs text-[#292D32] sm:col-span-4"
            >
              {NIGERIAN_STATES.map((st) => (
                <option key={st.code} value={st.name}>
                  {st.name}
                </option>
              ))}
            </select>
            <select
              value={newAlertLga}
              onChange={(e) => setNewAlertLga(e.target.value)}
              aria-label="LGA for price alert"
              className="h-9 rounded-lg border border-[#DFD9CC] bg-white px-2 text-xs text-[#292D32] sm:col-span-4"
            >
              <option value="">All LGAs in {newAlertState}</option>
              {lgasForAlertState.map((l) => (
                <option key={l.name} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              required
              min={50}
              value={newAlertPrice}
              onChange={(e) => setNewAlertPrice(e.target.value)}
              placeholder="Target ₦"
              className="h-9 rounded-lg border border-[#DFD9CC] bg-white px-2.5 font-mono text-xs text-[#292D32] sm:col-span-2"
            />
            <Button type="submit" size="sm" className="h-9 sm:col-span-2">
              Add
            </Button>
          </form>

          <div className="mt-4 divide-y divide-[#F3EFE4]">
            {priceAlerts.map((alert) => {
              const alertLocationLabel = alert.lga
                ? `${alert.lga}, ${alert.state}`
                : alert.state;
              return (
                <div
                  key={alert.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <Link
                      to={`/materials/${alert.materialId}`}
                      className="text-sm font-bold text-[#292D32] hover:text-[#4D91E8]"
                    >
                      {alert.materialName}
                    </Link>
                    <p className="text-xs text-[#5A626E]">
                      {alertLocationLabel} · Target:{' '}
                      <span className="font-mono font-semibold text-[#267B54] tabular-nums">
                        {formatNaira(alert.targetPrice)}
                      </span>{' '}
                      {alert.currentPrice > 0 ? (
                        <span className="tabular-nums">
                          (Lowest local quote: {formatNaira(alert.currentPrice)})
                        </span>
                      ) : (
                        <span>(No local quote yet)</span>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePriceAlert(alert.id)}
                    aria-label="Remove price alert"
                    className="p-2 text-[#6C7480] hover:text-[#D95338] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Submitted Price Reports */}
        <section className="lg:col-span-6 rounded-2xl border border-[#EAE5DA] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-[#292D32]">
              Submitted Price Reports
            </h2>
            <Link
              to="/report-price"
              className="text-xs font-semibold text-[#4D91E8]"
            >
              Submit New Report
            </Link>
          </div>

          <div className="mt-4 divide-y divide-[#F3EFE4]">
            {priceReports.map((rep) => (
              <div key={rep.id} className="py-3.5 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-[#292D32]">
                    {rep.materialName}
                  </p>
                  <span className="font-mono text-sm font-bold text-[#292D32] tabular-nums">
                    {formatNaira(rep.observedPrice)}
                  </span>
                </div>
                <p className="text-xs text-[#5A626E]">
                  {rep.supplierName} · {rep.area ? `${rep.area}, ` : ''}
                  {rep.lga}, {rep.state} · {formatDateShort(rep.dateObserved)}
                </p>
                <p className="text-xs font-semibold">
                  Verification Status:{' '}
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
        </section>
      </div>
    </div>
  );
}
