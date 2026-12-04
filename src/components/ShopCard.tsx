import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Navigation,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Shop } from '../types/marketplace';
import { calculateDistanceKm } from '../utils/helpers';
import { SmartImage } from './SmartImage';

interface ShopCardProps {
  shop: Shop;
  layout?: 'grid' | 'list';
}

export const ShopCard: React.FC<ShopCardProps> = ({ shop, layout = 'grid' }) => {
  const { state, userCoords, openVisitStoreModal } = useMarketplace();
  const productCount = state.products.filter(
    (p) => p.shopId === shop.id && p.isActive
  ).length;
  const collectionsCount = new Set(
    state.products.filter((p) => p.shopId === shop.id).map((p) => p.collection)
  ).size;

  const distanceKm = userCoords
    ? calculateDistanceKm(userCoords.lat, userCoords.lng, shop.lat, shop.lng)
    : null;

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-cream-200 bg-white transition duration-300 hover:shadow-lg ${
        layout === 'list' ? 'flex flex-col md:flex-row' : 'flex flex-col'
      }`}
    >
      {/* Banner + Logo */}
      <div
        className={`relative bg-cream-100 ${
          layout === 'list' ? 'h-52 md:h-auto md:w-72 md:shrink-0' : 'h-44'
        }`}
      >
        <Link to={`/shops/${shop.id}`} className="block h-full w-full">
          <SmartImage
            src={shop.bannerUrl}
            alt={shop.name}
            className="h-full w-full object-cover"
          />
        </Link>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {shop.verificationStatus === 'verified' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-emerald-800 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Verified Local Shop
            </span>
          )}
          {distanceKm !== null && (
            <span className="inline-flex items-center gap-1 rounded-full bg-charcoal-900/90 px-2.5 py-1 text-[11px] font-semibold text-white">
              <Navigation className="h-3 w-3 text-terracotta-200" />
              {distanceKm} km away
            </span>
          )}
        </div>

        <img
          src={shop.logoUrl}
          alt={`${shop.name} logo`}
          className="absolute -bottom-6 left-4 h-14 w-14 rounded-xl border-2 border-white bg-white object-cover shadow-md"
        />
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5 pt-8">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link
              to={`/shops/${shop.id}`}
              className="font-display text-2xl font-bold text-charcoal-900 hover:text-terracotta-600"
            >
              {shop.name}
            </Link>
            <p className="text-xs font-medium text-terracotta-700">{shop.tagline}</p>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-cream-100 px-2.5 py-1 text-xs font-bold text-charcoal-900">
            <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
            <span>{shop.rating.toFixed(1)}</span>
            <span className="font-normal text-charcoal-700">({shop.reviewCount})</span>
          </div>
        </div>

        <p className="mt-2.5 flex items-start gap-1.5 text-xs text-charcoal-700">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-terracotta-600" />
          <span>{shop.address}</span>
        </p>

        <p className="mt-1 flex items-center gap-1.5 text-xs text-charcoal-700">
          <Clock className="h-3.5 w-3.5 shrink-0 text-charcoal-700" />
          <span>{shop.openingHours}</span>
        </p>

        {/* Categories & Audiences */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {shop.audiences.map((aud) => (
            <span
              key={aud}
              className="rounded-md bg-maroon-700/10 px-2 py-0.5 text-[11px] font-semibold text-maroon-700"
            >
              {aud}
            </span>
          ))}
          {shop.categories.map((cat) => (
            <span
              key={cat}
              className="rounded-md bg-cream-100 px-2 py-0.5 text-[11px] font-medium text-charcoal-800"
            >
              {cat}
            </span>
          ))}
        </div>

        {/* Metrics & Delivery Badges */}
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-cream-200 pt-3 text-xs text-charcoal-700">
          <span className="font-semibold text-charcoal-900">
            {productCount} Products • {collectionsCount} Collections
          </span>
          <span className="text-charcoal-700/60">•</span>
          <span>{shop.priceTier}</span>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] font-semibold">
          {shop.onlineDeliveryAvailable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-800">
              <Truck className="h-3.5 w-3.5" /> Online Delivery
            </span>
          )}
          {shop.offlineVisitAvailable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-50 px-2.5 py-1 text-terracotta-800">
              <Store className="h-3.5 w-3.5" /> Offline Store Visit
            </span>
          )}
        </div>

        <div className="mt-auto flex gap-2.5 pt-4">
          <Link
            to={`/shops/${shop.id}`}
            className="flex-1 rounded-xl bg-charcoal-900 px-4 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-terracotta-600"
          >
            Explore Store Collection
          </Link>
          <button
            type="button"
            onClick={() => openVisitStoreModal(shop)}
            className="rounded-xl border border-cream-300 bg-cream-50 px-4 py-2.5 text-xs font-semibold text-charcoal-900 transition hover:border-terracotta-500 hover:bg-terracotta-50"
          >
            Visit Store
          </button>
        </div>
      </div>
    </div>
  );
};
