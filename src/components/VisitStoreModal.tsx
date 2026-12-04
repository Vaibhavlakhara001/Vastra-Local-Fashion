import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Store,
  X,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR, getGoogleMapsUrl } from '../utils/helpers';

export const VisitStoreModal: React.FC = () => {
  const {
    state,
    currentUser,
    visitStoreTarget,
    closeVisitStoreModal,
    createReservation,
    notify,
  } = useMarketplace();

  const shop = visitStoreTarget?.shop;
  const shopProducts = shop
    ? state.products.filter(
        (p) => p.shopId === shop.id && p.isActive && p.storePickupAvailable
      )
    : [];

  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [pickupDate, setPickupDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [pickupSlot, setPickupSlot] = useState('4:00 PM – 6:00 PM');
  const [notes, setNotes] = useState('');
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  useEffect(() => {
    if (!visitStoreTarget) return;
    const initialProd =
      visitStoreTarget.product && visitStoreTarget.product.storePickupAvailable
        ? visitStoreTarget.product
        : shopProducts[0];
    setConfirmedId(null);
    if (initialProd) {
      setSelectedProductId(initialProd.id);
      const availSize =
        initialProd.sizes.find((s) => (initialProd.stockBySize[s] ?? 0) > 0) ||
        initialProd.sizes[0];
      setSelectedSize(availSize || '');
      setSelectedColor(initialProd.colors[0]?.name || 'Default');
    } else {
      setSelectedProductId('');
    }
  }, [visitStoreTarget]);

  if (!visitStoreTarget || !shop) return null;

  const activeProduct = state.products.find((p) => p.id === selectedProductId);
  const availableSizesForProd = activeProduct ? activeProduct.sizes : [];

  const handleReserve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct) return;
    const res = createReservation({
      productId: activeProduct.id,
      size: selectedSize,
      color: selectedColor,
      quantity,
      pickupDate,
      pickupSlot,
      notes,
    });
    if (!res.ok) {
      notify(res.error || 'Could not reserve item.', 'error');
      return;
    }
    setConfirmedId(res.reservation?.id ?? 'RESERVED');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-cream-200 bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={closeVisitStoreModal}
          className="absolute right-5 top-5 rounded-full p-2 text-charcoal-700 hover:bg-cream-100"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-4">
          <img
            src={shop.logoUrl}
            alt={shop.name}
            className="h-14 w-14 rounded-2xl border border-cream-200 object-cover"
          />
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-terracotta-700">
              <Store className="h-3.5 w-3.5" /> Offline Store Visit &amp; Pickup
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-charcoal-900">
              {shop.name}
            </h2>
            <p className="text-xs text-charcoal-700">{shop.tagline}</p>
          </div>
        </div>

        {/* Store Details Grid */}
        <div className="mt-5 grid gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-4 text-sm sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-600" />
            <div>
              <p className="font-semibold text-charcoal-900">Store Address</p>
              <p className="text-xs text-charcoal-700">{shop.address}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-600" />
            <div>
              <p className="font-semibold text-charcoal-900">Opening Hours</p>
              <p className="text-xs text-charcoal-700">{shop.openingHours}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-600" />
            <div>
              <p className="font-semibold text-charcoal-900">Store Contact</p>
              <a
                href={`tel:${shop.phone}`}
                className="text-xs font-semibold text-terracotta-700 hover:underline"
              >
                {shop.phone}
              </a>
            </div>
          </div>

          <div className="flex items-center">
            <a
              href={getGoogleMapsUrl(shop.address, shop.lat, shop.lng)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-charcoal-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-terracotta-600"
            >
              Get Google Maps Directions
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Reserve for Store Pickup Section */}
        <div className="mt-6">
          <h3 className="font-display text-2xl font-bold text-charcoal-900">
            Reserve for Store Pickup
          </h3>
          <p className="text-xs text-charcoal-700">
            Hold your preferred item and size at the shop, try it in person, and pay offline after inspection.
          </p>

          {confirmedId ? (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
              <p className="font-bold">Reservation Submitted ({confirmedId})</p>
              <p className="mt-1 text-xs">
                Status: <strong>Pending Seller Confirmation</strong>. You can track when {shop.name} marks it Ready for Pickup under Store Pickup Reservations.
              </p>
              <div className="mt-4 flex gap-3">
                <Link
                  to="/reservations"
                  onClick={closeVisitStoreModal}
                  className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  View My Reservations
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmedId(null)}
                  className="rounded-xl border border-emerald-300 px-4 py-2 text-xs font-semibold text-emerald-900"
                >
                  Reserve Another Item
                </button>
              </div>
            </div>
          ) : !currentUser ? (
            <div className="mt-4 rounded-2xl border border-cream-300 bg-cream-50 p-5 text-center">
              <p className="text-sm font-semibold text-charcoal-900">
                Sign in to reserve products for offline store pickup
              </p>
              <p className="mt-1 text-xs text-charcoal-700">
                You can browse freely, and login is only needed to hold inventory in your name.
              </p>
              <Link
                to="/login"
                onClick={closeVisitStoreModal}
                className="mt-3 inline-block rounded-xl bg-terracotta-600 px-5 py-2 text-xs font-semibold text-white hover:bg-terracotta-700"
              >
                Sign In / Create Account
              </Link>
            </div>
          ) : shopProducts.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-cream-200 bg-cream-50 p-4 text-xs text-charcoal-700">
              No reserve-ready items listed right now, but walk-in store visits are open during {shop.openingHours}.
            </div>
          ) : (
            <form onSubmit={handleReserve} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal-800">
                  Select Product Available at Store
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => {
                    const nextProd = shopProducts.find((p) => p.id === e.target.value);
                    setSelectedProductId(e.target.value);
                    if (nextProd) {
                      setSelectedSize(
                        nextProd.sizes.find((s) => (nextProd.stockBySize[s] ?? 0) > 0) ||
                          nextProd.sizes[0]
                      );
                      setSelectedColor(nextProd.colors[0]?.name || 'Default');
                    }
                  }}
                  className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
                >
                  {shopProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatINR(p.price)}
                    </option>
                  ))}
                </select>
              </div>

              {activeProduct && (
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-charcoal-800">
                      Size (Live Stock)
                    </label>
                    <select
                      value={selectedSize}
                      onChange={(e) => setSelectedSize(e.target.value)}
                      className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
                    >
                      {availableSizesForProd.map((sz) => (
                        <option
                          key={sz}
                          value={sz}
                          disabled={(activeProduct.stockBySize[sz] ?? 0) === 0}
                        >
                          {sz} ({activeProduct.stockBySize[sz] ?? 0} in store)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-charcoal-800">
                      Color
                    </label>
                    <select
                      value={selectedColor}
                      onChange={(e) => setSelectedColor(e.target.value)}
                      className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
                    >
                      {activeProduct.colors.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-charcoal-800">
                      Quantity
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, activeProduct.stockBySize[selectedSize] ?? 1)}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                      className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-charcoal-800">
                    <Calendar className="h-3.5 w-3.5 text-terracotta-600" />
                    Preferred Visit Date
                  </label>
                  <input
                    type="date"
                    required
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-charcoal-800">
                    Preferred Time Slot
                  </label>
                  <select
                    value={pickupSlot}
                    onChange={(e) => setPickupSlot(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
                  >
                    <option>11:00 AM – 1:00 PM</option>
                    <option>1:00 PM – 4:00 PM</option>
                    <option>4:00 PM – 6:00 PM</option>
                    <option>6:00 PM – 8:30 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal-800">
                  Note for Shopkeeper (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Would like to compare M and L in person"
                  className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-terracotta-600 py-3 text-sm font-semibold text-white transition hover:bg-terracotta-700"
              >
                Confirm Store Pickup Reservation
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
