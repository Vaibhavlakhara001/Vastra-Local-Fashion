import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ExternalLink, MapPin, Star, Store, Truck } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { getGoogleMapsUrl } from '../utils/helpers';
import { ProductCard } from './ProductCard';
import { SmartImage } from './SmartImage';

interface StoreExplorerTabsProps {
  title?: string;
  subtitle?: string;
  respectSelectedCity?: boolean;
}

export const StoreExplorerTabs: React.FC<StoreExplorerTabsProps> = ({
  title = 'Explore Every Store in Its Own Tab',
  subtitle = 'Click any store tab below to inspect that shop’s address, hours, and complete collection without leaving the page.',
  respectSelectedCity = false,
}) => {
  const { state, openVisitStoreModal } = useMarketplace();

  const verifiedShops = useMemo(() => {
    const allVerified = state.shops.filter(
      (s) => s.verificationStatus === 'verified'
    );
    if (respectSelectedCity && state.selectedCity !== 'All Cities') {
      const cityFiltered = allVerified.filter(
        (s) => s.city.toLowerCase() === state.selectedCity.toLowerCase()
      );
      if (cityFiltered.length > 0) return cityFiltered;
    }
    return allVerified;
  }, [state.shops, state.selectedCity, respectSelectedCity]);

  const [activeShopId, setActiveShopId] = useState<string>(
    verifiedShops[0]?.id || ''
  );
  const [sizeFilter, setSizeFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  useEffect(() => {
    if (!verifiedShops.some((s) => s.id === activeShopId)) {
      setActiveShopId(verifiedShops[0]?.id || '');
    }
  }, [verifiedShops, activeShopId]);

  useEffect(() => {
    setSizeFilter('All');
    setCategoryFilter('All');
  }, [activeShopId]);

  const activeShop =
    verifiedShops.find((s) => s.id === activeShopId) || verifiedShops[0];

  const shopProducts = useMemo(() => {
    if (!activeShop) return [];
    return state.products.filter(
      (p) => p.shopId === activeShop.id && p.isActive
    );
  }, [state.products, activeShop]);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    shopProducts.forEach((p) => p.sizes.forEach((sz) => set.add(sz)));
    return Array.from(set);
  }, [shopProducts]);

  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    shopProducts.forEach((p) => set.add(p.category));
    return Array.from(set);
  }, [shopProducts]);

  const filteredProducts = useMemo(() => {
    return shopProducts.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (
        sizeFilter !== 'All' &&
        (!p.sizes.includes(sizeFilter) || (p.stockBySize[sizeFilter] ?? 0) <= 0)
      ) {
        return false;
      }
      return true;
    });
  }, [shopProducts, categoryFilter, sizeFilter]);

  if (verifiedShops.length === 0 || !activeShop) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-terracotta-700">
            Dedicated Store Tabs ({verifiedShops.length} Live Shops)
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold text-charcoal-900 sm:text-4xl">
            {title}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-charcoal-700">{subtitle}</p>
        </div>
        <Link
          to={`/shops/${activeShop.id}`}
          className="rounded-full border border-charcoal-900 px-5 py-2 text-xs font-bold text-charcoal-900 transition hover:bg-charcoal-900 hover:text-white"
        >
          Open {activeShop.name} Full Page →
        </Link>
      </div>

      {/* Horizontal Store Tabs Bar */}
      <div
        role="tablist"
        aria-label="Store Tabs"
        className="mt-6 flex gap-2.5 overflow-x-auto pb-2"
      >
        {verifiedShops.map((shop) => {
          const isSelected = shop.id === activeShop.id;
          const count = state.products.filter(
            (p) => p.shopId === shop.id && p.isActive
          ).length;

          return (
            <button
              key={shop.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveShopId(shop.id)}
              className={`flex shrink-0 items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-left transition ${
                isSelected
                  ? 'border-terracotta-600 bg-charcoal-900 text-white shadow-md'
                  : 'border-cream-200 bg-white text-charcoal-900 hover:border-terracotta-400 hover:bg-cream-100'
              }`}
            >
              <img
                src={shop.logoUrl}
                alt={shop.name}
                className="h-8 w-8 rounded-lg object-cover"
              />
              <div>
                <p className="text-xs font-bold leading-tight">{shop.name}</p>
                <p
                  className={`text-[10px] ${
                    isSelected ? 'text-terracotta-200' : 'text-charcoal-700'
                  }`}
                >
                  {shop.city} • {count} items
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Store Tab Panel */}
      <div
        role="tabpanel"
        className="mt-4 overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-sm"
      >
        {/* Store Tab Header Banner */}
        <div className="relative h-44 bg-charcoal-900 sm:h-52">
          <SmartImage
            src={activeShop.bannerUrl}
            alt={activeShop.name}
            className="h-full w-full object-cover opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/45 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 flex flex-col justify-between gap-4 sm:bottom-6 sm:left-6 sm:right-6 sm:flex-row sm:items-end">
            <div className="flex items-center gap-4">
              <img
                src={activeShop.logoUrl}
                alt={activeShop.name}
                className="h-16 w-16 rounded-2xl border-2 border-white object-cover shadow-lg"
              />
              <div className="text-white">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-2xl font-bold sm:text-3xl">
                    {activeShop.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold backdrop-blur-sm">
                    <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
                    {activeShop.rating.toFixed(1)}
                  </span>
                </div>
                <p className="text-xs text-cream-200">{activeShop.tagline}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openVisitStoreModal(activeShop)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-charcoal-900 transition hover:bg-cream-100"
              >
                <Store className="h-3.5 w-3.5 text-terracotta-600" />
                Visit Store / Reserve
              </button>
              <Link
                to={`/shops/${activeShop.id}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-terracotta-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-terracotta-500"
              >
                Full Storefront
              </Link>
            </div>
          </div>
        </div>

        {/* Store Tab Metadata + Filter Bar */}
        <div className="border-b border-cream-200 bg-cream-50/70 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-charcoal-800">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-terracotta-600" />
                {activeShop.address}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-terracotta-600" />
                {activeShop.openingHours}
              </span>
              {activeShop.onlineDeliveryAvailable && (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                  <Truck className="h-3.5 w-3.5" /> Online Delivery Available
                </span>
              )}
            </div>

            <a
              href={getGoogleMapsUrl(
                activeShop.address,
                activeShop.lat,
                activeShop.lng
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-bold text-terracotta-700 hover:underline"
            >
              Google Maps <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {/* Inside-Store Quick Filters (Category + Sizes) */}
          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-cream-200 pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase text-charcoal-700">
                Category:
              </span>
              {(['All', ...availableCategories] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    categoryFilter === cat
                      ? 'bg-charcoal-900 text-white'
                      : 'bg-white text-charcoal-800 hover:bg-cream-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase text-charcoal-700">
                Size:
              </span>
              {(['All', ...availableSizes] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSizeFilter(sz)}
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                    sizeFilter === sz
                      ? 'bg-terracotta-600 text-white'
                      : 'bg-white text-charcoal-800 hover:bg-cream-200'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Products Grid for Selected Store Tab */}
        <div className="p-5 sm:p-6">
          {filteredProducts.length === 0 ? (
            <p className="py-8 text-center text-sm text-charcoal-700">
              No products match the selected size/category in {activeShop.name}.
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
