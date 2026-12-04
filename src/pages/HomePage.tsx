import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  Truck,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ShopCard } from '../components/ShopCard';
import { SmartImage } from '../components/SmartImage';
import { StoreExplorerTabs } from '../components/StoreExplorerTabs';
import { useMarketplace } from '../context/MarketplaceContext';

export const HomePage: React.FC = () => {
  const { state, availableCities, setSelectedCity, notify } = useMarketplace();

  const activeBanner = state.banners.find((b) => b.isActive) ?? state.banners[0];

  const verifiedShops = state.shops.filter(
    (s) =>
      s.verificationStatus === 'verified' &&
      (state.selectedCity === 'All Cities' ||
        s.city.toLowerCase() === state.selectedCity.toLowerCase())
  );

  // Fallback to all verified shops if selected city has none yet
  const shopsToDisplay =
    verifiedShops.length > 0
      ? verifiedShops
      : state.shops.filter((s) => s.verificationStatus === 'verified');

  const cityShopIds = new Set(shopsToDisplay.map((s) => s.id));
  const cityProducts = state.products.filter(
    (p) => p.isActive && cityShopIds.has(p.shopId)
  );

  const trendingProducts = cityProducts.filter((p) => p.isTrending).slice(0, 4);
  const newArrivals = cityProducts.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = cityProducts.filter((p) => p.isBestSeller).slice(0, 4);
  const seasonalOffers = cityProducts.filter((p) => p.isSeasonalOffer).slice(0, 4);
  const featuredShops = shopsToDisplay.filter((s) => s.isFeatured).slice(0, 3);

  const categoryTiles = [
    {
      label: "Men's Fashion",
      sub: 'Kurtas, Shirts, Blazers & Denims',
      link: '/products?audience=Men',
      img: 'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=600&q=80',
    },
    {
      label: "Women's Boutique",
      sub: 'Sarees, Chanderi Sets & Western',
      link: '/products?audience=Women',
      img: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=600&q=80',
    },
    {
      label: 'Kids & Juniors',
      sub: 'Ethnic Sets, Casuals & Playwear',
      link: '/products?audience=Kids',
      img: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=600&q=80',
    },
    {
      label: 'Sports & Active',
      sub: 'Gym Co-ords, Tracksuits & Jerseys',
      link: '/products?category=Sports',
      img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80',
    },
    {
      label: 'Footwear Craft',
      sub: 'Juttis, Kolhapuris & Sneakers',
      link: '/products?category=Footwear',
      img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
    },
    {
      label: 'Ethnic & Festive',
      sub: 'Handloom, Chikankari & Trousseau',
      link: '/products?category=Ethnic',
      img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
    },
    {
      label: 'Swimwear & Bikinis',
      sub: 'All Bikini Styles (XS–XXL)',
      link: '/products?category=Swimwear',
      img: 'https://images.unsplash.com/photo-1590439471364-192aa70c0b53?auto=format&fit=crop&w=600&q=80',
    },
  ];

  const copyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    notify(`Coupon "${code}" copied! Apply it at checkout.`, 'success');
  };

  return (
    <div className="bg-cream-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-charcoal-950 text-cream-50">
        <div className="absolute inset-0 opacity-35">
          <SmartImage
            src={activeBanner.imageUrl}
            alt="VASTRA Local Fashion Marketplace"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal-950 via-charcoal-950/85 to-charcoal-950/40" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-terracotta-500/40 bg-terracotta-600/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-terracotta-200">
              <Sparkles className="h-3.5 w-3.5" />
              {activeBanner.badge}
            </span>

            <h1 className="mt-5 font-display text-4xl font-bold leading-tight text-white sm:text-6xl">
              {activeBanner.headline}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream-200/90 sm:text-lg">
              {activeBanner.subtext}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/shops"
                className="inline-flex items-center gap-2 rounded-full bg-terracotta-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-terracotta-500"
              >
                <Store className="h-4 w-4" />
                Explore Local Shops
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full border border-cream-200/50 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white hover:text-charcoal-900"
              >
                Shop Collections
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Multi-City Quick Selector */}
            <div className="mt-10 border-t border-white/15 pt-6">
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cream-300">
                <MapPin className="h-3.5 w-3.5 text-terracotta-500" />
                Browse Across Indian Cities (Currently: {state.selectedCity})
              </p>
              <div className="flex flex-wrap gap-2">
                {availableCities.slice(0, 9).map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedCity(city)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      state.selectedCity === city
                        ? 'bg-cream-50 text-charcoal-900'
                        : 'border border-white/20 bg-white/5 text-cream-200 hover:border-terracotta-400 hover:text-white'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Editorial Card */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4 pt-8">
                <div className="overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
                  <SmartImage
                    src="https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=600&q=80"
                    alt="Ethnic Wear"
                    className="h-56 w-full object-cover"
                  />
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                  <p className="text-xs font-semibold uppercase tracking-wider text-terracotta-200">
                    Online + Offline
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-white">
                    Reserve &amp; Try at Store
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="rounded-2xl border border-white/15 bg-maroon-800/80 p-4 backdrop-blur-md">
                  <p className="text-2xl font-bold text-white">
                    {state.shops.filter((s) => s.verificationStatus === 'verified').length}+
                    Shops
                  </p>
                  <p className="text-xs text-cream-200">
                    Across Delhi, Jaipur, Mumbai, Bengaluru, Ahmedabad, Pune &amp; more
                  </p>
                </div>
                <div className="overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
                  <SmartImage
                    src="https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=600&q=80"
                    alt="Menswear Kurtas"
                    className="h-64 w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Audience & Category */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-terracotta-700">
              For Everyone in the Family
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-charcoal-900 sm:text-4xl">
              Explore Every Style &amp; Category
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-terracotta-700 hover:underline"
          >
            View All Clothing <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-7">
          {categoryTiles.map((tile) => (
            <Link
              key={tile.label}
              to={tile.link}
              className="group relative overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="aspect-[3/4] overflow-hidden bg-cream-100">
                <SmartImage
                  src={tile.img}
                  alt={tile.label}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/85 via-charcoal-950/20 to-transparent" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-3.5 text-white">
                <p className="font-display text-lg font-bold leading-tight">{tile.label}</p>
                <p className="mt-0.5 text-[11px] text-cream-200">{tile.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Dedicated Tab Per Store */}
      <StoreExplorerTabs respectSelectedCity />

      {/* Featured Clothing Stores */}
      <section className="border-y border-cream-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-terracotta-700">
                Verified Neighborhood Storefronts
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-charcoal-900 sm:text-4xl">
                Featured Clothing Stores{' '}
                {state.selectedCity !== 'All Cities' ? `in ${state.selectedCity}` : 'Across India'}
              </h2>
            </div>
            <Link
              to="/shops"
              className="inline-flex items-center gap-1.5 rounded-full border border-charcoal-900 px-5 py-2 text-xs font-bold text-charcoal-900 transition hover:bg-charcoal-900 hover:text-white"
            >
              Browse All Local Shops <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {(featuredShops.length > 0 ? featuredShops : shopsToDisplay.slice(0, 3)).map(
              (shop) => (
                <ShopCard key={shop.id} shop={shop} />
              )
            )}
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-terracotta-700">
              Most Viewed Locally
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-charcoal-900 sm:text-4xl">
              Trending From Local Shops
            </h2>
          </div>
          <Link
            to="/products?sort=popular"
            className="inline-flex items-center gap-1 text-sm font-semibold text-terracotta-700 hover:underline"
          >
            See All Trending <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(trendingProducts.length > 0 ? trendingProducts : cityProducts.slice(0, 4)).map(
            (prod) => (
              <ProductCard key={prod.id} product={prod} />
            )
          )}
        </div>
      </section>

      {/* Special Offers & Seasonal Coupons */}
      <section className="bg-gradient-to-br from-maroon-800 via-maroon-700 to-terracotta-700 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cream-100">
                <Tag className="h-3.5 w-3.5" /> Seasonal Collections &amp; Offers
              </span>
              <h2 className="mt-3 font-display text-4xl font-bold">
                Festive Heritage &amp; Everyday Savings
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-cream-200">
                Apply neighborhood marketplace coupons on online orders or reserve your festive wardrobe for an in-store fitting.
              </p>

              <div className="mt-6 space-y-3">
                {state.coupons.map((coupon) => (
                  <div
                    key={coupon.code}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-sm"
                  >
                    <div>
                      <p className="font-mono text-sm font-bold text-white">{coupon.code}</p>
                      <p className="text-xs text-cream-200">{coupon.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyCoupon(coupon.code)}
                      className="shrink-0 rounded-xl bg-white px-3.5 py-1.5 text-xs font-bold text-maroon-800 transition hover:bg-cream-100"
                    >
                      Copy Code
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {(seasonalOffers.length > 0 ? seasonalOffers : cityProducts.slice(0, 2))
                .slice(0, 2)
                .map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-terracotta-700">
              Fresh on Local Racks
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-charcoal-900 sm:text-4xl">
              New Arrivals &amp; Latest Collections
            </h2>
          </div>
          <Link
            to="/products?sort=newest"
            className="inline-flex items-center gap-1 text-sm font-semibold text-terracotta-700 hover:underline"
          >
            Explore New Arrivals <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(newArrivals.length > 0 ? newArrivals : cityProducts.slice(0, 4)).map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="border-t border-cream-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-terracotta-700">
                Customer Favorites
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-charcoal-900 sm:text-4xl">
                Best-Selling Local Picks
              </h2>
            </div>
            <Link
              to="/products?sort=rating"
              className="inline-flex items-center gap-1 text-sm font-semibold text-terracotta-700 hover:underline"
            >
              View Top Rated <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(bestSellers.length > 0 ? bestSellers : cityProducts.slice(0, 4)).map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </div>
      </section>

      {/* Why Shop Locally */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-terracotta-700">
            The VASTRA Promise
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold text-charcoal-900 sm:text-4xl">
            Why Shop From Local Clothing Stores?
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Store,
              title: 'Try Offline Before You Buy',
              desc: 'Reserve size & color online, walk into the nearby shop for trial & alteration, and pay in person.',
            },
            {
              icon: Truck,
              title: 'Same-Day Local Delivery',
              desc: 'Because garments ship from stores within your city, deliveries arrive in hours—not days.',
            },
            {
              icon: CheckCircle2,
              title: 'Verified Shopkeepers',
              desc: 'Every local store is reviewed before going live, showing genuine store hours, address, and inventory.',
            },
            {
              icon: Award,
              title: 'Empower Local Artisans',
              desc: 'Every purchase directly supports neighborhood family tailors, weavers, and independent boutiques.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-cream-200 bg-white p-6 shadow-sm"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-terracotta-50 text-terracotta-700">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-charcoal-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-700">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Seller CTA Banner */}
        <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-cream-300 bg-cream-200/60 p-8 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-maroon-700">
              <ShieldCheck className="h-4 w-4" /> For Local Shop Owners &amp; Boutiques
            </span>
            <h3 className="mt-1 font-display text-3xl font-bold text-charcoal-900">
              Bring Your Clothing Dukaan Online in Minutes
            </h3>
            <p className="mt-1 max-w-xl text-sm text-charcoal-700">
              Get your own dedicated storefront page, manage Men/Women/Kids &amp; Footwear inventory, and accept both online orders and store pickup reservations.
            </p>
          </div>
          <Link
            to="/seller/register"
            className="shrink-0 rounded-full bg-maroon-700 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-maroon-800"
          >
            Register Your Shop →
          </Link>
        </div>
      </section>
    </div>
  );
};
