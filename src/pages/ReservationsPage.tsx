import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ExternalLink, MapPin, Store } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR, getGoogleMapsUrl } from '../utils/helpers';

export const ReservationsPage: React.FC = () => {
  const { state, currentUser, updateReservationStatus } = useMarketplace();

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-bold text-charcoal-900">
          Sign In to View Store Pickup Passes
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

  const myRes = state.reservations.filter((r) => r.userId === currentUser.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-bold text-charcoal-900">
        Store Pickup Reservations
      </h1>
      <p className="text-sm text-charcoal-700">
        Visit the physical store once the shopkeeper confirms item availability, try it in person, and buy offline.
      </p>

      {myRes.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-cream-200 bg-white p-12 text-center">
          <Store className="mx-auto h-10 w-10 text-terracotta-600" />
          <p className="mt-3 font-display text-2xl font-bold text-charcoal-900">
            No Store Reservations Yet
          </p>
          <p className="mt-1 text-xs text-charcoal-700">
            Click &ldquo;Visit Store&rdquo; or &ldquo;Reserve for Store Pickup&rdquo; on any shop or product page.
          </p>
          <Link
            to="/shops"
            className="mt-4 inline-block rounded-full bg-terracotta-600 px-6 py-2.5 text-xs font-bold text-white"
          >
            Explore Local Shops
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {myRes.map((res) => (
            <div
              key={res.id}
              className="flex flex-col justify-between gap-5 rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <SmartImage
                  src={res.productImage}
                  alt={res.productName}
                  className="h-24 w-20 rounded-2xl object-cover"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-charcoal-700">
                      {res.id}
                    </span>
                    <span
                      className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                        res.status === 'Ready for Pickup'
                          ? 'bg-emerald-100 text-emerald-800'
                          : res.status === 'Cancelled'
                          ? 'bg-red-100 text-red-800'
                          : res.status === 'Collected'
                          ? 'bg-charcoal-900 text-white'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {res.status}
                    </span>
                  </div>
                  <Link
                    to={`/products/${res.productId}`}
                    className="mt-1 block text-base font-bold text-charcoal-900 hover:text-terracotta-600"
                  >
                    {res.productName}
                  </Link>
                  <p className="text-xs text-charcoal-700">
                    Size: <strong>{res.size}</strong> • Color: <strong>{res.color}</strong> • Qty{' '}
                    {res.quantity} • Store Price: <strong>{formatINR(res.price)}</strong>
                  </p>
                  <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-charcoal-800">
                    <MapPin className="h-3.5 w-3.5 text-terracotta-600" />
                    {res.shopName} — {res.shopAddress}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-charcoal-700">
                    <Calendar className="h-3.5 w-3.5 text-terracotta-600" />
                    Scheduled Visit: {res.pickupDate} ({res.pickupSlot})
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
                <a
                  href={getGoogleMapsUrl(res.shopAddress)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-cream-300 px-3.5 py-2 text-xs font-semibold text-charcoal-900 hover:bg-cream-100"
                >
                  Directions <ExternalLink className="h-3.5 w-3.5" />
                </a>
                {res.status !== 'Cancelled' && res.status !== 'Collected' && (
                  <button
                    type="button"
                    onClick={() => updateReservationStatus(res.id, 'Cancelled')}
                    className="rounded-xl border border-maroon-700 px-3.5 py-2 text-xs font-semibold text-maroon-700 hover:bg-maroon-700 hover:text-white"
                  >
                    Cancel Reservation
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
