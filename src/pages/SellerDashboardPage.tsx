import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Package,
  Plus,
  Star,
  Store,
  Trash2,
} from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  AudienceType,
  ClothingCategory,
  OrderStatus,
  ReservationStatus,
} from '../types/marketplace';
import { formatINR, getProductTotalStock } from '../utils/helpers';

export const SellerDashboardPage: React.FC = () => {
  const {
    state,
    currentUser,
    loginAsDemoUser,
    updateShop,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    updateReservationStatus,
    notify,
  } = useMarketplace();

  const [tab, setTab] = useState<'overview' | 'products' | 'orders' | 'reservations' | 'shop'>(
    'overview'
  );

  // Determine which shop this seller owns (strictly scoped to own shop!)
  const myShop =
    currentUser?.role === 'seller'
      ? state.shops.find(
          (s) => s.id === currentUser.shopId || s.ownerId === currentUser.id
        )
      : currentUser?.role === 'admin'
      ? state.shops[0]
      : undefined;

  // Add Product Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodAudience, setProdAudience] = useState<AudienceType>('Men');
  const [prodCategory, setProdCategory] = useState<ClothingCategory>('Casual');
  const [prodCollection, setProdCollection] = useState('Everyday Essentials');
  const [prodOrigPrice, setProdOrigPrice] = useState(1999);
  const [prodPrice, setProdPrice] = useState(1499);
  const [prodSizesInput, setProdSizesInput] = useState('S,M,L,XL');
  const [prodStockPerSize, setProdStockPerSize] = useState(8);
  const [prodColorName, setProdColorName] = useState('Charcoal Black');
  const [prodColorHex, setProdColorHex] = useState('#242220');
  const [prodMaterial, setProdMaterial] = useState('100% Pure Cotton');
  const [prodDescription, setProdDescription] = useState('');
  const [prodImage, setProdImage] = useState(
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80'
  );
  const [prodOnlineDelivery, setProdOnlineDelivery] = useState(true);
  const [prodStorePickup, setProdStorePickup] = useState(true);

  // Edit Shop Form State
  const [shopTagline, setShopTagline] = useState('');
  const [shopDesc, setShopDesc] = useState('');
  const [shopHours, setShopHours] = useState('');
  const [shopPhone, setShopPhone] = useState('');
  const [shopLogo, setShopLogo] = useState('');
  const [shopBanner, setShopBanner] = useState('');

  useEffect(() => {
    if (!myShop) return;
    setShopTagline(myShop.tagline);
    setShopDesc(myShop.description);
    setShopHours(myShop.openingHours);
    setShopPhone(myShop.phone);
    setShopLogo(myShop.logoUrl);
    setShopBanner(myShop.bannerUrl);
  }, [myShop?.id]);

  if (!currentUser || (currentUser.role !== 'seller' && currentUser.role !== 'admin')) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Store className="mx-auto h-12 w-12 text-terracotta-600" />
        <h1 className="mt-4 font-display text-4xl font-bold text-charcoal-900">
          Seller Dashboard Access
        </h1>
        <p className="mt-2 text-sm text-charcoal-700">
          Sign in with a registered shop owner account or register your local clothing shop to manage inventory, orders, and pickup reservations.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/seller/register"
            className="rounded-full bg-terracotta-600 px-6 py-3 text-sm font-bold text-white"
          >
            Register Your Shop
          </Link>
          <button
            type="button"
            onClick={() => loginAsDemoUser('user-seller-1')}
            className="rounded-full border border-charcoal-900 px-6 py-3 text-sm font-bold text-charcoal-900"
          >
            Try Demo Seller (Sharma Store)
          </button>
        </div>
      </div>
    );
  }

  if (!myShop) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold">No Shop Linked to Account</h1>
        <Link
          to="/seller/register"
          className="mt-4 inline-block rounded-full bg-terracotta-600 px-6 py-2.5 text-sm font-bold text-white"
        >
          Register Shop Now
        </Link>
      </div>
    );
  }

  const myProducts = state.products.filter((p) => p.shopId === myShop.id);
  const myOrders = state.orders.filter((o) =>
    o.items.some((item) => item.shopId === myShop.id)
  );
  const myReservations = state.reservations.filter((r) => r.shopId === myShop.id);
  const myReviews = state.reviews.filter(
    (r) => r.targetType === 'shop' && r.targetId === myShop.id
  );

  const totalRevenue = myOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce(
      (sum, o) =>
        sum +
        o.items
          .filter((i) => i.shopId === myShop.id)
          .reduce((s, i) => s + i.unitPrice * i.quantity, 0),
      0
    );

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const sizes = prodSizesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const stockBySize: Record<string, number> = {};
    sizes.forEach((sz) => {
      stockBySize[sz] = Math.max(0, prodStockPerSize);
    });

    addProduct({
      shopId: myShop.id,
      name: prodName.trim(),
      brand: prodBrand.trim() || myShop.name,
      audience: prodAudience,
      category: prodCategory,
      collection: prodCollection.trim() || 'Store Collection',
      originalPrice: Math.max(prodPrice, prodOrigPrice),
      price: prodPrice,
      sizes,
      colors: [{ name: prodColorName.trim() || 'Default', hex: prodColorHex }],
      stockBySize,
      description:
        prodDescription.trim() ||
        `Fresh local arrival from ${myShop.name} in ${myShop.city}.`,
      material: prodMaterial.trim(),
      careInstructions: 'Gentle wash or dry clean as per fabric.',
      returnPolicy: '7-day easy store exchange.',
      images: [prodImage.trim()],
      onlineDeliveryAvailable: prodOnlineDelivery,
      storePickupAvailable: prodStorePickup,
      isNewArrival: true,
      isActive: true,
    });

    setProdName('');
    setProdDescription('');
    setShowAddForm(false);
  };

  const handleSaveShopInfo = (e: React.FormEvent) => {
    e.preventDefault();
    updateShop(myShop.id, {
      tagline: shopTagline,
      description: shopDesc,
      openingHours: shopHours,
      phone: shopPhone,
      logoUrl: shopLogo,
      bannerUrl: shopBanner,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <img
            src={myShop.logoUrl}
            alt={myShop.name}
            className="h-16 w-16 rounded-2xl border border-cream-200 object-cover"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold text-charcoal-900">
                {myShop.name}
              </h1>
              {myShop.verificationStatus === 'verified' ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Verified &amp; Live
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-900">
                  <AlertTriangle className="h-3.5 w-3.5" /> {myShop.verificationStatus.toUpperCase()}
                </span>
              )}
            </div>
            <p className="text-xs text-charcoal-700">
              Seller Dashboard • {myShop.area}, {myShop.city}
            </p>
          </div>
        </div>

        <Link
          to={`/shops/${myShop.id}`}
          className="rounded-full border border-charcoal-900 px-5 py-2.5 text-xs font-bold text-charcoal-900 hover:bg-charcoal-900 hover:text-white"
        >
          View Public Storefront →
        </Link>
      </div>

      {myShop.verificationStatus !== 'verified' && (
        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          Your shop is currently <strong>{myShop.verificationStatus}</strong>. You can prepare products now, and once an Admin approves your verification in the Admin Dashboard, your store becomes publicly discoverable.
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-cream-200 pb-3">
        {(
          [
            ['overview', 'Analytics & Overview'],
            ['products', `Products (${myProducts.length})`],
            ['orders', `Orders (${myOrders.length})`],
            ['reservations', `Store Pickups (${myReservations.length})`],
            ['shop', 'Edit Store & Reviews'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === key
                ? 'bg-charcoal-900 text-white'
                : 'bg-white text-charcoal-800 hover:bg-cream-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-cream-200 bg-white p-5">
              <p className="text-xs font-bold uppercase text-charcoal-700">Store Sales</p>
              <p className="mt-1 text-3xl font-bold text-charcoal-900">
                {formatINR(totalRevenue)}
              </p>
            </div>
            <div className="rounded-2xl border border-cream-200 bg-white p-5">
              <p className="text-xs font-bold uppercase text-charcoal-700">Total Orders</p>
              <p className="mt-1 text-3xl font-bold text-charcoal-900">{myOrders.length}</p>
            </div>
            <div className="rounded-2xl border border-cream-200 bg-white p-5">
              <p className="text-xs font-bold uppercase text-charcoal-700">
                Pickup Reservations
              </p>
              <p className="mt-1 text-3xl font-bold text-terracotta-700">
                {myReservations.length}
              </p>
            </div>
            <div className="rounded-2xl border border-cream-200 bg-white p-5">
              <p className="text-xs font-bold uppercase text-charcoal-700">Store Rating</p>
              <p className="mt-1 flex items-center gap-1 text-3xl font-bold text-charcoal-900">
                <Star className="h-6 w-6 fill-gold-500 text-gold-500" />
                {myShop.rating.toFixed(1)}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-cream-200 bg-white p-6">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
              <BarChart3 className="h-5 w-5 text-terracotta-600" /> Inventory Health by Product
            </h2>
            <div className="mt-4 space-y-3">
              {myProducts.map((p) => {
                const stock = getProductTotalStock(p.stockBySize);
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl bg-cream-50 px-4 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-charcoal-900">
                      {p.name} ({p.audience} • {p.category})
                    </span>
                    <span
                      className={`font-bold ${
                        stock <= 5 ? 'text-maroon-700' : 'text-emerald-700'
                      }`}
                    >
                      {stock} units left
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-charcoal-900">
              Manage Store Catalog
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center gap-1.5 rounded-full bg-terracotta-600 px-5 py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> Add New Clothing Item
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateProduct}
              className="mt-5 grid gap-4 rounded-3xl border border-cream-200 bg-white p-6 sm:grid-cols-2"
            >
              <input
                type="text"
                required
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                placeholder="Product Name *"
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={prodBrand}
                onChange={(e) => setProdBrand(e.target.value)}
                placeholder="Brand / Label"
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
              <select
                value={prodAudience}
                onChange={(e) => setProdAudience(e.target.value as AudienceType)}
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              >
                <option value="Men">Audience: Men</option>
                <option value="Women">Audience: Women</option>
                <option value="Kids">Audience: Kids</option>
              </select>
              <select
                value={prodCategory}
                onChange={(e) => setProdCategory(e.target.value as ClothingCategory)}
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              >
                <option value="Ethnic">Category: Ethnic</option>
                <option value="Casual">Category: Casual</option>
                <option value="Western">Category: Western</option>
                <option value="Sports">Category: Sports</option>
                <option value="Swimwear">Category: Swimwear &amp; Bikinis</option>
                <option value="Footwear">Category: Footwear</option>
                <option value="Accessories">Category: Accessories</option>
              </select>
              <input
                type="text"
                value={prodCollection}
                onChange={(e) => setProdCollection(e.target.value)}
                placeholder="Collection (e.g. Festive Heritage)"
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={prodMaterial}
                onChange={(e) => setProdMaterial(e.target.value)}
                placeholder="Material (e.g. Pure Cotton)"
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                value={prodOrigPrice}
                onChange={(e) => setProdOrigPrice(Number(e.target.value))}
                placeholder="Original MRP (₹)"
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                value={prodPrice}
                onChange={(e) => setProdPrice(Number(e.target.value))}
                placeholder="Selling Price (₹)"
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={prodSizesInput}
                onChange={(e) => setProdSizesInput(e.target.value)}
                placeholder="Sizes comma-separated (S,M,L,XL)"
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min={0}
                value={prodStockPerSize}
                onChange={(e) => setProdStockPerSize(Number(e.target.value))}
                placeholder="Initial Stock Per Size"
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={prodColorName}
                  onChange={(e) => setProdColorName(e.target.value)}
                  placeholder="Color Name"
                  className="flex-1 rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                />
                <input
                  type="color"
                  value={prodColorHex}
                  onChange={(e) => setProdColorHex(e.target.value)}
                  className="h-10 w-12 rounded-xl border border-cream-300 p-1"
                />
              </div>
              <input
                type="url"
                value={prodImage}
                onChange={(e) => setProdImage(e.target.value)}
                placeholder="Product Image URL"
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={prodDescription}
                onChange={(e) => setProdDescription(e.target.value)}
                placeholder="Product description..."
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm sm:col-span-2"
              />
              <div className="flex flex-wrap gap-5 text-xs font-semibold sm:col-span-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prodOnlineDelivery}
                    onChange={(e) => setProdOnlineDelivery(e.target.checked)}
                    className="accent-terracotta-600"
                  />
                  Online Delivery Available
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prodStorePickup}
                    onChange={(e) => setProdStorePickup(e.target.checked)}
                    className="accent-terracotta-600"
                  />
                  Offline Store Pickup Available
                </label>
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="rounded-xl bg-charcoal-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-terracotta-600"
                >
                  Publish Product to Storefront
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 space-y-4">
            {myProducts.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-cream-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <SmartImage
                    src={p.images[0]}
                    alt={p.name}
                    className="h-20 w-16 rounded-xl object-cover"
                  />
                  <div>
                    <p className="font-bold text-charcoal-900">{p.name}</p>
                    <p className="text-xs text-charcoal-700">
                      {p.audience} • {p.category} • {formatINR(p.price)} • Stock:{' '}
                      <strong>{getProductTotalStock(p.stockBySize)}</strong>
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() =>
                          updateProduct(p.id, {
                            onlineDeliveryAvailable: !p.onlineDeliveryAvailable,
                          })
                        }
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          p.onlineDeliveryAvailable
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-cream-100 text-charcoal-700'
                        }`}
                      >
                        Online Delivery: {p.onlineDeliveryAvailable ? 'ON' : 'OFF'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateProduct(p.id, {
                            storePickupAvailable: !p.storePickupAvailable,
                          })
                        }
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          p.storePickupAvailable
                            ? 'bg-terracotta-50 text-terracotta-800'
                            : 'bg-cream-100 text-charcoal-700'
                        }`}
                      >
                        Store Pickup: {p.storePickupAvailable ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const nextStock: Record<string, number> = {};
                      p.sizes.forEach((sz) => {
                        nextStock[sz] = (p.stockBySize[sz] ?? 0) + 5;
                      });
                      updateProduct(p.id, { stockBySize: nextStock });
                    }}
                    className="rounded-xl border border-cream-300 px-3 py-1.5 text-xs font-semibold hover:bg-cream-100"
                  >
                    +5 Restock All Sizes
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProduct(p.id)}
                    className="rounded-xl p-2 text-maroon-700 hover:bg-red-50"
                    title="Delete Product"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="mt-6 space-y-4">
          {myOrders.length === 0 ? (
            <div className="rounded-2xl border border-cream-200 bg-white p-10 text-center text-sm text-charcoal-700">
              <Package className="mx-auto mb-2 h-8 w-8 text-terracotta-600" />
              No customer orders for {myShop.name} yet.
            </div>
          ) : (
            myOrders.map((o) => (
              <div
                key={o.id}
                className="rounded-2xl border border-cream-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-bold">{o.id}</p>
                    <p className="text-xs text-charcoal-700">
                      Customer: {o.customerName} ({o.customerPhone}) • {o.paymentNote}
                    </p>
                  </div>
                  <select
                    value={o.status}
                    onChange={(e) =>
                      updateOrderStatus(o.id, e.target.value as OrderStatus)
                    }
                    className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-1.5 text-xs font-bold"
                  >
                    {(
                      [
                        'Placed',
                        'Confirmed',
                        'Packed',
                        'Out for Delivery',
                        'Delivered',
                        'Cancelled',
                      ] as OrderStatus[]
                    ).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mt-3 space-y-1 text-xs text-charcoal-800">
                  {o.items
                    .filter((i) => i.shopId === myShop.id)
                    .map((i, idx) => (
                      <p key={idx}>
                        • {i.productName} (Size {i.size}, {i.color}) × {i.quantity} —{' '}
                        <strong>{formatINR(i.unitPrice * i.quantity)}</strong>
                      </p>
                    ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'reservations' && (
        <div className="mt-6 space-y-4">
          {myReservations.length === 0 ? (
            <div className="rounded-2xl border border-cream-200 bg-white p-10 text-center text-sm text-charcoal-700">
              No store pickup reservations yet.
            </div>
          ) : (
            myReservations.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cream-200 bg-white p-5"
              >
                <div>
                  <p className="font-mono text-xs font-bold text-terracotta-700">{r.id}</p>
                  <p className="text-sm font-bold text-charcoal-900">{r.productName}</p>
                  <p className="text-xs text-charcoal-700">
                    Customer: {r.customerName} ({r.customerPhone}) • Size {r.size} •{' '}
                    {r.pickupDate} ({r.pickupSlot})
                  </p>
                </div>
                <select
                  value={r.status}
                  onChange={(e) =>
                    updateReservationStatus(r.id, e.target.value as ReservationStatus)
                  }
                  className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-1.5 text-xs font-bold"
                >
                  {(
                    [
                      'Pending Seller Confirmation',
                      'Ready for Pickup',
                      'Collected',
                      'Cancelled',
                    ] as ReservationStatus[]
                  ).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'shop' && (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSaveShopInfo}
            className="space-y-4 rounded-3xl border border-cream-200 bg-white p-6 lg:col-span-7"
          >
            <h2 className="font-display text-2xl font-bold">Edit Shop Information</h2>
            <div>
              <label className="mb-1 block text-xs font-bold">Tagline</label>
              <input
                type="text"
                value={shopTagline}
                onChange={(e) => setShopTagline(e.target.value)}
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Description</label>
              <textarea
                rows={3}
                value={shopDesc}
                onChange={(e) => setShopDesc(e.target.value)}
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold">Opening Hours</label>
                <input
                  type="text"
                  value={shopHours}
                  onChange={(e) => setShopHours(e.target.value)}
                  className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Phone</label>
                <input
                  type="text"
                  value={shopPhone}
                  onChange={(e) => setShopPhone(e.target.value)}
                  className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Logo URL</label>
              <input
                type="url"
                value={shopLogo}
                onChange={(e) => setShopLogo(e.target.value)}
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Banner URL</label>
              <input
                type="url"
                value={shopBanner}
                onChange={(e) => setShopBanner(e.target.value)}
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-5 text-xs font-semibold">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={myShop.onlineDeliveryAvailable}
                  onChange={(e) =>
                    updateShop(myShop.id, {
                      onlineDeliveryAvailable: e.target.checked,
                    })
                  }
                  className="accent-terracotta-600"
                />
                Store Online Delivery Enabled
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={myShop.offlineVisitAvailable}
                  onChange={(e) =>
                    updateShop(myShop.id, {
                      offlineVisitAvailable: e.target.checked,
                    })
                  }
                  className="accent-terracotta-600"
                />
                Offline Store Visit Enabled
              </label>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-terracotta-600 px-6 py-2.5 text-sm font-bold text-white"
            >
              Save Storefront Changes
            </button>
          </form>

          <div className="rounded-3xl border border-cream-200 bg-white p-6 lg:col-span-5">
            <h2 className="font-display text-2xl font-bold">
              Customer Reviews ({myReviews.length})
            </h2>
            <div className="mt-4 space-y-3">
              {myReviews.length === 0 ? (
                <p className="text-xs text-charcoal-700">No shop reviews yet.</p>
              ) : (
                myReviews.map((rev) => (
                  <div key={rev.id} className="rounded-2xl bg-cream-50 p-3.5 text-xs">
                    <p className="font-bold text-charcoal-900">
                      {rev.title} (★ {rev.rating})
                    </p>
                    <p className="mt-1 text-charcoal-700">{rev.comment}</p>
                    <p className="mt-1 text-[11px] text-charcoal-700/70">
                      — {rev.userName}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
