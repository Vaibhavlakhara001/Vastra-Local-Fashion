import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Edit3,
  Heart,
  MapPin,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  User,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { AudienceType, SavedAddress } from '../types/marketplace';
import { getInitials } from '../utils/helpers';

export const ProfilePage: React.FC = () => {
  const {
    state,
    currentUser,
    activeWishlist,
    availableCities,
    updateProfile,
    setSelectedCity,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    notify,
  } = useMarketplace();

  const [editingProfile, setEditingProfile] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [customCity, setCustomCity] = useState('');
  const [bio, setBio] = useState('');
  const [preferredAudience, setPreferredAudience] = useState<AudienceType | 'All'>('All');
  const [preferredSize, setPreferredSize] = useState('M');

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState<string | null>(null);
  const [addrForm, setAddrForm] = useState<Omit<SavedAddress, 'id'>>({
    label: 'Home',
    fullName: '',
    phone: '',
    line1: '',
    area: '',
    city: 'Delhi',
    state: '',
    pincode: '',
    isDefault: false,
  });

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name);
    setPhone(currentUser.phone);
    setCity(currentUser.city);
    setBio(currentUser.bio || '');
    setPreferredAudience(currentUser.preferredAudience || 'All');
    setPreferredSize(currentUser.preferredSize || 'M');
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-bold text-charcoal-900">
          Sign In to View Your Unique Profile
        </h1>
        <p className="mt-2 text-sm text-charcoal-700">
          Each customer has a personal editable profile, saved city addresses, order history, and store pickup passes.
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

  const userOrders = state.orders.filter((o) => o.userId === currentUser.id);
  const userReservations = state.reservations.filter((r) => r.userId === currentUser.id);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCity = city === '__custom__' ? customCity.trim() || 'Delhi' : city;
    updateProfile({
      name: name.trim(),
      phone: phone.trim(),
      city: finalCity,
      bio: bio.trim(),
      preferredAudience,
      preferredSize,
    });
    setSelectedCity(finalCity);
    setEditingProfile(false);
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrForm.line1.trim() || !addrForm.pincode.trim()) {
      notify('Please provide street address and PIN code.', 'error');
      return;
    }
    if (editingAddrId) {
      updateAddress(editingAddrId, addrForm);
    } else {
      addAddress(addrForm);
    }
    setShowAddrForm(false);
    setEditingAddrId(null);
  };

  const openEditAddr = (addr: SavedAddress) => {
    setEditingAddrId(addr.id);
    setAddrForm({
      label: addr.label,
      fullName: addr.fullName,
      phone: addr.phone,
      line1: addr.line1,
      area: addr.area,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      isDefault: addr.isDefault,
    });
    setShowAddrForm(true);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Profile Hero Card */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-maroon-700 to-terracotta-600 font-display text-3xl font-bold text-white shadow-md">
              {getInitials(currentUser.name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-3xl font-bold text-charcoal-900">
                  {currentUser.name}
                </h1>
                <span className="rounded-full bg-cream-100 px-3 py-0.5 text-xs font-bold uppercase text-terracotta-700">
                  {currentUser.role}
                </span>
              </div>
              <p className="text-sm text-charcoal-700">
                {currentUser.email} • {currentUser.phone}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-charcoal-800">
                <MapPin className="h-3.5 w-3.5 text-terracotta-600" />
                Home City: {currentUser.city} • Preferred: {currentUser.preferredAudience || 'All'} (Size{' '}
                {currentUser.preferredSize || 'M'})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditingProfile(!editingProfile)}
            className="inline-flex items-center gap-2 rounded-full border border-charcoal-900 px-5 py-2.5 text-xs font-bold text-charcoal-900 transition hover:bg-charcoal-900 hover:text-white"
          >
            <Edit3 className="h-3.5 w-3.5" />
            {editingProfile ? 'Cancel Edit' : 'Edit My Profile'}
          </button>
        </div>

        {currentUser.bio && !editingProfile && (
          <p className="mt-4 rounded-2xl bg-cream-50 p-3.5 text-sm text-charcoal-700">
            {currentUser.bio}
          </p>
        )}

        {/* Editable Unique Profile Form */}
        {editingProfile && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 grid gap-4 rounded-2xl border border-cream-200 bg-cream-50 p-5 sm:grid-cols-2"
          >
            <div>
              <label className="mb-1 block text-xs font-bold text-charcoal-800">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-charcoal-800">
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-charcoal-800">
                Your City (Auto-filters local shops)
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
              >
                {availableCities
                  .filter((c) => c !== 'All Cities')
                  .map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                <option value="__custom__">+ Enter Another Indian City</option>
              </select>
              {city === '__custom__' && (
                <input
                  type="text"
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder="Type city name (e.g. Indore, Kochi)"
                  className="mt-2 w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-charcoal-800">
                  Style Focus
                </label>
                <select
                  value={preferredAudience}
                  onChange={(e) =>
                    setPreferredAudience(e.target.value as AudienceType | 'All')
                  }
                  className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="All">All Styles</option>
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Kids">Kids</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-charcoal-800">
                  Preferred Size
                </label>
                <select
                  value={preferredSize}
                  onChange={(e) => setPreferredSize(e.target.value)}
                  className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
                >
                  {['S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-charcoal-800">
                Personal Style Bio
              </label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-terracotta-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-terracotta-700"
              >
                <Check className="h-4 w-4" /> Save Profile Changes
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Quick Activity Tiles */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Link
          to="/orders"
          className="flex items-center justify-between rounded-2xl border border-cream-200 bg-white p-5 transition hover:border-terracotta-500"
        >
          <div>
            <p className="text-xs font-bold uppercase text-charcoal-700">My Orders</p>
            <p className="mt-1 text-2xl font-bold text-charcoal-900">{userOrders.length}</p>
          </div>
          <ShoppingBag className="h-7 w-7 text-terracotta-600" />
        </Link>

        <Link
          to="/reservations"
          className="flex items-center justify-between rounded-2xl border border-cream-200 bg-white p-5 transition hover:border-terracotta-500"
        >
          <div>
            <p className="text-xs font-bold uppercase text-charcoal-700">Store Pickups</p>
            <p className="mt-1 text-2xl font-bold text-charcoal-900">
              {userReservations.length}
            </p>
          </div>
          <Store className="h-7 w-7 text-terracotta-600" />
        </Link>

        <Link
          to="/wishlist"
          className="flex items-center justify-between rounded-2xl border border-cream-200 bg-white p-5 transition hover:border-terracotta-500"
        >
          <div>
            <p className="text-xs font-bold uppercase text-charcoal-700">Wishlist</p>
            <p className="mt-1 text-2xl font-bold text-charcoal-900">
              {activeWishlist.length}
            </p>
          </div>
          <Heart className="h-7 w-7 text-maroon-600" />
        </Link>
      </div>

      {/* Saved Delivery Addresses */}
      <div className="mt-8 rounded-3xl border border-cream-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-charcoal-900">
              Saved Delivery Addresses
            </h2>
            <p className="text-xs text-charcoal-700">
              Stored privately for {currentUser.name}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingAddrId(null);
              setAddrForm({
                label: 'Home',
                fullName: currentUser.name,
                phone: currentUser.phone,
                line1: '',
                area: '',
                city: currentUser.city,
                state: '',
                pincode: '',
                isDefault: currentUser.addresses.length === 0,
              });
              setShowAddrForm(!showAddrForm);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-charcoal-900 px-4 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Add Address
          </button>
        </div>

        {showAddrForm && (
          <form
            onSubmit={handleSaveAddress}
            className="mt-5 grid gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-4 sm:grid-cols-2"
          >
            <input
              type="text"
              placeholder="Label (Home / Office)"
              value={addrForm.label}
              onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
              className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Recipient Name"
              value={addrForm.fullName}
              onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
              className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Street / Flat / Building *"
              value={addrForm.line1}
              onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
              className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm sm:col-span-2"
            />
            <input
              type="text"
              placeholder="Area / Locality"
              value={addrForm.area}
              onChange={(e) => setAddrForm({ ...addrForm, area: e.target.value })}
              className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="City *"
              value={addrForm.city}
              onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
              className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="PIN Code *"
              value={addrForm.pincode}
              onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
              className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Phone *"
              value={addrForm.phone}
              onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
              className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
            />
            <div className="flex items-center justify-between sm:col-span-2">
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={Boolean(addrForm.isDefault)}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, isDefault: e.target.checked })
                  }
                  className="accent-terracotta-600"
                />
                Set as Default Address
              </label>
              <button
                type="submit"
                className="rounded-xl bg-terracotta-600 px-5 py-2 text-xs font-bold text-white"
              >
                Save Address
              </button>
            </div>
          </form>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {currentUser.addresses.length === 0 ? (
            <p className="text-sm text-charcoal-700">No saved delivery addresses yet.</p>
          ) : (
            currentUser.addresses.map((addr) => (
              <div
                key={addr.id}
                className="rounded-2xl border border-cream-200 bg-cream-50/70 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-charcoal-900">{addr.label}</span>
                  {addr.isDefault ? (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      Default
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDefaultAddress(addr.id)}
                      className="text-xs font-semibold text-terracotta-700 hover:underline"
                    >
                      Make Default
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs font-semibold">{addr.fullName}</p>
                <p className="text-xs text-charcoal-700">
                  {addr.line1}, {addr.area}, {addr.city} - {addr.pincode}
                </p>
                <p className="text-xs text-charcoal-700">{addr.phone}</p>
                <div className="mt-3 flex gap-3 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => openEditAddr(addr)}
                    className="text-charcoal-900 hover:text-terracotta-600"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteAddress(addr.id)}
                    className="inline-flex items-center gap-1 text-maroon-700 hover:underline"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Role Shortcuts */}
      {(currentUser.role === 'seller' || currentUser.role === 'admin') && (
        <div className="mt-6 flex flex-wrap gap-3 rounded-2xl border border-cream-300 bg-cream-100 p-4">
          <User className="h-5 w-5 text-terracotta-700" />
          <span className="text-sm font-semibold text-charcoal-900">
            Account Role Shortcuts:
          </span>
          <Link
            to="/seller/dashboard"
            className="text-sm font-bold text-maroon-700 underline"
          >
            Open Seller Dashboard
          </Link>
          {currentUser.role === 'admin' && (
            <Link to="/admin" className="text-sm font-bold text-terracotta-700 underline">
              Open Admin Dashboard
            </Link>
          )}
        </div>
      )}
    </div>
  );
};
