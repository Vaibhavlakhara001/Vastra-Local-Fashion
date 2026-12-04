import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Store } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { AudienceType, ClothingCategory } from '../types/marketplace';

const ALL_CATEGORIES: ClothingCategory[] = [
  'Ethnic',
  'Casual',
  'Western',
  'Sports',
  'Swimwear',
  'Footwear',
  'Accessories',
];
const ALL_AUDIENCES: AudienceType[] = ['Men', 'Women', 'Kids'];

export const SellerRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { availableCities, registerSeller, notify } = useMarketplace();

  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [shopName, setShopName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('Delhi');
  const [customCity, setCustomCity] = useState('');
  const [area, setArea] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [address, setAddress] = useState('');
  const [openingHours, setOpeningHours] = useState('10:30 AM – 9:00 PM (All Days)');
  const [categories, setCategories] = useState<ClothingCategory[]>(['Ethnic', 'Casual']);
  const [audiences, setAudiences] = useState<AudienceType[]>(['Men', 'Women', 'Kids']);
  const [onlineDeliveryAvailable, setOnlineDeliveryAvailable] = useState(true);
  const [offlineVisitAvailable, setOfflineVisitAvailable] = useState(true);
  const [priceTier, setPriceTier] = useState<'Budget' | 'Mid-Range' | 'Premium'>('Mid-Range');
  const [logoUrl, setLogoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');

  const toggleCategory = (cat: ClothingCategory) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleAudience = (aud: AudienceType) => {
    setAudiences((prev) =>
      prev.includes(aud) ? prev.filter((a) => a !== aud) : [...prev, aud]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCity = city === '__custom__' ? customCity.trim() : city;
    if (!finalCity || !shopName.trim() || !ownerName.trim() || !email.trim()) {
      notify('Please complete all required shop & owner details.', 'error');
      return;
    }

    const res = registerSeller({
      ownerName,
      email,
      password,
      phone,
      shopName,
      tagline,
      description,
      city: finalCity,
      area,
      state: stateName || 'India',
      pincode,
      address,
      openingHours,
      categories,
      audiences,
      onlineDeliveryAvailable,
      offlineVisitAvailable,
      priceTier,
      logoUrl,
      bannerUrl,
    });

    if (!res.ok) {
      notify(res.error || 'Registration failed', 'error');
      return;
    }
    navigate('/seller/dashboard');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl bg-gradient-to-br from-charcoal-950 to-maroon-800 p-8 text-white">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-terracotta-200">
          <Store className="h-3.5 w-3.5" /> Partner With VASTRA
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
          Become a Seller — Register Your Local Clothing Shop
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-cream-200">
          Create your digital storefront in minutes. Reach shoppers in your city for both online delivery and offline store visits. New stores undergo quick admin verification before public listing.
        </p>

        <div className="mt-5 flex flex-wrap gap-4 text-xs text-cream-100">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Dedicated Storefront URL
          </span>
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Men, Women, Kids &amp; Footwear Support
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-4 w-4 text-terracotta-200" /> Verified Shop Badge
          </span>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-6 rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8"
      >
        {/* Owner Details */}
        <div>
          <h2 className="font-display text-2xl font-bold text-charcoal-900">
            1. Owner Account Details
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Owner Full Name *"
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Business Phone / WhatsApp *"
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Login Email Address *"
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create Dashboard Password *"
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Shop Identity */}
        <div className="border-t border-cream-200 pt-6">
          <h2 className="font-display text-2xl font-bold text-charcoal-900">
            2. Shop Profile &amp; Location
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="Shop Name (e.g. Kapoor Heritage Wear) *"
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Short Tagline (e.g. Authentic Kurtas Since 1995)"
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
            />

            <div>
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
                <option value="__custom__">+ Enter Other City</option>
              </select>
              {city === '__custom__' && (
                <input
                  type="text"
                  required
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder="Enter Your City Name *"
                  className="mt-2 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
              )}
            </div>

            <input
              type="text"
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Area / Market (e.g. Lajpat Nagar) *"
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              placeholder="State *"
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              placeholder="PIN Code *"
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Complete Street Address *"
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm sm:col-span-2"
            />
            <input
              type="text"
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              placeholder="Opening Hours (e.g. 10:30 AM – 9:00 PM)"
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <select
              value={priceTier}
              onChange={(e) =>
                setPriceTier(e.target.value as 'Budget' | 'Mid-Range' | 'Premium')
              }
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
            >
              <option value="Budget">Price Tier: Budget</option>
              <option value="Mid-Range">Price Tier: Mid-Range</option>
              <option value="Premium">Price Tier: Premium</option>
            </select>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell customers about your specialties, fabrics, and heritage..."
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm sm:col-span-2"
            />
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="Shop Logo Image URL (optional)"
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <input
              type="url"
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
              placeholder="Shop Banner Image URL (optional)"
              className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Categories & Fulfilment */}
        <div className="border-t border-cream-200 pt-6">
          <h2 className="font-display text-2xl font-bold text-charcoal-900">
            3. Collections &amp; Shopping Options
          </h2>

          <div className="mt-4">
            <p className="mb-2 text-xs font-bold uppercase text-charcoal-800">
              Who Do You Stock For?
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_AUDIENCES.map((aud) => (
                <button
                  key={aud}
                  type="button"
                  onClick={() => toggleAudience(aud)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    audiences.includes(aud)
                      ? 'bg-maroon-700 text-white'
                      : 'bg-cream-100 text-charcoal-800'
                  }`}
                >
                  {aud}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-xs font-bold uppercase text-charcoal-800">
              Clothing &amp; Apparel Categories
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    categories.includes(cat)
                      ? 'bg-terracotta-600 text-white'
                      : 'bg-cream-100 text-charcoal-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-6 text-sm font-medium">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={onlineDeliveryAvailable}
                onChange={(e) => setOnlineDeliveryAvailable(e.target.checked)}
                className="accent-terracotta-600"
              />
              Enable Online Delivery
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={offlineVisitAvailable}
                onChange={(e) => setOfflineVisitAvailable(e.target.checked)}
                className="accent-terracotta-600"
              />
              Enable Offline Store Visit &amp; Pickup Reservations
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-cream-200 pt-6">
          <Link to="/login" className="text-xs font-semibold text-charcoal-700 underline">
            Already registered? Sign in to Seller Dashboard
          </Link>
          <button
            type="submit"
            className="rounded-full bg-terracotta-600 px-8 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-terracotta-700"
          >
            Submit Shop for Verification →
          </button>
        </div>
      </form>
    </div>
  );
};
