import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Search, User, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Button } from './ui/Button';
import { LocationSelector } from './LocationSelector';
import { AnimatedPlaceholder } from './AnimatedPlaceholder';
import { useBuildwise } from '../context/BuildwiseContext';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/materials', label: 'Materials', end: false },
  { to: '/suppliers', label: 'Suppliers', end: false },
  { to: '/price-tracker', label: 'Price Tracker', end: false },
  { to: '/estimator', label: 'Cost Estimator', end: false },
];

export function Navbar() {
  const { selectedLocation, setSelectedLocation, currentUser, signOutDemo } =
    useBuildwise();
  const [searchTerm, setSearchTerm] = useState('');
  const [desktopFocused, setDesktopFocused] = useState(false);
  const [mobileFocused, setMobileFocused] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    setMobileOpen(false);
    if (trimmed) {
      navigate(`/materials?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/materials');
    }
  };

  const dashboardHref =
    currentUser?.role === 'admin'
      ? '/admin'
      : currentUser?.role === 'supplier'
      ? '/supplier-portal'
      : '/dashboard';

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE5DA] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4D91E8] rounded-md"
          aria-label="BUILDWISE Home"
        >
          <BrandLogo />
        </Link>

        {/* Zone 2: Desktop Primary Links */}
        <nav
          className="hidden xl:flex items-center gap-4 2xl:gap-6"
          aria-label="Primary Navigation"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b-2 ${
                  isActive
                    ? 'border-[#F47745] text-[#292D32] font-semibold'
                    : 'border-transparent text-[#525866] hover:text-[#292D32] hover:border-[#F6C945]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Search, Location Selector & Auth Actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <form
            onSubmit={handleSearch}
            className="relative flex items-center"
            role="search"
          >
            <Search
              className="pointer-events-none absolute left-3 z-[2] h-4 w-4 text-[#6C7480]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setDesktopFocused(true)}
              onBlur={() => setDesktopFocused(false)}
              aria-label="Search building materials"
              className="h-9 w-40 2xl:w-48 rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] pl-9 pr-3 text-xs text-[#292D32] placeholder:text-[#7A818D] focus:border-[#4D91E8] focus:bg-white focus:outline-none"
            />
            <AnimatedPlaceholder
              visible={searchTerm.length === 0}
              paused={desktopFocused || searchTerm.length > 0}
              className="pl-9 pr-3 text-xs"
            />
          </form>

          <LocationSelector
            value={selectedLocation}
            onChange={setSelectedLocation}
            variant="navbar"
          />

          {currentUser ? (
            <div className="flex items-center gap-2">
              <Link
                to={dashboardHref}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3 text-xs font-semibold text-[#292D32] hover:bg-[#F6F2E7] whitespace-nowrap"
              >
                <User className="h-3.5 w-3.5 text-[#4D91E8]" />
                <span>{currentUser.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={signOutDemo}
                className="text-xs font-medium text-[#5A626E] hover:text-[#292D32] px-2 py-1.5 whitespace-nowrap cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/auth"
                className="px-2.5 py-2 text-xs font-semibold text-[#292D32] hover:text-[#F47745] whitespace-nowrap"
              >
                Sign In
              </Link>
              <Link to="/auth?mode=register">
                <Button size="sm" variant="primary">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Tablet/Mobile Quick Auth + Menu Trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          {currentUser ? (
            <Link
              to={dashboardHref}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-2.5 text-xs font-semibold text-[#292D32] whitespace-nowrap"
            >
              <User className="h-3.5 w-3.5 text-[#4D91E8]" />
              <span>{currentUser.name.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link
              to="/auth"
              className="inline-flex h-9 items-center rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3 text-xs font-semibold text-[#292D32] whitespace-nowrap"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DFD9CC] bg-white text-[#292D32] hover:bg-[#FFFDF7] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile/Tablet Location Selector Strip (<1024px) */}
      <div className="lg:hidden border-t border-[#F1EDE2] bg-[#FFFDF7] px-4 py-2 sm:px-6">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-[#6C7480] whitespace-nowrap">
            Location:
          </span>
          <LocationSelector
            value={selectedLocation}
            onChange={setSelectedLocation}
            variant="navbar"
            labelPrefix=""
          />
        </div>
      </div>

      {/* Tablet secondary nav row (1024px–1279px) */}
      <div className="hidden lg:flex xl:hidden border-t border-[#F1EDE2] bg-[#FFFDF7] px-6 py-2 justify-center gap-8">
        {NAV_LINKS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `text-xs font-medium whitespace-nowrap ${
                isActive ? 'text-[#F47745] font-semibold' : 'text-[#525866] hover:text-[#292D32]'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100vh-7rem)] overflow-y-auto border-t border-[#EAE5DA] bg-white px-4 pb-6 pt-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4 flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 z-[2] -translate-y-1/2 h-4 w-4 text-[#6C7480]" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => setMobileFocused(true)}
                onBlur={() => setMobileFocused(false)}
                aria-label="Search building materials"
                className="h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] pl-9 pr-3 text-sm text-[#292D32] focus:border-[#4D91E8] focus:outline-none"
              />
              <AnimatedPlaceholder
                visible={searchTerm.length === 0}
                paused={mobileFocused || searchTerm.length > 0}
                className="pl-9 pr-3 text-sm"
              />
            </div>
            <Button type="submit" size="md">
              Search
            </Button>
          </form>

          <nav className="flex flex-col divide-y divide-[#F1EDE2]" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `py-3 text-base font-medium ${
                    isActive ? 'text-[#F47745] font-semibold' : 'text-[#292D32]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/report-price"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-base font-medium text-[#292D32]"
            >
              Report a Price
            </Link>
            <Link
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-base font-medium text-[#292D32]"
            >
              Buyer Dashboard
            </Link>
            <Link
              to="/supplier-portal"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-base font-medium text-[#292D32]"
            >
              Supplier Portal
            </Link>
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-base font-medium text-[#292D32]"
            >
              Admin Console
            </Link>
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            {currentUser ? (
              <>
                <Link
                  to={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="flex-1"
                >
                  <Button variant="primary" className="w-full">
                    Open {currentUser.role} Dashboard
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  onClick={() => {
                    signOutDemo();
                    setMobileOpen(false);
                  }}
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1"
                >
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link
                  to="/auth?mode=register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1"
                >
                  <Button variant="primary" className="w-full">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
