import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  Flag,
  Heart,
  MapPin,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  formatINR,
  getDiscountPercent,
  getProductTotalStock,
} from '../utils/helpers';

export const ProductDetailPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const {
    state,
    currentUser,
    activeWishlist,
    toggleWishlist,
    addToCart,
    openVisitStoreModal,
    addReview,
    reportItem,
    notify,
  } = useMarketplace();

  const product = state.products.find((p) => p.id === productId);
  const shop = product ? state.shops.find((s) => s.id === product.shopId) : undefined;

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  // Review state
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');

  useEffect(() => {
    if (!product) return;
    setSelectedImage(0);
    const firstInStock =
      product.sizes.find((sz) => (product.stockBySize[sz] ?? 0) > 0) ||
      product.sizes[0];
    setSelectedSize(firstInStock);
    setSelectedColor(product.colors[0]?.name || 'Default');
    setQuantity(1);
  }, [product?.id]);

  const productReviews = useMemo(
    () =>
      product
        ? state.reviews.filter(
            (r) => r.targetType === 'product' && r.targetId === product.id
          )
        : [],
    [state.reviews, product]
  );

  const sameShopRelated = useMemo(() => {
    if (!product) return [];
    return state.products
      .filter((p) => p.shopId === product.shopId && p.id !== product.id && p.isActive)
      .slice(0, 4);
  }, [state.products, product]);

  if (!product || !shop) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-bold text-charcoal-900">
          Product Not Found
        </h1>
        <Link
          to="/products"
          className="mt-5 inline-block rounded-full bg-terracotta-600 px-6 py-2.5 text-sm font-semibold text-white"
        >
          Browse All Products
        </Link>
      </div>
    );
  }

  const discount = getDiscountPercent(product.originalPrice, product.price);
  const totalStock = getProductTotalStock(product.stockBySize);
  const sizeStock = product.stockBySize[selectedSize] ?? 0;
  const isWishlisted = activeWishlist.includes(product.id);

  const handleOrderOnline = () => {
    const ok = addToCart(product.id, selectedSize, selectedColor, quantity);
    if (ok) navigate('/cart');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addReview('product', product.id, revRating, revTitle, revComment);
    if (!res.ok) {
      notify(res.error || 'Unable to submit review.', 'error');
      return;
    }
    setRevTitle('');
    setRevComment('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-charcoal-700">
        <Link to="/" className="hover:text-terracotta-600">
          Home
        </Link>
        <span>/</span>
        <Link to={`/shops/${shop.id}`} className="font-semibold hover:text-terracotta-600">
          {shop.name}
        </Link>
        <span>/</span>
        <span className="text-charcoal-900">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-cream-200 bg-white">
            <SmartImage
              src={product.images[selectedImage] || product.images[0]}
              alt={product.name}
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`overflow-hidden rounded-2xl border-2 transition ${
                    selectedImage === idx
                      ? 'border-terracotta-600'
                      : 'border-cream-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <SmartImage
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="h-20 w-20 object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Online/Offline Actions */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-cream-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-charcoal-900">
              {product.audience} • {product.category}
            </span>
            <span className="rounded-full bg-terracotta-50 px-3 py-1 text-xs font-semibold text-terracotta-700">
              {product.collection}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-cream-100 px-3 py-1 text-xs font-bold">
              <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
              {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-bold text-charcoal-900 sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-1 text-xs font-medium text-charcoal-700">
            Brand: <strong>{product.brand}</strong>
          </p>

          {/* Shop Identity Box */}
          <Link
            to={`/shops/${shop.id}`}
            className="mt-4 flex items-center justify-between rounded-2xl border border-cream-300 bg-white p-3.5 transition hover:border-terracotta-500"
          >
            <div className="flex items-center gap-3">
              <img
                src={shop.logoUrl}
                alt={shop.name}
                className="h-11 w-11 rounded-xl object-cover"
              />
              <div>
                <p className="text-sm font-bold text-charcoal-900">{shop.name}</p>
                <p className="flex items-center gap-1 text-xs text-charcoal-700">
                  <MapPin className="h-3.5 w-3.5 text-terracotta-600" />
                  {shop.area}, {shop.city} ({shop.pincode})
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-terracotta-700">View Store →</span>
          </Link>

          {/* Pricing */}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-charcoal-900">
              {formatINR(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <>
                <span className="text-lg text-charcoal-700/60 line-through">
                  {formatINR(product.originalPrice)}
                </span>
                <span className="rounded-full bg-maroon-700 px-2.5 py-0.5 text-xs font-bold text-white">
                  Save {discount}%
                </span>
              </>
            )}
          </div>

          {/* Availability Labels */}
          <div className="mt-4 flex flex-wrap gap-2">
            {product.storePickupAvailable && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-terracotta-200 bg-terracotta-50 px-3 py-1.5 text-xs font-semibold text-terracotta-800">
                <Store className="h-4 w-4" /> Available at Store ({shop.area})
              </span>
            )}
            {product.onlineDeliveryAvailable ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                <Truck className="h-4 w-4" /> Available for Online Delivery
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900">
                In-Store Purchase / Pickup Only
              </span>
            )}
          </div>

          {/* Color Selector */}
          <div className="mt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-charcoal-800">
              Color: <span className="text-terracotta-700">{selectedColor}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedColor === c.name
                      ? 'border-charcoal-900 bg-charcoal-900 text-white'
                      : 'border-cream-300 bg-white text-charcoal-800 hover:border-charcoal-700'
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-white/50"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector + Size Guide */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-charcoal-800">
                Select Size{' '}
                <span className="font-normal text-charcoal-700">
                  ({sizeStock} in stock for {selectedSize})
                </span>
              </p>
              <button
                type="button"
                onClick={() => setShowSizeGuide(true)}
                className="inline-flex items-center gap-1 text-xs font-bold text-terracotta-700 hover:underline"
              >
                <Ruler className="h-3.5 w-3.5" /> Size Guide
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((sz) => {
                const count = product.stockBySize[sz] ?? 0;
                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={count === 0}
                    onClick={() => {
                      setSelectedSize(sz);
                      setQuantity(1);
                    }}
                    className={`min-w-[48px] rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      selectedSize === sz
                        ? 'border-terracotta-600 bg-terracotta-600 text-white'
                        : count === 0
                        ? 'cursor-not-allowed border-cream-200 bg-cream-100 text-charcoal-700/40 line-through'
                        : 'border-cream-300 bg-white text-charcoal-900 hover:border-charcoal-900'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Wishlist */}
          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center rounded-xl border border-cream-300 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2 text-sm font-bold text-charcoal-900"
              >
                −
              </button>
              <span className="min-w-[32px] text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, sizeStock), q + 1))}
                className="px-3.5 py-2 text-sm font-bold text-charcoal-900"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                isWishlisted
                  ? 'border-maroon-700 bg-maroon-700 text-white'
                  : 'border-cream-300 bg-white text-charcoal-900 hover:border-maroon-700'
              }`}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
              {isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
            </button>
          </div>

          {/* Separate Online vs Offline Action Buttons */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {product.onlineDeliveryAvailable ? (
              <>
                <button
                  type="button"
                  disabled={totalStock === 0 || sizeStock === 0}
                  onClick={() => addToCart(product.id, selectedSize, selectedColor, quantity)}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-charcoal-900 py-3.5 text-sm font-bold text-white transition hover:bg-terracotta-600 disabled:cursor-not-allowed disabled:bg-charcoal-700/40"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Order Online — Add to Cart
                </button>
                <button
                  type="button"
                  disabled={totalStock === 0 || sizeStock === 0}
                  onClick={handleOrderOnline}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-terracotta-600 py-3.5 text-sm font-bold text-white transition hover:bg-terracotta-700 disabled:cursor-not-allowed disabled:bg-charcoal-700/40"
                >
                  Buy Now (Online Checkout)
                </button>
              </>
            ) : (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900 sm:col-span-2">
                Online shipping is disabled by {shop.name} for this item. Please reserve below or visit the store in {shop.city}.
              </div>
            )}

            {shop.offlineVisitAvailable && (
              <button
                type="button"
                onClick={() => openVisitStoreModal(shop, product)}
                className="flex items-center justify-center gap-2 rounded-2xl border-2 border-maroon-700 bg-white py-3.5 text-sm font-bold text-maroon-700 transition hover:bg-maroon-700 hover:text-white sm:col-span-2"
              >
                <Store className="h-4 w-4" />
                Buy Offline at Store / Reserve for Store Pickup
              </button>
            )}
          </div>

          {/* Details Accordion / Info */}
          <div className="mt-8 space-y-4 rounded-3xl border border-cream-200 bg-white p-5 text-sm">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal-900">
                Description
              </h3>
              <p className="mt-1 text-charcoal-700">{product.description}</p>
            </div>
            <div className="grid gap-3 border-t border-cream-200 pt-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase text-charcoal-900">Material</p>
                <p className="text-xs text-charcoal-700">{product.material}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-charcoal-900">Care</p>
                <p className="text-xs text-charcoal-700">{product.careInstructions}</p>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-cream-200 pt-3">
              <div className="flex items-center gap-2 text-xs text-emerald-800">
                <ShieldCheck className="h-4 w-4" />
                <span>{product.returnPolicy}</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  reportItem(
                    'product',
                    product.id,
                    product.name,
                    'Customer flagged listing for verification'
                  )
                }
                className="inline-flex items-center gap-1 text-xs text-charcoal-700/70 hover:text-maroon-700"
              >
                <Flag className="h-3.5 w-3.5" /> Report
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Product Reviews */}
      <section className="mt-14 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-3xl font-bold text-charcoal-900">
            Verified Product Reviews ({productReviews.length})
          </h2>
          <div className="mt-4 space-y-4">
            {productReviews.length === 0 ? (
              <p className="rounded-2xl border border-cream-200 bg-white p-6 text-sm text-charcoal-700">
                No reviews yet. Be the first to review this product!
              </p>
            ) : (
              productReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-cream-200 bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-charcoal-900">{rev.title}</p>
                      <p className="text-xs text-charcoal-700">
                        {rev.userName} • {new Date(rev.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-cream-100 px-2.5 py-0.5 text-xs font-bold">
                      <Star className="h-3 w-3 fill-gold-500 text-gold-500" />
                      {rev.rating}
                    </span>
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
              Write a Product Review
            </h3>
            {!currentUser ? (
              <div className="mt-3 text-sm text-charcoal-700">
                <p>Sign in to rate and review this item.</p>
                <Link
                  to="/login"
                  className="mt-3 inline-block rounded-xl bg-charcoal-900 px-5 py-2 text-xs font-semibold text-white"
                >
                  Sign In
                </Link>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3">
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                >
                  <option value={5}>5 Stars — Loved It</option>
                  <option value={4}>4 Stars — Good Quality</option>
                  <option value={3}>3 Stars — Decent</option>
                  <option value={2}>2 Stars — Below Expectation</option>
                  <option value={1}>1 Star — Disappointed</option>
                </select>
                <input
                  type="text"
                  required
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="Review title"
                  className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="How is the fit, fabric, and store experience?"
                  className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-terracotta-600 py-2.5 text-sm font-semibold text-white hover:bg-terracotta-700"
                >
                  Post Review
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* More from the SAME shop */}
      {sameShopRelated.length > 0 && (
        <section className="mt-14">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl font-bold text-charcoal-900">
              More From {shop.name}
            </h2>
            <Link
              to={`/shops/${shop.id}`}
              className="text-sm font-semibold text-terracotta-700 hover:underline"
            >
              Visit Full Storefront →
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {sameShopRelated.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/60 p-4">
          <div className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowSizeGuide(false)}
              className="absolute right-4 top-4 rounded-full p-2 hover:bg-cream-100"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-display text-2xl font-bold text-charcoal-900">
              VASTRA Size Guide ({product.audience} • {product.category})
            </h3>
            <p className="mt-1 text-xs text-charcoal-700">
              Standard Indian apparel measurements (inches). Want an exact fit? Visit {shop.name} for in-store trial!
            </p>
            <table className="mt-4 w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-cream-200 bg-cream-50 font-bold">
                  <th className="p-2">Size</th>
                  <th className="p-2">Chest / Bust</th>
                  <th className="p-2">Waist</th>
                  <th className="p-2">Length / UK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                <tr>
                  <td className="p-2 font-bold">XS</td>
                  <td className="p-2">32–34 in</td>
                  <td className="p-2">26–28 in</td>
                  <td className="p-2">26 in</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold">S</td>
                  <td className="p-2">36–38 in</td>
                  <td className="p-2">30–31 in</td>
                  <td className="p-2">27 in</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold">M</td>
                  <td className="p-2">38–40 in</td>
                  <td className="p-2">32–33 in</td>
                  <td className="p-2">28 in</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold">L</td>
                  <td className="p-2">40–42 in</td>
                  <td className="p-2">34–35 in</td>
                  <td className="p-2">29 in</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold">XL</td>
                  <td className="p-2">42–44 in</td>
                  <td className="p-2">36–37 in</td>
                  <td className="p-2">30 in</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold">XXL</td>
                  <td className="p-2">44–46 in</td>
                  <td className="p-2">38–40 in</td>
                  <td className="p-2">31 in</td>
                </tr>
              </tbody>
            </table>
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-cream-50 p-3 text-xs text-charcoal-800">
              <Check className="h-4 w-4 text-emerald-700" />
              Footwear sizes follow UK/India standard (5 to 10); Kids sizes follow age brackets (2-3Y to 10-12Y).
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
