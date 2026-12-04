import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  MapPin,
  Phone,
  Search,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';
import { useMarketplace } from '../context/MarketplaceContext';
import { AudienceType, ClothingCategory } from '../types/marketplace';
import { getGoogleMapsUrl } from '../utils/helpers';

export const ShopProfilePage: React.FC = () => {
  const { shopId } = useParams<{ shopId: string }>();
  const {
    state,
    currentUser,
    openVisitStoreModal,
    addReview,
    reportItem,
    notify,
  } = useMarketplace();

  const shop = state.shops.find((s) => s.id === shopId);

  const [searchTerm, setSearchTerm] = useState('');
  const [audienceFilter, setAudienceFilter] = useState<'All' | AudienceType>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ClothingCategory>('All');
  const [collectionTag, setCollectionTag] = useState<
    'All' | 'New Arrivals' | 'Best Sellers' | 'Discounted'
  >('All');

  // Review state
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');

  // Strictly products belonging to THIS shop only
  const shopProducts = useMemo(() => {
    if (!shop) return [];
    return state.products.filter((p) => p.shopId === shop.id && p.isActive);
  }, [state.products, shop]);

  const filteredProducts = useMemo(() => {
    return shopProducts.filter((prod) => {
      if (audienceFilter !== 'All' && prod.audience !== audienceFilter) return false;
      if (categoryFilter !== 'All' && prod.category !== categoryFilter) return false;
      if (collectionTag === 'New Arrivals' && !prod.isNewArrival) return false;
      if (collectionTag === 'Best Sellers' && !prod.isBestSeller) return false;
      if (collectionTag === 'Discounted' && prod.originalPrice <= prod.price) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const match =
          prod.name.toLowerCase().includes(q) ||
          prod.category.toLowerCase().includes(q) ||
          prod.collection.toLowerCase().includes(q) ||
          prod.brand.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [shopProducts, audienceFilter, categoryFilter, collectionTag, searchTerm]);

  const shopReviews = useMemo(
    () =>
      shop
        ? state.reviews.filter((r) => r.targetType === 'shop' && r.targetId === shop.id)
        : [],
    [state.reviews, shop]
  );

  if (!shop) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-bold text-charcoal-900">
          Shop Not Found
        </h1>
        <Link
          to="/shops"
          className="mt-5 inline-block rounded-full bg-terracotta-600 px-6 py-2.5 text-sm font-semibold text-white"
        >
          Back to Local Shops
        </Link>
      </div>
    );
  }

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addReview('shop', shop.id, revRating, revTitle, revComment);
    if (!res.ok) {
      notify(res.error || 'Unable to post review.', 'error');
      return;
    }
    setRevTitle('');
    setRevComment('');
  };

  const verifiedStores = useMemo(
    () => state.shops.filter((s) => s.verificationStatus === 'verified'),
    [state.shops]
  );

  return (
    <div className="bg-cream-50">
      {/* Top Every-Store Tab Switcher */}
      <div className="border-b border-cream-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-6">
          <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-charcoal-700">
            Store Tabs:
          </span>
          {verifiedStores.map((st) => {
            const active = st.id === shop.id;
            return (
              <Link
                key={st.id}
                to={`/shops/${st.id}`}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-terracotta-600 bg-charcoal-900 text-white'
                    : 'border-cream-200 bg-cream-50 text-charcoal-800 hover:border-terracotta-400'
                }`}
              >
                <img
                  src={st.logoUrl}
                  alt={st.name}
                  className="h-4 w-4 rounded-full object-cover"
                />
                <span>{st.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Shop Banner */}
      <div className="relative h-64 bg-charcoal-900 sm:h-80">
        <SmartImage
          src={shop.bannerUrl}
          alt={shop.name}
          className="h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/35 to-transparent" />
      </div>

      {/* Store Header Card */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative -mt-20 rounded-3xl border border-cream-200 bg-white p-6 shadow-xl sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <img
                src={shop.logoUrl}
                alt={shop.name}
                className="h-24 w-24 rounded-2xl border-2 border-cream-200 bg-white object-cover shadow-md"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {shop.verificationStatus === 'verified' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Verified Store
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                      Pending Admin Verification
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full bg-cream-100 px-3 py-1 text-xs font-bold text-charcoal-900">
                    <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
                    {shop.rating.toFixed(1)} ({shop.reviewCount} reviews)
                  </span>
                  <span className="rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold text-charcoal-700">
                    Est. {shop.establishedYear}
                  </span>
                </div>

                <h1 className="mt-2 font-display text-3xl font-bold text-charcoal-900 sm:text-4xl">
                  {shop.name}
                </h1>
                <p className="text-sm font-medium text-terracotta-700">{shop.tagline}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openVisitStoreModal(shop)}
                className="inline-flex items-center gap-2 rounded-full border-2 border-charcoal-900 bg-white px-6 py-3 text-sm font-bold text-charcoal-900 transition hover:bg-charcoal-900 hover:text-white"
              >
                <Store className="h-4 w-4" />
                Visit Store Offline
              </button>
              <a
                href="#shop-catalog"
                className="inline-flex items-center gap-2 rounded-full bg-terracotta-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-terracotta-700"
              >
                Shop Online ({shopProducts.length})
              </a>
            </div>
          </div>

          <p className="mt-5 max-w-4xl text-sm leading-relaxed text-charcoal-700">
            {shop.description}
          </p>

          {/* Store Address, Hours, Contact & Map Card */}
          <div className="mt-6 grid gap-4 rounded-2xl border border-cream-200 bg-cream-50 p-4 text-sm md:grid-cols-4">
            <div className="md:col-span-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-charcoal-800">
                <MapPin className="h-4 w-4 text-terracotta-600" /> Complete Shop Address
              </p>
              <p className="mt-1 text-xs text-charcoal-700">{shop.address}</p>
              <a
                href={getGoogleMapsUrl(shop.address, shop.lat, shop.lng)}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-terracotta-700 hover:underline"
              >
                Open in Google Maps <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-charcoal-800">
                <Clock className="h-4 w-4 text-terracotta-600" /> Opening Hours
              </p>
              <p className="mt-1 text-xs text-charcoal-700">{shop.openingHours}</p>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                {shop.onlineDeliveryAvailable && (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <Truck className="h-3.5 w-3.5" /> Delivery
                  </span>
                )}
                {shop.offlineVisitAvailable && (
                  <span className="inline-flex items-center gap-1 text-terracotta-700">
                    <Store className="h-3.5 w-3.5" /> Store Visit
                  </span>
                )}
              </div>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-charcoal-800">
                <Phone className="h-4 w-4 text-terracotta-600" /> Contact
              </p>
              <p className="mt-1 text-xs font-semibold text-charcoal-900">{shop.phone}</p>
              <p className="text-xs text-charcoal-700">{shop.email}</p>
            </div>
          </div>
        </div>

        {/* Dedicated Shop Catalog (Only this shop's products) */}
        <section id="shop-catalog" className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-charcoal-900">
                Complete Collection at {shop.name}
              </h2>
              <p className="text-xs text-charcoal-700">
                Showing exclusively items stocked by {shop.name} ({shop.city}).
              </p>
            </div>
          </div>

          {/* Store Filters */}
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-cream-200 bg-white p-4">
            <div className="relative min-w-[220px] flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-charcoal-700" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Search inside ${shop.name}...`}
                className="w-full rounded-xl border border-cream-300 bg-cream-50 py-2 pl-9 pr-3 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
              />
            </div>

            <select
              value={audienceFilter}
              onChange={(e) => setAudienceFilter(e.target.value as 'All' | AudienceType)}
              className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm font-medium"
            >
              <option value="All">All (Men, Women, Kids)</option>
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Kids">Kids</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'All' | ClothingCategory)
              }
              className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm font-medium"
            >
              <option value="All">All Categories</option>
              <option value="Ethnic">Ethnic / Traditional</option>
              <option value="Casual">Casual</option>
              <option value="Western">Western</option>
              <option value="Sports">Sports</option>
              <option value="Swimwear">Swimwear &amp; Bikinis</option>
              <option value="Footwear">Footwear</option>
              <option value="Accessories">Accessories</option>
            </select>

            <div className="flex flex-wrap gap-1.5">
              {(['All', 'New Arrivals', 'Best Sellers', 'Discounted'] as const).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setCollectionTag(tag)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    collectionTag === tag
                      ? 'bg-charcoal-900 text-white'
                      : 'bg-cream-100 text-charcoal-800 hover:bg-cream-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-cream-200 bg-white p-10 text-center text-sm text-charcoal-700">
              No products match the selected filter inside {shop.name}.
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        {/* Customer Reviews for Shop */}
        <section className="mt-14 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-bold text-charcoal-900">
              Shopper Reviews for {shop.name}
            </h2>
            <div className="mt-4 space-y-4">
              {shopReviews.length === 0 ? (
                <p className="rounded-2xl border border-cream-200 bg-white p-6 text-sm text-charcoal-700">
                  Be the first customer to review {shop.name}!
                </p>
              ) : (
                shopReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-cream-200 bg-white p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-charcoal-900">{rev.title}</p>
                        <p className="text-xs text-charcoal-700">
                          By {rev.userName} • {new Date(rev.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-cream-100 px-2.5 py-0.5 text-xs font-bold">
                          <Star className="h-3 w-3 fill-gold-500 text-gold-500" />
                          {rev.rating}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            reportItem(
                              'review',
                              rev.id,
                              `Review on ${shop.name} by ${rev.userName}`,
                              'User reported shop review'
                            )
                          }
                          className="text-charcoal-700/60 hover:text-maroon-700"
                          title="Report review"
                        >
                          <Flag className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-charcoal-800">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-cream-200 bg-white p-6">
              <h3 className="font-display text-2xl font-bold text-charcoal-900">
                Leave a Shop Review
              </h3>
              {!currentUser ? (
                <div className="mt-3 text-sm text-charcoal-700">
                  <p>Sign in to share your shopping or store visit experience.</p>
                  <Link
                    to="/login"
                    className="mt-3 inline-block rounded-xl bg-charcoal-900 px-5 py-2 text-xs font-semibold text-white"
                  >
                    Sign In to Review
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-charcoal-800">
                      Rating
                    </label>
                    <select
                      value={revRating}
                      onChange={(e) => setRevRating(Number(e.target.value))}
                      className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                    >
                      <option value={5}>5 Stars — Excellent Store</option>
                      <option value={4}>4 Stars — Very Good</option>
                      <option value={3}>3 Stars — Good</option>
                      <option value={2}>2 Stars — Needs Improvement</option>
                      <option value={1}>1 Star — Poor</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                    placeholder="Headline (e.g. Great fitting & fabric)"
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Share details on staff, collection, or delivery..."
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-terracotta-600 py-2.5 text-sm font-semibold text-white hover:bg-terracotta-700"
                  >
                    Submit Review
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
