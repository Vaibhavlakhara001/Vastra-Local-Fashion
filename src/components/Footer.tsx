import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, RefreshCw, ShieldCheck, Store } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

export const Footer: React.FC = () => {
  const { availableCities, setSelectedCity, resetDemoData } = useMarketplace();

  return (
    <footer className="mt-16 border-t border-cream-200 bg-charcoal-950 text-cream-200">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-maroon-600 to-terracotta-500 font-display text-xl font-bold text-white">
                V
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-white">VASTRA</h3>
                <p className="text-[11px] uppercase tracking-widest text-terracotta-200">
                  Har Local Dukaan, Ab Online.
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-cream-300/85">
              Connecting neighborhood boutiques, family garment stores, sportswear outlets, and footwear ateliers with shoppers across Indian cities — online or in-store.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-charcoal-700 bg-charcoal-900 px-3 py-1.5 text-xs text-cream-200">
              <ShieldCheck className="h-4 w-4 text-terracotta-500" />
              <span>Interactive Demo Marketplace (Live Browser State)</span>
            </div>
          </div>

          {/* Marketplace Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">
              Discover & Shop
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/shops" className="hover:text-terracotta-200">
                  Explore Local Shops
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-terracotta-200">
                  All Clothing Collections
                </Link>
              </li>
              <li>
                <Link to="/products?audience=Men" className="hover:text-terracotta-200">
                  Men&apos;s Ethnic, Casual & Sports
                </Link>
              </li>
              <li>
                <Link to="/products?audience=Women" className="hover:text-terracotta-200">
                  Women&apos;s Boutique & Western
                </Link>
              </li>
              <li>
                <Link to="/products?audience=Kids" className="hover:text-terracotta-200">
                  Kids & Junior Apparel
                </Link>
              </li>
              <li>
                <Link to="/products?category=Footwear" className="hover:text-terracotta-200">
                  Handcrafted & Sports Footwear
                </Link>
              </li>
            </ul>
          </div>

          {/* Accounts & Sellers */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">
              For Shoppers & Shop Owners
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/seller/register" className="flex items-center gap-1.5 text-terracotta-200 hover:text-white">
                  <Store className="h-4 w-4" />
                  Become a Seller (Register Shop)
                </Link>
              </li>
              <li>
                <Link to="/seller/dashboard" className="hover:text-terracotta-200">
                  Seller Dashboard
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-terracotta-200">
                  My Unique Profile
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-terracotta-200">
                  Track Orders
                </Link>
              </li>
              <li>
                <Link to="/reservations" className="hover:text-terracotta-200">
                  Store Pickup Reservations
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-terracotta-200">
                  Admin Operations
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Cities */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">
              Company & Cities
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-terracotta-200">
                  About Us & FAQs
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-terracotta-200">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/legal" className="hover:text-terracotta-200">
                  Privacy Policy & Terms
                </Link>
              </li>
            </ul>
            <div className="mt-4">
              <p className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-cream-300">
                <MapPin className="h-3.5 w-3.5 text-terracotta-500" /> Quick Switch City
              </p>
              <div className="flex flex-wrap gap-1.5">
                {availableCities
                  .filter((c) => c !== 'All Cities')
                  .slice(0, 6)
                  .map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setSelectedCity(city)}
                      className="rounded-full border border-charcoal-700 px-2.5 py-0.5 text-xs hover:border-terracotta-500 hover:text-white"
                    >
                      {city}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-charcoal-800 pt-6 text-xs text-cream-300/75 sm:flex-row">
          <p>
            © {new Date().getFullYear()} VASTRA – Local Fashion Marketplace. Sample shops & products are clearly marked as demo data.
          </p>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal-700 px-3 py-1.5 text-xs text-cream-200 transition hover:border-terracotta-500 hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>
    </footer>
  );
};
