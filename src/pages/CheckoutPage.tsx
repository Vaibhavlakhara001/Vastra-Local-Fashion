import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Landmark,
  MapPin,
  ShieldCheck,
  Smartphone,
  Truck,
} from 'lucide-react';
import { ENV_CONFIG } from '../config/env';
import { useMarketplace } from '../context/MarketplaceContext';
import { Order, PaymentMethod, SavedAddress } from '../types/marketplace';
import { formatINR } from '../utils/helpers';

export const CheckoutPage: React.FC = () => {
  const {
    state,
    currentUser,
    activeCart,
    availableCities,
    addAddress,
    placeOrder,
    notify,
  } = useMarketplace();

  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [useNewAddress, setUseNewAddress] = useState<boolean>(false);
  const [saveNewToProfile, setSaveNewToProfile] = useState<boolean>(true);
  const [newAddr, setNewAddr] = useState<Omit<SavedAddress, 'id'>>({
    label: 'Home',
    fullName: currentUser?.name || '',
    phone: currentUser?.phone || '',
    line1: '',
    area: '',
    city: currentUser?.city || 'Delhi',
    state: '',
    pincode: '',
    isDefault: true,
  });

  const [deliveryOption, setDeliveryOption] = useState<'standard' | 'express_local'>(
    'standard'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [upiId, setUpiId] = useState('shopper@demo-upi');
  const [cardLast4, setCardLast4] = useState('4242');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string>('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (currentUser) {
      const def =
        currentUser.addresses.find((a) => a.isDefault) || currentUser.addresses[0];
      if (def) {
        setSelectedAddressId(def.id);
        setUseNewAddress(false);
      } else {
        setUseNewAddress(true);
      }
      setNewAddr((prev) => ({
        ...prev,
        fullName: prev.fullName || currentUser.name,
        phone: prev.phone || currentUser.phone,
        city: prev.city || currentUser.city,
      }));
    }
  }, [currentUser]);

  const detailedItems = activeCart
    .map((item) => {
      const product = state.products.find((p) => p.id === item.productId);
      const shop = state.shops.find((s) => s.id === item.shopId);
      return product && shop ? { item, product, shop } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = detailedItems.reduce(
    (sum, d) => sum + d.product.price * d.item.quantity,
    0
  );

  const activeCoupon = state.coupons.find(
    (c) => c.isActive && c.code === appliedCouponCode && subtotal >= c.minOrder
  );
  const discount = activeCoupon
    ? Math.min(
        Math.round((subtotal * activeCoupon.discountPercent) / 100),
        activeCoupon.maxDiscount
      )
    : 0;
  const deliveryFee =
    deliveryOption === 'express_local' ? 99 : subtotal >= 1499 ? 0 : 60;
  const grandTotal = Math.max(0, subtotal - discount + deliveryFee);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    const found = state.coupons.find((c) => c.isActive && c.code === code);
    if (!found) {
      notify('Invalid coupon code. Try LOCAL10, VASTRA15, or FESTIVE20.', 'error');
      return;
    }
    if (subtotal < found.minOrder) {
      notify(
        `Minimum order of ${formatINR(found.minOrder)} required for ${found.code}.`,
        'error'
      );
      return;
    }
    setAppliedCouponCode(found.code);
    notify(`Coupon ${found.code} applied!`, 'success');
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider">
                Order Confirmation
              </span>
              <h1 className="font-display text-3xl font-bold text-charcoal-900">
                Order Placed — {placedOrder.id}
              </h1>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-cream-200 bg-cream-50 p-4 text-sm">
            <p className="font-semibold text-charcoal-900">
              Payment Status: {placedOrder.paymentNote}
            </p>
            {placedOrder.isDemoPayment && (
              <p className="mt-1 text-xs text-amber-800">
                Note: Live payment gateway API keys are not configured in this demo environment, so no real payment was charged.
              </p>
            )}
            <p className="mt-2 text-xs text-charcoal-700">
              Estimated Delivery: <strong>{placedOrder.estimatedDelivery}</strong>
            </p>
          </div>

          <div className="mt-6 space-y-2 border-t border-cream-200 pt-4 text-sm">
            {placedOrder.items.map((item, idx) => (
              <div key={idx} className="flex justify-between">
                <span>
                  {item.productName} ({item.size}) × {item.quantity} —{' '}
                  <span className="text-xs text-terracotta-700">{item.shopName}</span>
                </span>
                <span className="font-semibold">
                  {formatINR(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
            <div className="flex justify-between border-t border-cream-200 pt-2 text-base font-bold">
              <span>Total</span>
              <span>{formatINR(placedOrder.total)}</span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/orders"
              className="rounded-full bg-terracotta-600 px-6 py-3 text-sm font-bold text-white"
            >
              Track Order Status
            </Link>
            <Link
              to="/products"
              className="rounded-full border border-charcoal-900 px-6 py-3 text-sm font-bold text-charcoal-900"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-bold text-charcoal-900">
          Sign In to Complete Checkout
        </h1>
        <p className="mt-2 text-sm text-charcoal-700">
          Your cart items will remain saved automatically when you log in or create an account.
        </p>
        <Link
          to="/login"
          className="mt-6 inline-block rounded-full bg-terracotta-600 px-7 py-3 text-sm font-bold text-white"
        >
          Sign In / Create Account
        </Link>
      </div>
    );
  }

  if (detailedItems.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-charcoal-900">
          No Items Ready for Checkout
        </h1>
        <Link
          to="/products"
          className="mt-4 inline-block rounded-full bg-terracotta-600 px-6 py-2.5 text-sm font-bold text-white"
        >
          Browse Clothing
        </Link>
      </div>
    );
  }

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    let finalAddress: SavedAddress | undefined;
    if (useNewAddress) {
      if (
        !newAddr.fullName.trim() ||
        !newAddr.phone.trim() ||
        !newAddr.line1.trim() ||
        !newAddr.city.trim() ||
        !newAddr.pincode.trim()
      ) {
        notify('Please fill in all required delivery address fields.', 'error');
        return;
      }
      finalAddress = { ...newAddr, id: `addr-temp-${Date.now()}` };
      if (saveNewToProfile) {
        addAddress(newAddr);
      }
    } else {
      finalAddress = currentUser.addresses.find((a) => a.id === selectedAddressId);
    }

    if (!finalAddress) {
      notify('Please select or enter a delivery address.', 'error');
      return;
    }

    const res = placeOrder({
      shippingAddress: finalAddress,
      deliveryOption,
      paymentMethod,
      couponCode: appliedCouponCode || undefined,
      isLiveGateway: ENV_CONFIG.hasLivePaymentKey,
    });

    if (!res.ok || !res.order) {
      notify(res.error || 'Unable to place order.', 'error');
      return;
    }
    setPlacedOrder(res.order);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-bold text-charcoal-900">Checkout</h1>
      <p className="text-sm text-charcoal-700">
        Complete your online order from local stores or switch to COD / Demo Payment.
      </p>

      <form onSubmit={handleConfirmOrder} className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Step 1: Delivery Address */}
          <div className="rounded-3xl border border-cream-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-charcoal-900">
                <MapPin className="h-5 w-5 text-terracotta-600" /> 1. Delivery Address
              </h2>
              {currentUser.addresses.length > 0 && (
                <button
                  type="button"
                  onClick={() => setUseNewAddress(!useNewAddress)}
                  className="text-xs font-bold text-terracotta-700 hover:underline"
                >
                  {useNewAddress ? 'Choose Saved Address' : '+ Add New Address'}
                </button>
              )}
            </div>

            {!useNewAddress && currentUser.addresses.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {currentUser.addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`cursor-pointer rounded-2xl border p-4 text-sm transition ${
                      selectedAddressId === addr.id
                        ? 'border-terracotta-600 bg-terracotta-50/40'
                        : 'border-cream-200 hover:border-cream-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-charcoal-900">{addr.label}</span>
                      <input
                        type="radio"
                        name="savedAddress"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="accent-terracotta-600"
                      />
                    </div>
                    <p className="mt-1 text-xs font-semibold">{addr.fullName}</p>
                    <p className="text-xs text-charcoal-700">
                      {addr.line1}, {addr.area}, {addr.city} - {addr.pincode}
                    </p>
                    <p className="mt-1 text-xs text-charcoal-700">{addr.phone}</p>
                  </label>
                ))}
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={newAddr.fullName}
                  onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                  className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Phone Number *"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="House / Flat / Street Address *"
                  value={newAddr.line1}
                  onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                  className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Area / Locality"
                  value={newAddr.area}
                  onChange={(e) => setNewAddr({ ...newAddr, area: e.target.value })}
                  className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                />
                <select
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                >
                  {availableCities
                    .filter((c) => c !== 'All Cities')
                    .map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                </select>
                <input
                  type="text"
                  placeholder="State"
                  value={newAddr.state}
                  onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                  className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="PIN Code *"
                  value={newAddr.pincode}
                  onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                  className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
                />
                <label className="flex items-center gap-2 text-xs font-medium text-charcoal-800 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={saveNewToProfile}
                    onChange={(e) => setSaveNewToProfile(e.target.checked)}
                    className="accent-terracotta-600"
                  />
                  Save this address to my profile for future orders
                </label>
              </div>
            )}
          </div>

          {/* Step 2: Delivery Speed */}
          <div className="rounded-3xl border border-cream-200 bg-white p-6">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-charcoal-900">
              <Truck className="h-5 w-5 text-terracotta-600" /> 2. Delivery Option
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label
                className={`cursor-pointer rounded-2xl border p-4 ${
                  deliveryOption === 'standard'
                    ? 'border-terracotta-600 bg-terracotta-50/40'
                    : 'border-cream-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">Standard Local Courier</span>
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryOption === 'standard'}
                    onChange={() => setDeliveryOption('standard')}
                    className="accent-terracotta-600"
                  />
                </div>
                <p className="mt-1 text-xs text-charcoal-700">
                  2–3 days • {subtotal >= 1499 ? 'FREE' : formatINR(60)}
                </p>
              </label>

              <label
                className={`cursor-pointer rounded-2xl border p-4 ${
                  deliveryOption === 'express_local'
                    ? 'border-terracotta-600 bg-terracotta-50/40'
                    : 'border-cream-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">Express Same-Day Local</span>
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryOption === 'express_local'}
                    onChange={() => setDeliveryOption('express_local')}
                    className="accent-terracotta-600"
                  />
                </div>
                <p className="mt-1 text-xs text-charcoal-700">
                  Within 6 hours in same city • {formatINR(99)}
                </p>
              </label>
            </div>
          </div>

          {/* Step 3: Payment Method */}
          <div className="rounded-3xl border border-cream-200 bg-white p-6">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-charcoal-900">
              <ShieldCheck className="h-5 w-5 text-terracotta-600" /> 3. Payment Method
            </h2>

            {!ENV_CONFIG.hasLivePaymentKey && (
              <div className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Live payment gateway keys are hidden/not configured in this environment. You can place real <strong>Cash on Delivery</strong> orders or test <strong>Demo Payment</strong> options (no real money is collected).
                </span>
              </div>
            )}

            <div className="mt-4 space-y-3">
              <label
                className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 ${
                  paymentMethod === 'COD'
                    ? 'border-terracotta-600 bg-terracotta-50/40'
                    : 'border-cream-200'
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-charcoal-900">
                    Cash on Delivery (COD)
                  </p>
                  <p className="text-xs text-charcoal-700">
                    Pay via cash or UPI to the local store rider when your parcel arrives.
                  </p>
                </div>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="accent-terracotta-600"
                />
              </label>

              <label
                className={`block cursor-pointer rounded-2xl border p-4 ${
                  paymentMethod === 'UPI_DEMO'
                    ? 'border-terracotta-600 bg-terracotta-50/40'
                    : 'border-cream-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-terracotta-600" />
                    <span className="text-sm font-bold text-charcoal-900">
                      UPI {ENV_CONFIG.hasLivePaymentKey ? '' : '(Demo Payment Option)'}
                    </span>
                  </div>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'UPI_DEMO'}
                    onChange={() => setPaymentMethod('UPI_DEMO')}
                    className="accent-terracotta-600"
                  />
                </div>
                {paymentMethod === 'UPI_DEMO' && (
                  <div className="mt-3">
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="Enter UPI ID (e.g. name@okaxis)"
                      className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                )}
              </label>

              <label
                className={`block cursor-pointer rounded-2xl border p-4 ${
                  paymentMethod === 'CARD_DEMO'
                    ? 'border-terracotta-600 bg-terracotta-50/40'
                    : 'border-cream-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-terracotta-600" />
                    <span className="text-sm font-bold text-charcoal-900">
                      Credit / Debit Card{' '}
                      {ENV_CONFIG.hasLivePaymentKey ? '' : '(Demo Payment Option)'}
                    </span>
                  </div>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'CARD_DEMO'}
                    onChange={() => setPaymentMethod('CARD_DEMO')}
                    className="accent-terracotta-600"
                  />
                </div>
                {paymentMethod === 'CARD_DEMO' && (
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={`•••• •••• •••• ${cardLast4}`}
                      onChange={(e) => setCardLast4(e.target.value.slice(-4))}
                      placeholder="Test Card Number"
                      className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs sm:col-span-2"
                    />
                    <input
                      type="text"
                      defaultValue="12/29"
                      placeholder="MM/YY"
                      className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                )}
              </label>

              <label
                className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 ${
                  paymentMethod === 'NETBANKING_DEMO'
                    ? 'border-terracotta-600 bg-terracotta-50/40'
                    : 'border-cream-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Landmark className="h-4 w-4 text-terracotta-600" />
                  <span className="text-sm font-bold text-charcoal-900">
                    NetBanking {ENV_CONFIG.hasLivePaymentKey ? '' : '(Demo Payment Option)'}
                  </span>
                </div>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'NETBANKING_DEMO'}
                  onChange={() => setPaymentMethod('NETBANKING_DEMO')}
                  className="accent-terracotta-600"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Order Review & Coupon */}
        <div className="lg:col-span-4">
          <div className="sticky top-28 rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-charcoal-900">
              Order Review
            </h2>

            <div className="mt-4 max-h-60 space-y-3 overflow-y-auto border-b border-cream-200 pb-4">
              {detailedItems.map(({ item, product, shop }) => (
                <div key={item.id} className="flex justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-charcoal-900">{product.name}</p>
                    <p className="text-charcoal-700">
                      {shop.name} • {item.size} × {item.quantity}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold">
                    {formatINR(product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold uppercase text-charcoal-800">
                Promo Coupon
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="LOCAL10 / VASTRA15"
                  className="flex-1 rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-bold text-white"
                >
                  Apply
                </button>
              </div>
              {appliedCouponCode && (
                <p className="mt-1 text-xs font-semibold text-emerald-700">
                  ✓ {appliedCouponCode} applied (-{formatINR(discount)})
                </p>
              )}
            </div>

            <div className="mt-4 space-y-2 border-t border-cream-200 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-charcoal-700">Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon Discount</span>
                  <span>−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-charcoal-700">Delivery</span>
                <span>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</span>
              </div>
              <div className="flex justify-between border-t border-cream-200 pt-2 text-base font-bold text-charcoal-900">
                <span>Payable Total</span>
                <span>{formatINR(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 w-full rounded-2xl bg-terracotta-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-terracotta-700"
            >
              {paymentMethod === 'COD'
                ? `Place COD Order (${formatINR(grandTotal)})`
                : ENV_CONFIG.hasLivePaymentKey
                ? `Pay ${formatINR(grandTotal)}`
                : `Place Demo Order (${formatINR(grandTotal)})`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
