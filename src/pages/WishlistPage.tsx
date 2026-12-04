import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useMarketplace } from '../context/MarketplaceContext';

export const WishlistPage: React.FC = () => {
  const { state, activeWishlist } = useMarketplace();
  const wishlistProducts = state.products.filter((p) =>
    activeWishlist.includes(p.id)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="border-b border-cream-200 pb-5">
        <h1 className="font-display text-4xl font-bold text-charcoal-900">
          My Wishlist ({wishlistProducts.length})
        </h1>
        <p className="text-sm text-charcoal-700">
          Save outfits from local boutiques to compare prices or reserve in store later.
        </p>
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-cream-200 bg-white p-14 text-center">
          <Heart className="mx-auto h-10 w-10 text-maroon-600" />
          <p className="mt-3 font-display text-2xl font-bold text-charcoal-900">
            No Saved Outfits Yet
          </p>
          <Link
            to="/products"
            className="mt-4 inline-block rounded-full bg-terracotta-600 px-6 py-2.5 text-xs font-bold text-white"
          >
            Browse Collections
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {wishlistProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};
