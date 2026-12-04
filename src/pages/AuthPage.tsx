import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Sparkles, Store, User } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    state,
    availableCities,
    login,
    loginAsDemoUser,
    registerCustomer,
    notify,
  } = useMarketplace();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Delhi');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      const res = login(email, password);
      if (!res.ok) {
        notify(res.error || 'Login failed', 'error');
        return;
      }
      navigate('/profile');
    } else {
      if (!name.trim() || !email.trim() || !password.trim()) {
        notify('Please complete all required fields.', 'error');
        return;
      }
      const res = registerCustomer({ name, email, password, phone, city });
      if (!res.ok) {
        notify(res.error || 'Registration failed', 'error');
        return;
      }
      navigate('/profile');
    }
  };

  const handleDemoLogin = (userId: string, role: string) => {
    loginAsDemoUser(userId);
    if (role === 'admin') navigate('/admin');
    else if (role === 'seller') navigate('/seller/dashboard');
    else navigate('/profile');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Login / Register Form */}
        <div className="rounded-3xl border border-cream-200 bg-white p-8 shadow-sm lg:col-span-7">
          <div className="flex gap-2 rounded-full bg-cream-100 p-1">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 rounded-full py-2 text-xs font-bold transition ${
                mode === 'login'
                  ? 'bg-charcoal-900 text-white'
                  : 'text-charcoal-800'
              }`}
            >
              Customer / Seller Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 rounded-full py-2 text-xs font-bold transition ${
                mode === 'register'
                  ? 'bg-terracotta-600 text-white'
                  : 'text-charcoal-800'
              }`}
            >
              Create Customer Account
            </button>
          </div>

          <h1 className="mt-6 font-display text-3xl font-bold text-charcoal-900">
            {mode === 'login' ? 'Welcome Back to VASTRA' : 'Create Your Unique Profile'}
          </h1>
          <p className="mt-1 text-xs text-charcoal-700">
            {mode === 'login'
              ? 'Sign in to manage your unique profile, track orders, or open your seller/admin dashboard.'
              : 'Get your own editable profile, saved city addresses, wishlist, and store pickup passes.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-bold text-charcoal-800">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Kapoor"
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-charcoal-800">
                      Phone Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-charcoal-800">
                      Your City *
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                    >
                      {availableCities
                        .filter((c) => c !== 'All Cities')
                        .map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-charcoal-800">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-charcoal-800">
                Password *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-terracotta-600 py-3.5 text-sm font-bold text-white transition hover:bg-terracotta-700"
            >
              {mode === 'login' ? 'Sign In' : 'Create My Account'}
            </button>
          </form>

          <div className="mt-6 border-t border-cream-200 pt-4 text-center text-xs text-charcoal-700">
            Are you a local shop owner?{' '}
            <Link to="/seller/register" className="font-bold text-maroon-700 hover:underline">
              Register your clothing shop here →
            </Link>
          </div>
        </div>

        {/* Instant Demo Accounts Switcher */}
        <div className="rounded-3xl border border-cream-300 bg-cream-100 p-6 lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-terracotta-700">
            <Sparkles className="h-3.5 w-3.5" /> Quick Demo Access
          </span>
          <h2 className="mt-3 font-display text-2xl font-bold text-charcoal-900">
            Try Any Role Instantly
          </h2>
          <p className="mt-1 text-xs text-charcoal-700">
            These clearly labeled demo accounts let you explore customer profiles, seller inventory tools, and admin moderation without an external database.
          </p>

          <div className="mt-5 space-y-2.5">
            {state.users.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => handleDemoLogin(u.id, u.role)}
                className="flex w-full items-center justify-between rounded-2xl border border-cream-200 bg-white p-3.5 text-left transition hover:border-terracotta-500"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream-100 text-terracotta-700">
                    {u.role === 'admin' ? (
                      <ShieldCheck className="h-4 w-4" />
                    ) : u.role === 'seller' ? (
                      <Store className="h-4 w-4" />
                    ) : (
                      <User className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-charcoal-900">{u.name}</p>
                    <p className="text-[11px] text-charcoal-700">
                      {u.email} • {u.city}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-cream-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-charcoal-900">
                  {u.role}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
