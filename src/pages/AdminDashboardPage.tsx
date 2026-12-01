import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { useBuildwise } from '../context/BuildwiseContext';
import { MATERIAL_CATEGORIES } from '../data/categories';
import {
  formatDateShort,
  formatDateTime,
  formatNaira,
} from '../utils/formatters';

type AdminTab =
  | 'reports'
  | 'verifications'
  | 'records'
  | 'materials'
  | 'categories'
  | 'users';

const DEMO_USERS_LIST = [
  {
    id: 'u-1',
    name: 'Tunde Adeyemi',
    email: 'tunde.adeyemi@example.ng',
    role: 'Buyer / Contractor',
    location: 'Ikeja, Lagos',
    status: 'Approved',
  },
  {
    id: 'u-2',
    name: 'Amina Bello',
    email: 'amina.bello@example.ng',
    role: 'Home Builder',
    location: 'Abuja Municipal Area Council (AMAC), FCT',
    status: 'Approved',
  },
  {
    id: 'u-3',
    name: 'Kolawole Balogun',
    email: 'sales@ekocrest-demo.ng',
    role: 'Supplier Admin',
    location: 'Eti-Osa, Lagos',
    status: 'Approved',
  },
  {
    id: 'u-4',
    name: 'Chinedu Okafor',
    email: 'chinedu.okafor@example.ng',
    role: 'Quantity Surveyor',
    location: 'Port Harcourt, Rivers',
    status: 'Pending',
  },
];

