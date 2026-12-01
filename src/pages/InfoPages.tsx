import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '../components/ui/Button';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-[960px] px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <h1 className="font-display text-3xl font-extrabold text-[#292D32]">
        About BUILDWISE
      </h1>
      <p className="text-base leading-relaxed text-[#525866]">
        BUILDWISE is a Nigerian building-material marketplace and price
        intelligence platform designed to help homeowners, contractors,
        architects, and quantity surveyors discover construction supplies,
        compare depot prices across cities, track price trends, and plan
        project budgets clearly.
      </p>
      <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <h2 className="font-display text-base font-bold text-[#292D32]">
            Price Transparency
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">
            Side-by-side unit quotes across Lagos, Ogun, Abuja, Ibadan, and
            Port Harcourt.
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <h2 className="font-display text-base font-bold text-[#292D32]">
            Supplier Discovery
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">
            Connect directly with regional distributors, steel merchants, and
            finishing showrooms.
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
          <h2 className="font-display text-base font-bold text-[#292D32]">
            Smart Planning
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">
            Interactive construction bill-of-materials estimates calibrated to
            Nigerian units.
          </p>
        </div>
      </div>
      <div className="pt-2">
        <Link to="/materials">
          <Button variant="primary">Explore Materials</Button>
        </Link>
      </div>
    </div>
  );
}

export function HelpPage() {
  const faqs = [
    {
      q: 'Are the prices shown on BUILDWISE live verified market prices?',
      a: 'In this initial frontend release, all supplier profiles, unit quotations, and historical trend points are clearly marked sample demonstration data. Live supplier feeds and verification workflows will connect in Phase 2.',
    },
    {
      q: 'How accurate is the BUILDWISE Cost Estimator?',
      a: 'The estimator provides indicative baseline quantities for common Nigerian residential projects. Always confirm exact structural drawings and site wastage with your engineer or quantity surveyor.',
    },
    {
      q: 'How do community price reports work?',
      a: 'Anyone can submit an observed material price on the Report a Price page. Every submission enters as Pending Verification until reviewed by an administrator.',
    },
  ];

  return (
    <div className="mx-auto max-w-[960px] px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <h1 className="font-display text-3xl font-extrabold text-[#292D32]">
        Help Centre
      </h1>
      <div className="divide-y divide-[#EAE5DA] rounded-2xl border border-[#EAE5DA] bg-white">
        {faqs.map((item) => (
          <div key={item.q} className="p-6">
            <h2 className="font-display text-base font-bold text-[#292D32]">
              {item.q}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#525866]">
              {item.a}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-[800px] px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <h1 className="font-display text-3xl font-extrabold text-[#292D32]">
        Contact BUILDWISE
      </h1>
      <p className="text-sm text-[#525866]">
        Questions about supplier onboarding, material listings, or price data?
        Reach our Lagos support desk.
      </p>

      {sent ? (
        <div className="rounded-2xl border border-[#CBEAD9] bg-[#E7F6EE] p-6 text-sm text-[#267B54]">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-5 w-5" />
            Message received
          </div>
          <p className="mt-1 text-[#292D32]">
            Thank you for reaching out. Our team will respond within 1 business
            day.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-[#EAE5DA] bg-white p-6 sm:p-8"
        >
          <div>
            <label className="block text-xs font-semibold text-[#292D32]">
              Your Name
            </label>
            <input
              type="text"
              required
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#292D32]">
              Email Address
            </label>
            <input
              type="email"
              required
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#292D32]">
              Message
            </label>
            <textarea
              rows={4}
              required
              className="mt-1.5 w-full rounded-xl border border-[#DFD9CC] bg-[#FFFDF7] p-3.5 text-sm"
            />
          </div>
          <Button type="submit" variant="primary">
            Send Message
          </Button>
        </form>
      )}
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[900px] px-4 py-12 sm:px-6 lg:px-8 space-y-4">
      <h1 className="font-display text-3xl font-extrabold text-[#292D32]">
        Privacy Policy
      </h1>
      <p className="text-sm leading-relaxed text-[#525866]">
        BUILDWISE respects your privacy. In this demonstration frontend release,
        saved materials, price alerts, and submitted price reports are stored
        locally in your browser session and are not transmitted to external
        servers.
      </p>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="mx-auto max-w-[900px] px-4 py-12 sm:px-6 lg:px-8 space-y-4">
      <h1 className="font-display text-3xl font-extrabold text-[#292D32]">
        Terms and Conditions
      </h1>
      <p className="text-sm leading-relaxed text-[#525866]">
        BUILDWISE provides building-material discovery, indicative cost
        estimation, and price intelligence tools. Demonstration quotations and
        cost estimates are informational only and do not constitute binding
        commercial offers.
      </p>
    </div>
  );
}
