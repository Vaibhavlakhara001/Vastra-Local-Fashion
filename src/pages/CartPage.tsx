import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, ShoppingBag, Trash2 } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../utils/helpers';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, activeCart, updateCartQty, removeFromCart, clearCart } = useMarketplace();

  const detailedItems = activeCart
    .map((item) => {
      const product = state.products.find((p) => p.id === item.productId);
      const shop = state.shops.find((s) => s.id === item.shopId);
      return product && shop ? { item, product, shop } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = detailedItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.item.quantity,
    0
  );

  if (detailedItems.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream-200 text-terracotta-700">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-display text-4xl font-bold text-charcoal-900">
          Your Shopping Cart is Empty
        </h1>
        <p className="mt-2 text-sm text-charcoal-700">
          Explore clothing, ethnic wear, sportswear, and footwear from local city shops.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/products"
            className="rounded-full bg-terracotta-600 px-6 py-3 text-sm font-bold text-white"
          >
            Shop Collections
          </Link>
          <Link
            to="/shops"
            className="rounded-full border border-charcoal-900 px-6 py-3 text-sm font-bold text-charcoal-900"
          >
            Explore Local Shops
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex items-end justify-between border-b border-cream-200 pb-5">
        <div>
          <h1 className="font-display text-4xl font-bold text-charcoal-900">
            Shopping Cart ({detailedItems.reduce((s, d) => s + d.item.quantity, 0)} Items)
          </h1>
          <p className="text-sm text-charcoal-700">
            Fulfilled directly by verified local clothing stores.
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-maroon-700 hover:underline"
        >
          Clear Cart
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {detailedItems.map(({ item, product, shop }) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-2xl border border-cream-200 bg-white p-4 sm:flex-row sm:items-center"
            >
              <Link to={`/products/${product.id}`} className="shrink-0">
                <SmartImage
                  src={product.images[0]}
                  alt={product.name}
                  className="h-28 w-24 rounded-xl object-cover"
                />
              </Link>

              <div className="flex-1">
                <p className="flex items-center gap-1 text-xs font-semibold text-terracotta-700">
                  <MapPin className="h-3.5 w-3.5" />
                  Sold by{' '}
                  <Link to={`/shops/${shop.id}`} className="underline">
                    {shop.name}
                  </Link>{' '}
                  ({shop.area}, {shop.city})
                </p>
                <Link
                  to={`/products/${product.id}`}
                  className="mt-1 block text-base font-bold text-charcoal-900 hover:text-terracotta-600"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-xs text-charcoal-700">
                  Size: <strong>{item.size}</strong> • Color: <strong>{item.color}</strong>
                </p>
                <p className="mt-1 text-sm font-bold text-charcoal-900">
                  {formatINR(product.price)} × {item.quantity} ={' '}
                  {formatINR(product.price * item.quantity)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="flex items-center rounded-xl border border-cream-300 bg-cream-50">
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.id, item.quantity - 1)}
                    className="px-3 py-1.5 text-sm font-bold"
                  >
                    −
                  </button>
                  <span className="min-w-[28px] text-center text-sm font-bold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.id, item.quantity + 1)}
                    className="px-3 py-1.5 text-sm font-bold"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-maroon-700 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-charcoal-900">
              Order Summary
            </h2>
            <div className="mt-4 space-y-2.5 border-b border-cream-200 pb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-charcoal-700">Items Subtotal</span>
                <span className="font-semibold">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-700">Standard Local Delivery</span>
                <span className="font-semibold text-emerald-700">
                  {subtotal >= 1499 ? 'FREE' : formatINR(60)}
                </span>
              </div>
            </div>

            <div className="mt-4 flex justify-between text-base font-bold text-charcoal-900">
              <span>Estimated Total</span>
              <span>{formatINR(subtotal + (subtotal >= 1499 ? 0 : 60))}</span>
            </div>
            <p className="mt-1 text-xs text-charcoal-700">
              Apply coupons like <strong>LOCAL10</strong> or <strong>VASTRA15</strong> at checkout.
            </p>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-terracotta-600 py-3.5 text-sm font-bold text-white transition hover:bg-terracotta-700"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
