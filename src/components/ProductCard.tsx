import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, ShoppingBag, Star, Store, Truck } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Product } from '../types/marketplace';
import { formatINR, getDiscountPercent, getProductTotalStock } from '../utils/helpers';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    state,
    activeWishlist,
    toggleWishlist,
    addToCart,
    openVisitStoreModal,
  } = useMarketplace();

  const shop = state.shops.find((s) => s.id === product.shopId);
  const isWishlisted = activeWishlist.includes(product.id);
  const discount = getDiscountPercent(product.originalPrice, product.price);
  const totalStock = getProductTotalStock(product.stockBySize);
  const firstAvailableSize =
    product.sizes.find((sz) => (product.stockBySize[sz] ?? 0) > 0) || product.sizes[0];
  const firstColor = product.colors[0]?.name || 'Default';

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-cream-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Image */}
      <div className="relative aspect-[4/5] overflow-hidden bg-cream-100">
        <Link to={`/products/${product.id}`} className="block h-full w-full">
          <SmartImage
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-maroon-700 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              {discount}% OFF
            </span>
          )}
          {totalStock === 0 && (
            <span className="rounded-full bg-charcoal-900 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Out of Stock
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition ${
            isWishlisted
              ? 'bg-maroon-600 text-white'
              : 'bg-white/90 text-charcoal-800 hover:bg-white hover:text-maroon-600'
          }`}
          aria-label="Save to wishlist"
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Availability pill */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex flex-wrap gap-1">
          {product.storePickupAvailable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-charcoal-900 shadow-sm">
              <Store className="h-3 w-3 text-terracotta-600" />
              At Store
            </span>
          )}
          {product.onlineDeliveryAvailable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-charcoal-900/90 px-2 py-0.5 text-[10px] font-semibold text-cream-50 shadow-sm">
              <Truck className="h-3 w-3 text-terracotta-200" />
              Online Delivery
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-terracotta-700">
          <span>
            {product.audience} • {product.category}
          </span>
          <span className="inline-flex items-center gap-0.5 text-charcoal-800">
            <Star className="h-3 w-3 fill-gold-500 text-gold-500" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="line-clamp-2 text-sm font-bold text-charcoal-900 transition hover:text-terracotta-600"
        >
          {product.name}
        </Link>

        {/* Actual Shop Name & Location */}
        {shop && (
          <Link
            to={`/shops/${shop.id}`}
            className="mt-1.5 flex items-center gap-1 text-xs text-charcoal-700 hover:text-terracotta-600"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-terracotta-600" />
            <span className="truncate font-medium">
              {shop.name} • {shop.area}, {shop.city}
            </span>
          </Link>
        )}

        {/* Sizes preview */}
        <p className="mt-1.5 text-[11px] text-charcoal-700/80">
          Sizes: {product.sizes.join(', ')}
        </p>

        {/* Price & Actions */}
        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-charcoal-900">
              {formatINR(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-charcoal-700/60 line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>

          <div className="mt-3 flex gap-2">
            {product.onlineDeliveryAvailable ? (
              <button
                type="button"
                disabled={totalStock === 0}
                onClick={() => addToCart(product.id, firstAvailableSize, firstColor, 1)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-charcoal-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-terracotta-600 disabled:cursor-not-allowed disabled:bg-charcoal-700/40"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Add to Cart
              </button>
            ) : (
              <Link
                to={`/products/${product.id}`}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-maroon-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-maroon-800"
              >
                Reserve Pickup
              </Link>
            )}

            {shop && (
              <button
                type="button"
                onClick={() => openVisitStoreModal(shop, product)}
                className="rounded-xl border border-cream-300 bg-cream-50 px-2.5 py-2 text-xs font-semibold text-charcoal-900 transition hover:border-terracotta-500 hover:bg-terracotta-50"
                title="Visit Store Offline"
              >
                Visit
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
