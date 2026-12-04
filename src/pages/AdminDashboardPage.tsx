import React, { useState } from 'react';
import {
  CheckCircle2,
  Flag,
  Image as ImageIcon,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
  XCircle,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { OrderStatus } from '../types/marketplace';
import { formatINR } from '../utils/helpers';

export const AdminDashboardPage: React.FC = () => {
  const {
    state,
    currentUser,
    loginAsDemoUser,
    verifyShop,
    toggleFeaturedShop,
    toggleBlockUser,
    updateProduct,
    updateOrderStatus,
    resolveReport,
    deleteReview,
    updateBanner,
  } = useMarketplace();

  const [tab, setTab] = useState<
    'shops' | 'users' | 'products' | 'orders' | 'reports' | 'banners'
  >('shops');

  const activeBanner = state.banners[0];
  const [bannerHeadline, setBannerHeadline] = useState(activeBanner?.headline || '');
  const [bannerSubtext, setBannerSubtext] = useState(activeBanner?.subtext || '');
  const [bannerBadge, setBannerBadge] = useState(activeBanner?.badge || '');

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShieldCheck className="mx-auto h-12 w-12 text-maroon-700" />
        <h1 className="mt-4 font-display text-4xl font-bold text-charcoal-900">
          Admin Role Required
        </h1>
        <p className="mt-2 text-sm text-charcoal-700">
          Role-based access control restricts this dashboard to VASTRA administrators. You can switch to the Demo Admin account below to test shop verification and marketplace moderation.
        </p>
        <button
          type="button"
          onClick={() => loginAsDemoUser('user-admin-1')}
          className="mt-6 rounded-full bg-maroon-700 px-7 py-3 text-sm font-bold text-white hover:bg-maroon-800"
        >
          Sign In as Demo Admin
        </button>
      </div>
    );
  }

  const pendingShops = state.shops.filter((s) => s.verificationStatus === 'pending');
  const gmv = state.orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((s, o) => s + o.total, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream-200 pb-6">
        <div>
          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-maroon-700">
            <ShieldCheck className="h-4 w-4" /> Role-Protected Operations Console
          </span>
          <h1 className="mt-1 font-display text-4xl font-bold text-charcoal-900">
            VASTRA Admin Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap gap-3 text-xs">
          <div className="rounded-2xl border border-cream-200 bg-white px-4 py-2.5">
            <span className="text-charcoal-700">Marketplace GMV</span>
            <p className="text-lg font-bold text-charcoal-900">{formatINR(gmv)}</p>
          </div>
          <div className="rounded-2xl border border-cream-200 bg-white px-4 py-2.5">
            <span className="text-charcoal-700">Pending Approvals</span>
            <p className="text-lg font-bold text-terracotta-700">{pendingShops.length}</p>
          </div>
          <div className="rounded-2xl border border-cream-200 bg-white px-4 py-2.5">
            <span className="text-charcoal-700">Total Users</span>
            <p className="text-lg font-bold text-charcoal-900">{state.users.length}</p>
          </div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ['shops', `Shops & Verification (${state.shops.length})`],
            ['users', `Users (${state.users.length})`],
            ['products', `Products (${state.products.length})`],
            ['orders', `Orders (${state.orders.length})`],
            ['reports', `Reports & Reviews (${state.reports.length})`],
            ['banners', 'Homepage Banners'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === key
                ? 'bg-maroon-700 text-white'
                : 'border border-cream-200 bg-white text-charcoal-800 hover:bg-cream-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'shops' && (
        <div className="mt-6 space-y-4">
          {state.shops.map((shop) => (
            <div
              key={shop.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-cream-200 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <img
                  src={shop.logoUrl}
                  alt={shop.name}
                  className="h-14 w-14 rounded-xl object-cover"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-2xl font-bold text-charcoal-900">
                      {shop.name}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        shop.verificationStatus === 'verified'
                          ? 'bg-emerald-100 text-emerald-800'
                          : shop.verificationStatus === 'pending'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {shop.verificationStatus}
                    </span>
                  </div>
                  <p className="text-xs text-charcoal-700">
                    {shop.area}, {shop.city} ({shop.pincode}) • {shop.phone}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {shop.verificationStatus !== 'verified' && (
                  <button
                    type="button"
                    onClick={() => verifyShop(shop.id, 'verified')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Verify
                  </button>
                )}
                {shop.verificationStatus !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => verifyShop(shop.id, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-xl border border-maroon-700 px-3.5 py-2 text-xs font-bold text-maroon-700 hover:bg-maroon-700 hover:text-white"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => toggleFeaturedShop(shop.id)}
                  className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-bold ${
                    shop.isFeatured
                      ? 'bg-gold-500 text-charcoal-950'
                      : 'border border-cream-300 bg-cream-50 text-charcoal-800'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {shop.isFeatured ? 'Featured on Home' : 'Feature'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="mt-6 space-y-3">
          {state.users.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cream-200 bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-terracotta-600" />
                <div>
                  <p className="text-sm font-bold text-charcoal-900">
                    {u.name}{' '}
                    <span className="ml-1 rounded-full bg-cream-100 px-2 py-0.5 text-[10px] uppercase">
                      {u.role}
                    </span>
                  </p>
                  <p className="text-xs text-charcoal-700">
                    {u.email} • {u.city}
                  </p>
                </div>
              </div>
              {u.role !== 'admin' && (
                <button
                  type="button"
                  onClick={() => toggleBlockUser(u.id)}
                  className={`rounded-xl px-4 py-1.5 text-xs font-bold ${
                    u.isBlocked
                      ? 'bg-emerald-700 text-white'
                      : 'border border-maroon-700 text-maroon-700'
                  }`}
                >
                  {u.isBlocked ? 'Unblock Account' : 'Suspend Account'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'products' && (
        <div className="mt-6 space-y-3">
          {state.products.map((p) => {
            const shop = state.shops.find((s) => s.id === p.shopId);
            return (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-white p-4 text-sm"
              >
                <div>
                  <p className="font-bold text-charcoal-900">{p.name}</p>
                  <p className="text-xs text-charcoal-700">
                    {shop?.name} ({shop?.city}) • {p.audience} • {p.category} •{' '}
                    {formatINR(p.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => updateProduct(p.id, { isActive: !p.isActive })}
                  className={`rounded-xl px-4 py-1.5 text-xs font-bold ${
                    p.isActive
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {p.isActive ? 'Visible in Catalog' : 'Hidden by Admin'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'orders' && (
        <div className="mt-6 space-y-3">
          {state.orders.map((o) => (
            <div
              key={o.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-white p-4 text-sm"
            >
              <div>
                <p className="font-mono font-bold text-charcoal-900">{o.id}</p>
                <p className="text-xs text-charcoal-700">
                  {o.customerName} • {formatINR(o.total)} • {o.paymentNote}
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
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
              <Flag className="h-5 w-5 text-maroon-700" /> Reported Items
            </h2>
            {state.reports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-2xl border border-cream-200 bg-white p-4 text-xs"
              >
                <p className="font-bold text-charcoal-900">{rep.targetLabel}</p>
                <p className="mt-1 text-charcoal-700">Reason: {rep.reason}</p>
                <p className="mt-1 text-charcoal-700/70">
                  Status: <strong className="uppercase">{rep.status}</strong>
                </p>
                {rep.status === 'open' && (
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => resolveReport(rep.id, 'resolved')}
                      className="rounded-lg bg-emerald-700 px-3 py-1 font-bold text-white"
                    >
                      Resolve
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveReport(rep.id, 'dismissed')}
                      className="rounded-lg border border-cream-300 px-3 py-1 font-bold"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
              <Store className="h-5 w-5 text-terracotta-600" /> Recent Reviews
            </h2>
            {state.reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-cream-200 bg-white p-4 text-xs"
              >
                <div>
                  <p className="font-bold text-charcoal-900">
                    {rev.title} (★ {rev.rating})
                  </p>
                  <p className="mt-1 text-charcoal-700">{rev.comment}</p>
                  <p className="mt-1 text-charcoal-700/70">By {rev.userName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteReview(rev.id)}
                  className="shrink-0 rounded-lg border border-maroon-700 px-2.5 py-1 font-bold text-maroon-700"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'banners' && activeBanner && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateBanner({
              ...activeBanner,
              badge: bannerBadge,
              headline: bannerHeadline,
              subtext: bannerSubtext,
            });
          }}
          className="mt-6 max-w-2xl space-y-4 rounded-3xl border border-cream-200 bg-white p-6"
        >
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
            <ImageIcon className="h-5 w-5 text-terracotta-600" /> Manage Homepage Hero Banner
          </h2>
          <div>
            <label className="mb-1 block text-xs font-bold">Announcement Badge</label>
            <input
              type="text"
              value={bannerBadge}
              onChange={(e) => setBannerBadge(e.target.value)}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Hero Headline</label>
            <input
              type="text"
              value={bannerHeadline}
              onChange={(e) => setBannerHeadline(e.target.value)}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Subtext</label>
            <textarea
              rows={3}
              value={bannerSubtext}
              onChange={(e) => setBannerSubtext(e.target.value)}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-terracotta-600 px-6 py-2.5 text-sm font-bold text-white"
          >
            Update Live Homepage Banner
          </button>
        </form>
      )}
    </div>
  );
};
