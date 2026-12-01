import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Store, User } from 'lucide-react';
import { useBuildwise } from '../context/BuildwiseContext';
import { NIGERIAN_STATES, getLgasForState } from '../data/nigeriaLocations';
import { Button } from '../components/ui/Button';
import { UserRole } from '../types/buildwise';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode =
    searchParams.get('mode') === 'register' ? 'register' : 'signin';
  const [mode, setMode] = useState<'signin' | 'register'>(initialMode);
  const [role, setRole] = useState<UserRole>('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [stateName, setStateName] = useState('Lagos');
  const [lgaName, setLgaName] = useState('Ikeja');
  const [businessName, setBusinessName] = useState('');

  const { signInDemo, switchDemoRole } = useBuildwise();
  const navigate = useNavigate();

  const lgas = getLgasForState(stateName);

  const routeByRole = (r: UserRole) => {
    if (r === 'admin') navigate('/admin');
    else if (r === 'supplier') navigate('/supplier-portal');
    else navigate('/dashboard');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signInDemo({
      id: `usr-${Date.now()}`,
      name: name.trim() || 'Tunde Adeyemi',
      email: email.trim() || 'demo@buildwise.ng',
      role,
      state: stateName,
      lga: lgaName || null,
      businessName:
        role === 'supplier' ? businessName.trim() || 'Demo Depot Ltd' : undefined,
    });
    routeByRole(role);
  };

  return (
    <div className="mx-auto max-w-[1000px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Form Card */}
        <div className="lg:col-span-7 rounded-2xl border border-[#EAE5DA] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 rounded-xl bg-[#F7F4EC] p-1">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'signin'
                  ? 'bg-white text-[#292D32] shadow-xs'
                  : 'text-[#5A626E]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#292D32] shadow-xs'
                  : 'text-[#5A626E]'
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="mt-6 font-display text-2xl font-extrabold text-[#292D32]">
            {mode === 'signin'
              ? 'Welcome back to BUILDWISE'
              : 'Create your BUILDWISE account'}
          </h1>
          <p className="mt-1.5 text-sm text-[#525866]">
            Frontend account preview — authentication &amp; cloud persistence
            connect in the next phase.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                Account Type
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole('buyer')}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold cursor-pointer ${
                    role === 'buyer'
                      ? 'border-[#292D32] bg-[#FEF6DC] text-[#292D32]'
                      : 'border-[#EAE5DA] bg-white text-[#525866]'
                  }`}
                >
                  <User className="h-4 w-4" />
                  Buyer / Builder
                </button>
                <button
                  type="button"
                  onClick={() => setRole('supplier')}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold cursor-pointer ${
                    role === 'supplier'
                      ? 'border-[#292D32] bg-[#FDECE4] text-[#292D32]'
                      : 'border-[#EAE5DA] bg-white text-[#525866]'
                  }`}
                >
                  <Store className="h-4 w-4" />
                  Material Supplier
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#292D32]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Tunde Adeyemi"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32] focus:border-[#4D91E8] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {mode === 'register' && role === 'supplier' && (
              <div>
                <label className="block text-xs font-semibold text-[#292D32]">
                  Business / Depot Name
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Mainland Steel & Cement Ltd"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32] focus:border-[#4D91E8] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.ng"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32] focus:border-[#4D91E8] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#292D32]">
                  State / FCT
                </label>
                <select
                  value={stateName}
                  onChange={(e) => {
                    const next = e.target.value;
                    setStateName(next);
                    setLgaName(getLgasForState(next)[0]?.name ?? '');
                  }}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32]"
                >
                  {NIGERIAN_STATES.map((s) => (
                    <option key={s.code} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#292D32]">
                  LGA
                </label>
                <select
                  value={lgaName}
                  onChange={(e) => setLgaName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32]"
                >
                  {lgas.map((l) => (
                    <option key={l.name} value={l.name}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292D32]">
                Password
              </label>
              <input
                type="password"
                required
                defaultValue="demo-password"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm text-[#292D32] focus:border-[#4D91E8] focus:bg-white focus:outline-none"
              />
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full">
              {mode === 'signin'
                ? 'Continue to Account'
                : 'Create Demo Account'}
            </Button>
          </form>
        </div>

        {/* Quick Role Preview Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#EAE5DA] bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#292D32]">
              Preview Any Dashboard Role
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">
              Explore the buyer watchlist, supplier quotation manager, or admin
              moderation console directly in this frontend preview:
            </p>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => {
                  switchDemoRole('buyer');
                  navigate('/dashboard');
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-[#EAE5DA] bg-[#FFFDF7] p-3.5 text-left hover:border-[#F6C945] cursor-pointer"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF6DC] text-[#292D32]">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#292D32]">
                    Buyer / Builder Dashboard
                  </p>
                  <p className="text-xs text-[#5A626E]">
                    Saved materials, suppliers, price alerts &amp; reports
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  switchDemoRole('supplier');
                  navigate('/supplier-portal');
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-[#EAE5DA] bg-[#FFFDF7] p-3.5 text-left hover:border-[#F47745] cursor-pointer"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDECE4] text-[#F47745]">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#292D32]">
                    Supplier Portal &amp; Registration
                  </p>
                  <p className="text-xs text-[#5A626E]">
                    Manage business profile, materials &amp; unit quotations
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  switchDemoRole('admin');
                  navigate('/admin');
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-[#EAE5DA] bg-[#FFFDF7] p-3.5 text-left hover:border-[#4D91E8] cursor-pointer"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBF2FC] text-[#4D91E8]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#292D32]">
                    Administrator Console
                  </p>
                  <p className="text-xs text-[#5A626E]">
                    Moderate price reports, suppliers &amp; verifications
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
