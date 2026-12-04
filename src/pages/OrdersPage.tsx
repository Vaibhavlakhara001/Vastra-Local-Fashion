import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Package, XCircle } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../utils/helpers';

export const OrdersPage: React.FC = () => {
  const { state, currentUser, updateOrderStatus } = useMarketplace();

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-bold text-charcoal-900">
          Sign In to Track Your Orders
        </h1>
        <Link
          to="/login"
          className="mt-5 inline-block rounded-full bg-terracotta-600 px-6 py-3 text-sm font-bold text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const myOrders = state.orders.filter((o) => o.userId === currentUser.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-bold text-charcoal-900">
        My Orders &amp; Live Tracking
      </h1>
      <p className="text-sm text-charcoal-700">
        Track deliveries from local stores or cancel unshipped orders (stock is restored automatically).
      </p>

      {myOrders.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-cream-200 bg-white p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-terracotta-600" />
          <p className="mt-3 font-display text-2xl font-bold text-charcoal-900">
            No Orders Placed Yet
          </p>
          <Link
            to="/products"
            className="mt-4 inline-block rounded-full bg-terracotta-600 px-6 py-2.5 text-xs font-bold text-white"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {myOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 pb-4">
                <div>
                  <p className="font-mono text-sm font-bold text-charcoal-900">
                    {order.id}
                  </p>
                  <p className="text-xs text-charcoal-700">
                    Placed on {new Date(order.createdAt).toLocaleDateString()} •{' '}
                    {order.paymentNote}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      order.status === 'Cancelled'
                        ? 'bg-red-100 text-red-800'
                        : order.status === 'Delivered'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-terracotta-50 text-terracotta-800'
                    }`}
                  >
                    {order.status}
                  </span>

                  {(order.status === 'Placed' || order.status === 'Confirmed') && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'Cancelled')}
                      className="inline-flex items-center gap-1 rounded-full border border-maroon-700 px-3 py-1 text-xs font-semibold text-maroon-700 hover:bg-maroon-700 hover:text-white"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancel Order
                    </button>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div className="mt-4 space-y-3">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4">
                    <SmartImage
                      src={item.productImage}
                      alt={item.productName}
                      className="h-16 w-14 rounded-xl object-cover"
                    />
                    <div className="flex-1 text-sm">
                      <Link
                        to={`/products/${item.productId}`}
                        className="font-bold text-charcoal-900 hover:text-terracotta-600"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-xs text-charcoal-700">
                        {item.shopName} • Size {item.size} • {item.color} • Qty{' '}
                        {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-bold">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Tracking Timeline */}
              <div className="mt-5 rounded-2xl bg-cream-50 p-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-charcoal-800">
                  Order Tracking • Estimated Delivery: {order.estimatedDelivery}
                </p>
                <div className="grid gap-3 sm:grid-cols-5">
                  {order.timeline.map((step, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs">
                      {step.done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-charcoal-700/40" />
                      )}
                      <div>
                        <p
                          className={`font-semibold ${
                            step.done ? 'text-charcoal-900' : 'text-charcoal-700/60'
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="text-[11px] text-charcoal-700/70">{step.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-charcoal-700">
                <span>
                  Deliver to: {order.shippingAddress.line1}, {order.shippingAddress.city} -{' '}
                  {order.shippingAddress.pincode}
                </span>
                <span className="text-sm font-bold text-charcoal-900">
                  Order Total: {formatINR(order.total)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