export function AdminDashboardPage() {
  const {
    priceReports,
    moderatePriceReport,
    suppliers,
    verificationRecords,
    updateSupplierVerification,
    materials,
  } = useBuildwise();

  const [activeTab, setActiveTab] = useState<AdminTab>('reports');

  const pendingReportsCount = priceReports.filter(
    (r) => r.status === 'Pending'
  ).length;
  const pendingVerificationsCount = suppliers.filter(
    (s) => s.verificationStatus === 'Pending'
  ).length;

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[#EAE5DA] pb-6">
        <p className="text-xs font-semibold text-[#4D91E8]">
          Moderation &amp; Catalog Governance
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-[#292D32]">
          BUILDWISE Administrator Console
        </h1>
        <p className="mt-1 text-sm text-[#525866]">
          Review submitted community price reports, supplier verification
          requests, verification audit records, and marketplace listings.
        </p>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <span className="text-xs text-[#6C7480]">Pending Price Reports</span>
          <p className="mt-1 font-mono text-2xl font-extrabold text-[#B8840E] tabular-nums">
            {pendingReportsCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <span className="text-xs text-[#6C7480]">
            Pending Supplier Verifications
          </span>
          <p className="mt-1 font-mono text-2xl font-extrabold text-[#F47745] tabular-nums">
            {pendingVerificationsCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <span className="text-xs text-[#6C7480]">Verification Audit Records</span>
          <p className="mt-1 font-mono text-2xl font-extrabold text-[#292D32] tabular-nums">
            {verificationRecords.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <span className="text-xs text-[#6C7480]">Registered Suppliers</span>
          <p className="mt-1 font-mono text-2xl font-extrabold text-[#267B54] tabular-nums">
            {suppliers.length}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#EAE5DA] bg-white p-1.5">
        {(
          [
            ['reports', `Price Reports (${priceReports.length})`],
            ['verifications', `Supplier Verifications (${suppliers.length})`],
            ['records', `Verification Records (${verificationRecords.length})`],
            ['materials', `Listings & Quotations (${materials.length})`],
            ['categories', `Categories (${MATERIAL_CATEGORIES.length})`],
            ['users', `Users (${DEMO_USERS_LIST.length})`],
          ] as [AdminTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === key
                ? 'bg-[#292D32] text-white'
                : 'text-[#525866] hover:bg-[#FFFDF7] hover:text-[#292D32]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'reports' && (
        <div className="overflow-x-auto rounded-2xl border border-[#EAE5DA] bg-white">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[#EAE5DA] bg-[#FFFDF7] text-xs font-semibold text-[#5A626E]">
                <th className="px-5 py-3.5">Material &amp; Spec</th>
                <th className="px-5 py-3.5">Supplier / Location</th>
                <th className="px-5 py-3.5 text-right">Reported Price</th>
                <th className="px-5 py-3.5">Date Observed</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFE4] text-sm">
              {priceReports.map((rep) => (
                <tr key={rep.id} className="hover:bg-[#FFFDF7]">
                  <td className="px-5 py-4">
                    <p className="font-bold text-[#292D32]">{rep.materialName}</p>
                    <p className="text-xs text-[#6C7480]">
                      {rep.brandAndSpec} · Submitted by {rep.submittedBy}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#525866]">
                    <p className="font-semibold text-[#292D32]">
                      {rep.supplierName}
                    </p>
                    <p>
                      {rep.area ? `${rep.area}, ` : ''}
                      {rep.lga}, {rep.state}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-right font-mono font-bold text-[#292D32] tabular-nums">
                    {formatNaira(rep.observedPrice)}
                    <span className="block text-[11px] font-sans font-normal text-[#6C7480]">
                      / {rep.unit}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#5A626E] tabular-nums">
                    {formatDateShort(rep.dateObserved)}
                  </td>
                  <td className="px-5 py-4 text-xs font-bold">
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
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => moderatePriceReport(rep.id, 'Approved')}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#CBEAD9] bg-[#E7F6EE] px-2.5 py-1.5 text-xs font-semibold text-[#267B54] hover:bg-[#D5EFE1] cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => moderatePriceReport(rep.id, 'Rejected')}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#F5CFC3] bg-[#FDECE4] px-2.5 py-1.5 text-xs font-semibold text-[#D95338] hover:bg-[#FADBD0] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'verifications' && (
        <div className="overflow-x-auto rounded-2xl border border-[#EAE5DA] bg-white">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[#EAE5DA] bg-[#FFFDF7] text-xs font-semibold text-[#5A626E]">
                <th className="px-5 py-3.5">Supplier Business</th>
                <th className="px-5 py-3.5">State / LGA / Area</th>
                <th className="px-5 py-3.5">Served LGAs</th>
                <th className="px-5 py-3.5">Verification Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFE4] text-sm">
              {suppliers.map((sup) => {
                const record = sup.verificationRecordId
                  ? verificationRecords.find(
                      (r) => r.id === sup.verificationRecordId
                    )
                  : undefined;
                const servedLgaCount = sup.servedLocations.reduce(
                  (sum, s) => sum + s.lgas.length,
                  0
                );
                return (
                  <tr key={sup.id} className="hover:bg-[#FFFDF7]">
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#292D32]">{sup.name}</p>
                      <p className="text-xs text-[#6C7480]">{sup.address}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#525866]">
                      <p className="font-semibold text-[#292D32]">
                        {sup.area}, {sup.lga}
                      </p>
                      <p>{sup.state}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#525866] tabular-nums">
                      {servedLgaCount} LGAs
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <span
                        className={`font-bold ${
                          sup.verificationStatus === 'Verified'
                            ? 'text-[#267B54]'
                            : sup.verificationStatus === 'Unverified'
                            ? 'text-[#D95338]'
                            : 'text-[#B8840E]'
                        }`}
                      >
                        {sup.verificationStatus === 'Verified'
                          ? 'Verified'
                          : sup.verificationStatus === 'Unverified'
                          ? 'Rejected'
                          : 'Pending'}
                      </span>
                      {record && (
                        <span className="block text-[11px] text-[#6C7480]">
                          Record: {record.method}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateSupplierVerification(sup.id, 'Verified')
                          }
                          className="rounded-lg border border-[#CBEAD9] bg-[#E7F6EE] px-2.5 py-1.5 text-xs font-semibold text-[#267B54] cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateSupplierVerification(sup.id, 'Unverified')
                          }
                          className="rounded-lg border border-[#F5CFC3] bg-[#FDECE4] px-2.5 py-1.5 text-xs font-semibold text-[#D95338] cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'records' && (
        <div className="overflow-x-auto rounded-2xl border border-[#EAE5DA] bg-white">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[#EAE5DA] bg-[#FFFDF7] text-xs font-semibold text-[#5A626E]">
                <th className="px-5 py-3.5">Record ID</th>
                <th className="px-5 py-3.5">Target</th>
                <th className="px-5 py-3.5">Verified By</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Notes</th>
                <th className="px-5 py-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFE4] text-sm">
              {verificationRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-[#FFFDF7]">
                  <td className="px-5 py-3.5 font-mono text-xs text-[#292D32]">
                    {rec.id}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#525866]">
                    <span className="font-semibold text-[#292D32] capitalize">
                      {rec.targetType}
                    </span>{' '}
                    ({rec.targetId})
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#292D32]">
                    {rec.verifiedBy}
                  </td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-[#267B54]">
                    {rec.method}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#525866]">
                    {rec.notes}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#5A626E] tabular-nums">
                    {formatDateTime(rec.verifiedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'materials' && (
        <div className="overflow-x-auto rounded-2xl border border-[#EAE5DA] bg-white">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#EAE5DA] bg-[#FFFDF7] text-xs font-semibold text-[#5A626E]">
                <th className="px-5 py-3.5">Product Listing</th>
                <th className="px-5 py-3.5">Brand &amp; Spec</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Unit</th>
                <th className="px-5 py-3.5 text-right">Active Quotes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFE4] text-sm">
              {materials.map((m) => (
                <tr key={m.id}>
                  <td className="px-5 py-3.5 font-bold text-[#292D32]">
                    {m.name}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#525866]">
                    {m.brand} · {m.specification}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#525866]">
                    {m.categoryName}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#525866]">
                    {m.unit}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-bold tabular-nums">
                    {m.quotes.length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MATERIAL_CATEGORIES.map((cat) => {
            const actualCount = materials.filter(
              (m) => m.categorySlug === cat.slug
            ).length;
            return (
              <div
                key={cat.id}
                className="rounded-2xl border border-[#EAE5DA] bg-white p-5"
              >
                <p className="font-display text-base font-bold text-[#292D32]">
                  {cat.name}
                </p>
                <p className="mt-1 text-xs text-[#525866]">
                  {cat.shortDescription}
                </p>
                <p className="mt-3 text-xs font-semibold text-[#267B54] tabular-nums">
                  Active · {actualCount} catalog{' '}
                  {actualCount === 1 ? 'item' : 'items'}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="overflow-x-auto rounded-2xl border border-[#EAE5DA] bg-white">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-[#EAE5DA] bg-[#FFFDF7] text-xs font-semibold text-[#5A626E]">
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Location</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFE4] text-sm">
              {DEMO_USERS_LIST.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3.5 font-bold text-[#292D32]">
                    {u.name}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#525866]">
                    {u.email}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#525866]">
                    {u.role}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#525866]">
                    {u.location}
                  </td>
                  <td className="px-5 py-3.5 text-xs font-bold">
                    <span
                      className={
                        u.status === 'Approved'
                          ? 'text-[#267B54]'
                          : 'text-[#B8840E]'
                      }
                    >
                      {u.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
