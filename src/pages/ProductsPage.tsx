import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, SlidersHorizontal } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useMarketplace } from '../context/MarketplaceContext';
import { AudienceType, ClothingCategory } from '../types/marketplace';
import { getProductTotalStock } from '../utils/helpers';

const AUDIENCES: AudienceType[] = ['Men', 'Women', 'Kids'];
const CATEGORIES: ClothingCategory[] = [
  'Ethnic',
  'Casual',
  'Western',
  'Sports',
  'Swimwear',
  'Footwear',
  'Accessories',
];
const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size', '6', '7', '8', '9', '10', '4-5Y', '6-7Y', '8-9Y'];

export const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { state, availableCities, setSelectedCity } = useMarketplace();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [audience, setAudience] = useState<string>(searchParams.get('audience') || 'All');
  const [category, setCategory] = useState<string>(searchParams.get('category') || 'All');
  const [sizeFilter, setSizeFilter] = useState<string>('All');
  const [colorFilter, setColorFilter] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<number>(8000);
  const [minRating, setMinRating] = useState<number>(0);
  const [deliveryOnly, setDeliveryOnly] = useState(false);
  const [pickupOnly, setPickupOnly] = useState(false);
  const [sortBy, setSortBy] = useState<string>(searchParams.get('sort') || 'popular');

  useEffect(() => {
    const q = searchParams.get('q');
    const aud = searchParams.get('audience');
    const cat = searchParams.get('category');
    const srt = searchParams.get('sort');
    if (q !== null) setQuery(q);
    if (aud) setAudience(aud);
    if (cat) setCategory(cat);
    if (srt) setSortBy(srt);
  }, [searchParams]);

  const verifiedShopMap = useMemo(() => {
    const map = new Map<string, (typeof state.shops)[number]>();
    state.shops
      .filter((s) => s.verificationStatus === 'verified')
      .forEach((s) => map.set(s.id, s));
    return map;
  }, [state.shops]);

  const filteredProducts = useMemo(() => {
    const list = state.products.filter((prod) => {
      if (!prod.isActive) return false;
      const shop = verifiedShopMap.get(prod.shopId);
      if (!shop) return false;

      if (
        state.selectedCity !== 'All Cities' &&
        shop.city.toLowerCase() !== state.selectedCity.toLowerCase()
      ) {
        return false;
      }

      if (audience !== 'All' && prod.audience !== audience) return false;
      if (category !== 'All' && prod.category !== category) return false;

      if (sizeFilter !== 'All') {
        if (!prod.sizes.includes(sizeFilter) || (prod.stockBySize[sizeFilter] ?? 0) <= 0) {
          return false;
        }
      }

      if (colorFilter.trim()) {
        const cf = colorFilter.trim().toLowerCase();
        if (!prod.colors.some((c) => c.name.toLowerCase().includes(cf))) return false;
      }

      if (prod.price > maxPrice) return false;
      if (prod.rating < minRating) return false;
      if (deliveryOnly && !prod.onlineDeliveryAvailable) return false;
      if (pickupOnly && !prod.storePickupAvailable) return false;

      if (query.trim()) {
        const tokens = query
          .toLowerCase()
          .replace('near me', '')
          .trim()
          .split(/\s+/)
          .filter(Boolean);
        const haystack = [
          prod.name,
          prod.brand,
          prod.category,
          prod.audience,
          prod.collection,
          prod.description,
          ...prod.colors.map((c) => c.name),
          shop.name,
          shop.city,
          shop.area,
          shop.pincode,
        ]
          .join(' ')
          .toLowerCase();

        if (!tokens.every((t) => haystack.includes(t))) return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'newest')
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    else sorted.sort((a, b) => b.reviewCount - a.reviewCount);

    return sorted;
  }, [
    state.products,
    verifiedShopMap,
    state.selectedCity,
    audience,
    category,
    sizeFilter,
    colorFilter,
    maxPrice,
    minRating,
    deliveryOnly,
    pickupOnly,
    query,
    sortBy,
  ]);

  const resetAll = () => {
    setQuery('');
    setAudience('All');
    setCategory('All');
    setSizeFilter('All');
    setColorFilter('');
    setMaxPrice(8000);
    setMinRating(0);
    setDeliveryOnly(false);
    setPickupOnly(false);
    setSortBy('popular');
    setSelectedCity('All Cities');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-cream-200 pb-6 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-terracotta-700">
            All Collections
          </span>
          <h1 className="mt-1 font-display text-4xl font-bold text-charcoal-900">
            Shop Local Clothing &amp; Footwear
          </h1>
          <p className="mt-1 text-sm text-charcoal-700">
            Try searching &ldquo;black kurta&rdquo;, &ldquo;sneakers&rdquo;, &ldquo;Jaipur&rdquo;, or &ldquo;kids&rdquo; across verified stores.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <SlidersHorizontal className="h-4 w-4 text-charcoal-700" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-sm font-semibold"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="newest">Sort: Newest Arrivals</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <aside className="space-y-5 rounded-3xl border border-cream-200 bg-white p-5 lg:col-span-3 lg:self-start">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-charcoal-900">
              <Filter className="h-4 w-4 text-terracotta-600" /> Filters
            </h2>
            <button
              type="button"
              onClick={resetAll}
              className="text-xs font-semibold text-terracotta-700 hover:underline"
            >
              Clear All
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-charcoal-700" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search items, brand, shop..."
              className="w-full rounded-xl border border-cream-300 bg-cream-50 py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-800">
              City
            </label>
            <select
              value={state.selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm font-medium"
            >
              {availableCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-800">
              For Whom
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(['All', ...AUDIENCES] as const).map((aud) => (
                <button
                  key={aud}
                  type="button"
                  onClick={() => setAudience(aud)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    audience === aud
                      ? 'bg-charcoal-900 text-white'
                      : 'bg-cream-100 text-charcoal-800 hover:bg-cream-200'
                  }`}
                >
                  {aud}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-800">
              Clothing Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(['All', ...CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    category === cat
                      ? 'bg-terracotta-600 text-white'
                      : 'bg-cream-100 text-charcoal-800 hover:bg-cream-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-800">
              Size (In-Stock)
            </label>
            <select
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
            >
              <option value="All">All Sizes</option>
              {ALL_SIZES.map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-800">
              Color Keyword
            </label>
            <input
              type="text"
              value={colorFilter}
              onChange={(e) => setColorFilter(e.target.value)}
              placeholder="e.g. Black, Maroon, Cream"
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-bold uppercase text-charcoal-800">
              <span>Max Price</span>
              <span className="text-terracotta-700">₹{maxPrice.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min={500}
              max={8000}
              step={250}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-terracotta-600"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-800">
              Minimum Rating
            </label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
            >
              <option value={0}>Any Rating</option>
              <option value={4}>4.0+ Stars</option>
              <option value={4.5}>4.5+ Stars</option>
              <option value={4.8}>4.8+ Stars</option>
            </select>
          </div>

          <div className="space-y-2 border-t border-cream-200 pt-3 text-xs font-medium">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={deliveryOnly}
                onChange={(e) => setDeliveryOnly(e.target.checked)}
                className="accent-terracotta-600"
              />
              Available for Online Delivery
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={pickupOnly}
                onChange={(e) => setPickupOnly(e.target.checked)}
                className="accent-terracotta-600"
              />
              Available at Store (Pickup)
            </label>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="mb-4 flex items-center justify-between text-xs text-charcoal-700">
            <span>
              Found <strong>{filteredProducts.length}</strong> items
              {state.selectedCity !== 'All Cities' ? ` in ${state.selectedCity}` : ' across India'}
            </span>
            <span>
              Total Stock Units:{' '}
              {filteredProducts.reduce(
                (acc, p) => acc + getProductTotalStock(p.stockBySize),
                0
              )}
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl border border-cream-200 bg-white p-12 text-center">
              <p className="font-display text-2xl font-bold text-charcoal-900">
                No matching items found
              </p>
              <p className="mt-1 text-sm text-charcoal-700">
                Try switching to &ldquo;All Cities&rdquo; or broadening your size/category filters.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-4 rounded-full bg-terracotta-600 px-6 py-2.5 text-xs font-bold text-white"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
