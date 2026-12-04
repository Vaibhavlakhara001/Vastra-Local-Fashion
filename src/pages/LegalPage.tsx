import React from 'react';

export const LegalPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="space-y-8 rounded-3xl border border-cream-200 bg-white p-8 shadow-sm sm:p-10">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-terracotta-700">
            Marketplace Governance
          </span>
          <h1 className="mt-1 font-display text-4xl font-bold text-charcoal-900">
            Privacy Policy &amp; Terms of Use
          </h1>
          <p className="mt-2 text-xs text-charcoal-700">
            Last Updated: December 2026 • VASTRA – Local Fashion Marketplace
          </p>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-charcoal-800">
          <h2 className="font-display text-2xl font-bold text-charcoal-900">
            1. Demo Mode &amp; Local Browser Persistence
          </h2>
          <p>
            This live version of VASTRA operates directly in your browser using clearly labeled demo shop and product seed data without requiring an external database server. Any profiles, addresses, carts, orders, or shop registrations you create are saved locally in your browser session and can be reset anytime via the footer.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-charcoal-800">
          <h2 className="font-display text-2xl font-bold text-charcoal-900">
            2. Privacy &amp; Location Permission
          </h2>
          <p>
            City selection and optional GPS distance calculation are used solely to sort and display nearby clothing shops. Your location coordinates are never transmitted to third-party servers.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-charcoal-800">
          <h2 className="font-display text-2xl font-bold text-charcoal-900">
            3. Payments &amp; Store Reservations
          </h2>
          <p>
            Cash on Delivery orders are settled directly at delivery. When live payment gateway API keys are not configured, online payment options run strictly in clearly marked Demo Payment mode and never collect real money. Store Pickup Reservations hold inventory subject to seller confirmation.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-charcoal-800">
          <h2 className="font-display text-2xl font-bold text-charcoal-900">
            4. Seller Responsibilities
          </h2>
          <p>
            Local clothing shop owners are responsible for accurate stock counts, authentic pricing, timely order updates, and honoring verified store pickup reservations.
          </p>
        </section>
      </div>
    </div>
  );
};
