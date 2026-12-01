import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-[#EAE5DA] bg-[#292D32] text-[#E8E4DA]">
      <div className="mx-auto max-w-[1380px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block">
              <BrandLogo variant="dark" />
            </Link>
            <p className="text-sm font-semibold text-[#F6C945]">
              Build Smarter. Spend Better.
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-[#B8BEC7]">
              Nigeria&apos;s building-material marketplace and price intelligence
              platform. Discover materials, compare supplier quotes, and plan
              construction budgets with clarity.
            </p>
            <p className="text-xs leading-relaxed text-[#959CA6]">
              Reference Data Notice: Listings labeled as Reference Listings or
              Demo Supplier Quotations are indicative benchmarks and
              demonstration records—not live verified store quotes.
            </p>
          </div>

          {/* Marketplace Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-sm font-bold text-white">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B8BEC7]">
              <li>
                <Link to="/materials" className="hover:text-[#F6C945] transition-colors">
                  Browse Materials
                </Link>
              </li>
              <li>
                <Link to="/suppliers" className="hover:text-[#F6C945] transition-colors">
                  Find Suppliers
                </Link>
              </li>
              <li>
                <Link to="/price-tracker" className="hover:text-[#F6C945] transition-colors">
                  Price Tracker
                </Link>
              </li>
              <li>
                <Link to="/estimator" className="hover:text-[#F6C945] transition-colors">
                  Cost Estimator
                </Link>
              </li>
              <li>
                <Link to="/report-price" className="hover:text-[#F6C945] transition-colors">
                  Report a Price
                </Link>
              </li>
            </ul>
          </div>

          {/* Accounts & Portals */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-bold text-white">
              Accounts &amp; Tools
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B8BEC7]">
              <li>
                <Link to="/supplier-portal" className="hover:text-[#F6C945] transition-colors">
                  Become a Supplier
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#F6C945] transition-colors">
                  Buyer Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#F6C945] transition-colors">
                  Admin Console
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F6C945] transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-bold text-white">
              Support &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B8BEC7]">
              <li>
                <Link to="/help" className="hover:text-[#F6C945] transition-colors">
                  Help Centre
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F6C945] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#F6C945] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#F6C945] transition-colors">
                  Terms and Conditions
                </Link>
              </li>
            </ul>

            <div className="pt-3 flex items-center gap-4 text-xs font-medium text-[#B8BEC7]">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                X / Twitter
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-[#959CA6] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 BUILDWISE Nigeria. All rights reserved.</p>
          <p>36 States + FCT Abuja · 774 LGAs Supported</p>
        </div>
      </div>
    </footer>
  );
}
