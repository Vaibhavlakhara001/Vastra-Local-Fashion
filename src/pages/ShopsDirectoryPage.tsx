import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  LayoutGrid,
  List,
  Map as MapIcon,
  MapPin,
  Navigation,
  Search,
  Star,
  Store,
} from 'lucide-react';
import { ShopCard } from '../components/ShopCard';
import { StoreExplorerTabs } from '../components/StoreExplorerTabs';
import { useMarketplace } from '../context/MarketplaceContext';
import { ClothingCategory } from '../types/marketplace';
import { calculateDistanceKm, getGoogleMapsUrl } from '../utils/helpers';

const CATEGORIES: ClothingCategory[] = [
  'Ethnic',
  'Casual',
  'Western',
  'Sports',
  'Swimwear',
  'Footwear',
  'Accessories',
];

export const ShopsDirectoryPage: React.FC = () => {
  const {
    state,
    availableCities,
    setSelectedCity,
    userCoords,
    requestUserLocation,
    openVisitStoreModal,
  } = useMarketplace();

  const [query, setQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [pincodeFilter, setPincodeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [priceTier, setPriceTier] = useState<string>('All');
  const [minRating, setMinRating] = useState<number>(0);
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map' | 'tabs'>('tabs');
  const [selectedMapShopId, setSelectedMapShopId] = useState<string | null>(null);

  const verifiedShops = useMemo(
    () => state.shops.filter((s) => s.verificationStatus === 'verified'),
    [state.shops]
  );

  const filteredShops = useMemo(() => {
    return verifiedShops.filter((shop) => {
      if (
        state.selectedCity !== 'All Cities' &&
        shop.city.toLowerCase() !== state.selectedCity.toLowerCase()
      ) {
        return false;
      }
      if (query.trim()) {
        const q = query.toLowerCase();
        const matches =
          shop.name.toLowerCase().includes(q) ||
          shop.city.toLowerCase().includes(q) ||
          shop.area.toLowerCase().includes(q) ||
          shop.pincode.includes(q) ||
          shop.categories.some((c) => c.toLowerCase().includes(q));
        if (!matches) return false;
      }
      if (
        areaFilter.trim() &&
        !shop.area.toLowerCase().includes(areaFilter.trim().toLowerCase())
      ) {
        return false;
      }
      if (pincodeFilter.trim() && !shop.pincode.includes(pincodeFilter.trim())) {
        return false;
      }
      if (
        categoryFilter !== 'All' &&
        !shop.categories.includes(categoryFilter as ClothingCategory)
      ) {
        return false;
      }
      if (priceTier !== 'All' && shop.priceTier !== priceTier) {
        return false;
      }
      if (shop.rating < minRating) {
        return false;
      }
      if (onlineOnly && !shop.onlineDeliveryAvailable) {
        return false;
      }
      return true;
    });
  }, [
    verifiedShops,
    state.selectedCity,
    query,
    areaFilter,
    pincodeFilter,
    categoryFilter,
    priceTier,
    minRating,
    onlineOnly,
  ]);

  const activeMapShop =
    filteredShops.find((s) => s.id === selectedMapShopId) ?? filteredShops[0] ?? null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-cream-200 pb-6 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-terracotta-700">
            Local Clothing Directory
          </span>
          <h1 className="mt-1 font-display text-4xl font-bold text-charcoal-900">
            Explore Local Clothing Shops
          </h1>
          <p className="mt-1 text-sm text-charcoal-700">
            Discover verified boutiques, garment emporiums, sports stores, and footwear shops across India.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={requestUserLocation}
            className="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-white px-4 py-2 text-xs font-semibold text-charcoal-900 transition hover:border-terracotta-500"
          >
            <Navigation className="h-3.5 w-3.5 text-terracotta-600" />
            {userCoords ? 'GPS Distance Active' : 'Enable Near-Me Distance'}
          </button>

          <div className="inline-flex rounded-full border border-cream-300 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('tabs')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'tabs'
                  ? 'bg-terracotta-600 text-white'
                  : 'text-charcoal-700 hover:text-charcoal-900'
              }`}
            >
              <Store className="h-3.5 w-3.5" /> Store Tabs
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'grid'
                  ? 'bg-charcoal-900 text-white'
                  : 'text-charcoal-700 hover:text-charcoal-900'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'list'
                  ? 'bg-charcoal-900 text-white'
                  : 'text-charcoal-700 hover:text-charcoal-900'
              }`}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'map'
                  ? 'bg-charcoal-900 text-white'
                  : 'text-charcoal-700 hover:text-charcoal-900'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" /> Map
            </button>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="mt-6 rounded-2xl border border-cream-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-charcoal-700" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search shop name, area, PIN..."
              className="w-full rounded-xl border border-cream-300 bg-cream-50 py-2 pl-9 pr-3 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={state.selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm font-medium"
          >
            {availableCities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            placeholder="Area (e.g. Johari Bazaar)"
            className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
          />

          <input
            type="text"
            value={pincodeFilter}
            onChange={(e) => setPincodeFilter(e.target.value)}
            placeholder="PIN Code (e.g. 110001)"
            className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
          />

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm font-medium"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={priceTier}
              onChange={(e) => setPriceTier(e.target.value)}
              className="rounded-lg border border-cream-300 bg-cream-50 px-2.5 py-1.5 font-medium"
            >
              <option value="All">All Price Ranges</option>
              <option value="Budget">Budget</option>
              <option value="Mid-Range">Mid-Range</option>
              <option value="Premium">Premium</option>
            </select>

            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="rounded-lg border border-cream-300 bg-cream-50 px-2.5 py-1.5 font-medium"
            >
              <option value={0}>Any Rating</option>
              <option value={4}>4.0+ Stars</option>
              <option value={4.5}>4.5+ Stars</option>
              <option value={4.8}>4.8+ Stars</option>
            </select>

            <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-charcoal-800">
              <input
                type="checkbox"
                checked={onlineOnly}
                onChange={(e) => setOnlineOnly(e.target.checked)}
                className="rounded accent-terracotta-600"
              />
              Online Delivery Available
            </label>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-semibold text-charcoal-700">
              Showing {filteredShops.length} shop{filteredShops.length === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setAreaFilter('');
                setPincodeFilter('');
                setCategoryFilter('All');
                setPriceTier('All');
                setMinRating(0);
                setOnlineOnly(false);
                setSelectedCity('All Cities');
              }}
              className="font-semibold text-terracotta-700 hover:underline"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results View */}
      {filteredShops.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-cream-200 bg-white p-12 text-center">
          <p className="font-display text-2xl font-bold text-charcoal-900">
            No matching clothing shops found
          </p>
          <p className="mt-1 text-sm text-charcoal-700">
            Try switching to &ldquo;All Cities&rdquo; or clearing your PIN code/category filters.
          </p>
          <button
            type="button"
            onClick={() => setSelectedCity('All Cities')}
            className="mt-4 rounded-full bg-terracotta-600 px-6 py-2.5 text-xs font-bold text-white"
          >
            Show Shops Across All Cities
          </button>
        </div>
      ) : viewMode === 'tabs' ? (
        <div className="-mx-4 sm:-mx-6">
          <StoreExplorerTabs
            title="Every Store in Its Own Tab"
            subtitle="Switch between every local clothing shop tab below to inspect its collection, sizes, and store visit options."
            respectSelectedCity
          />
        </div>
      ) : viewMode === 'map' ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Interactive City Store Map Canvas */}
          <div className="rounded-3xl border border-cream-300 bg-cream-100 p-5 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-charcoal-800">
                Interactive Physical Store Locator ({filteredShops.length} Pins)
              </span>
              <span className="text-xs text-charcoal-700">
                Click any store pin to inspect directions
              </span>
            </div>

            <div className="relative h-[430px] overflow-hidden rounded-2xl border border-cream-300 bg-[#F4EFE4] p-4">
              {/* Decorative subtle grid map */}
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #D8CBB3 1px, transparent 1px), linear-gradient(to bottom, #D8CBB3 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />
              {/* India geo projection normalized bounding box: lat 8..34, lng 68..90 */}
              {filteredShops.map((shop) => {
                const xPct = Math.min(92, Math.max(8, ((shop.lng - 68) / 22) * 100));
                const yPct = Math.min(90, Math.max(10, ((34 - shop.lat) / 26) * 100));
                const isSelected = activeMapShop?.id === shop.id;

                return (
                  <button
                    key={shop.id}
                    type="button"
                    onClick={() => setSelectedMapShopId(shop.id)}
                    style={{ left: `${xPct}%`, top: `${yPct}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 transform rounded-full px-2.5 py-1 text-[11px] font-bold shadow-md transition ${
                      isSelected
                        ? 'z-20 scale-110 bg-maroon-700 text-white ring-4 ring-terracotta-200'
                        : 'z-10 bg-white text-charcoal-900 hover:bg-terracotta-600 hover:text-white'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {shop.city} • {shop.name.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeMapShop && (
              <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-cream-200 bg-white p-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-2xl font-bold text-charcoal-900">
                    {activeMapShop.name}
                  </h3>
                  <p className="text-xs text-charcoal-700">{activeMapShop.address}</p>
                  <p className="mt-1 text-xs font-semibold text-terracotta-700">
                    {activeMapShop.openingHours} • ★ {activeMapShop.rating.toFixed(1)}
                    {userCoords &&
                      ` • ${calculateDistanceKm(
                        userCoords.lat,
                        userCoords.lng,
                        activeMapShop.lat,
                        activeMapShop.lng
                      )} km away`}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <a
                    href={getGoogleMapsUrl(
                      activeMapShop.address,
                      activeMapShop.lat,
                      activeMapShop.lng
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-cream-300 px-3.5 py-2 text-xs font-semibold text-charcoal-900 hover:bg-cream-100"
                  >
                    Google Maps <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    to={`/shops/${activeMapShop.id}`}
                    className="rounded-xl bg-terracotta-600 px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-700"
                  >
                    Open Shop
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Side List */}
          <div className="max-h-[580px] space-y-3 overflow-y-auto lg:col-span-5">
            {filteredShops.map((shop) => (
              <div
                key={shop.id}
                onClick={() => setSelectedMapShopId(shop.id)}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  activeMapShop?.id === shop.id
                    ? 'border-terracotta-600 bg-terracotta-50/40'
                    : 'border-cream-200 bg-white hover:border-cream-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-display text-xl font-bold text-charcoal-900">
                      {shop.name}
                    </h4>
                    <p className="text-xs text-charcoal-700">
                      {shop.area}, {shop.city} ({shop.pincode})
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold">
                    <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
                    {shop.rating.toFixed(1)}
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  <Link
                    to={`/shops/${shop.id}`}
                    className="rounded-lg bg-charcoal-900 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    View Collection
                  </Link>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openVisitStoreModal(shop);
                    }}
                    className="rounded-lg border border-cream-300 px-3 py-1.5 text-xs font-semibold text-charcoal-900"
                  >
                    Visit / Reserve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div
          className={`mt-6 ${
            viewMode === 'grid'
              ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3'
              : 'flex flex-col gap-5'
          }`}
        >
          {filteredShops.map((shop) => (
            <ShopCard key={shop.id} shop={shop} layout={viewMode} />
          ))}
        </div>
      )}
    </div>
  );
};
