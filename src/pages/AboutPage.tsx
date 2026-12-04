import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ShieldCheck, Store, Truck } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const faqs = [
    {
      q: 'Can I buy clothes offline by visiting the shop?',
      a: 'Yes! Click "Visit Store" on any shop or product page to see the complete store address, Google Maps directions, opening hours, and phone number. You can also reserve a specific size for store pickup.',
    },
    {
      q: 'Which cities does VASTRA support?',
      a: 'VASTRA is designed for all Indian cities—including Jaipur, Delhi, Mumbai, Bengaluru, Ahmedabad, Pune, Hyderabad, Kolkata, Lucknow, Surat, Chennai, Chandigarh, and any custom city added by local sellers.',
    },
    {
      q: 'How are online payments handled right now?',
      a: 'VASTRA supports Cash on Delivery (COD) and clearly labeled Demo Payment options (UPI/Card/NetBanking simulation where no real money is collected) unless live payment gateway keys are configured.',
    },
    {
      q: 'How do shop owners join VASTRA?',
      a: 'Visit "Become a Seller", fill in your shop details and clothing categories, and submit for admin verification. Once verified, your dedicated storefront goes live across the city.',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm border border-cream-200 sm:p-12">
        <span className="text-xs font-bold uppercase tracking-widest text-terracotta-700">
          About VASTRA
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold text-charcoal-900 sm:text-5xl">
          Har Local Dukaan, Ab Online.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-charcoal-700">
          VASTRA – Local Fashion Marketplace empowers neighborhood clothing shops, heritage boutiques, family garment stores, sportswear retailers, and handcrafted footwear artisans across India to showcase their full collections online—while driving footfall back into local physical stores.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl bg-cream-50 p-5">
            <Store className="h-6 w-6 text-terracotta-600" />
            <h2 className="mt-3 font-display text-xl font-bold">Real Local Shops</h2>
            <p className="mt-1 text-xs text-charcoal-700">
              Every product card links directly to the actual store stocking it in your city.
            </p>
          </div>
          <div className="rounded-2xl bg-cream-50 p-5">
            <Truck className="h-6 w-6 text-terracotta-600" />
            <h2 className="mt-3 font-display text-xl font-bold">Online + Offline</h2>
            <p className="mt-1 text-xs text-charcoal-700">
              Order for local delivery or reserve your size and walk in to try it on.
            </p>
          </div>
          <div className="rounded-2xl bg-cream-50 p-5">
            <ShieldCheck className="h-6 w-6 text-terracotta-600" />
            <h2 className="mt-3 font-display text-xl font-bold">Verified Sellers</h2>
            <p className="mt-1 text-xs text-charcoal-700">
              Shop registrations are verified by marketplace admins before going public.
            </p>
          </div>
        </div>
      </div>

      {/* FAQs */}
      <section className="mt-12">
        <h2 className="flex items-center gap-2 font-display text-3xl font-bold text-charcoal-900">
          <HelpCircle className="h-6 w-6 text-terracotta-600" /> Frequently Asked Questions
        </h2>
        <div className="mt-5 space-y-4">
          {faqs.map((f) => (
            <div
              key={f.q}
              className="rounded-2xl border border-cream-200 bg-white p-5"
            >
              <h3 className="text-sm font-bold text-charcoal-900">{f.q}</h3>
              <p className="mt-1.5 text-sm text-charcoal-700">{f.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/shops"
            className="rounded-full bg-terracotta-600 px-6 py-3 text-sm font-bold text-white"
          >
            Explore Local Shops
          </Link>
          <Link
            to="/contact"
            className="rounded-full border border-charcoal-900 px-6 py-3 text-sm font-bold text-charcoal-900"
          >
            Contact Support
          </Link>
        </div>
      </section>
    </div>
  );
};
