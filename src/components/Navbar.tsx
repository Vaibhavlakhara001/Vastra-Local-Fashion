import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  LogOut,
  MapPin,
  Menu,
  Navigation,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
  X,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { getInitials } from '../utils/helpers';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const {
    state,
    currentUser,
    activeCart,
    activeWishlist,
    availableCities,
    setSelectedCity,
    requestUserLocation,
    userCoords,
    logout,
  } = useMarketplace();

  const [searchTerm, setSearchTerm] = useState('');
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = activeCart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200 bg-white/95 backdrop-blur-md">
      {/* Top Announcement Bar */}
      <div className="bg-charcoal-900 px-4 py-2 text-center text-xs text-cream-100">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="font-medium tracking-wide">
            ✨ Har Local Dukaan, Ab Online — Use code{' '}
            <span className="rounded bg-terracotta-600 px-1.5 py-0.5 font-semibold text-white">
              LOCAL10
            </span>{' '}
            for 10% off at neighborhood shops
          </span>
          <span className="hidden text-cream-300 sm:inline">|</span>
          <Link
            to="/shops"
            className="underline decoration-terracotta-500 underline-offset-2 hover:text-white"
          >
            Shop Online or Visit Store Offline
          </Link>
          <span className="hidden text-cream-300 md:inline">|</span>
          <Link
            to="/seller/register"
            className="hidden font-semibold text-terracotta-200 hover:text-white md:inline"
          >
            Own a Clothing Shop? Register Free →
          </Link>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Mobile toggle + Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-charcoal-800 hover:bg-cream-100 lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-maroon-700 to-terracotta-600 font-display text-xl font-bold text-cream-50 shadow-sm">
              V
            </div>
            <div>
              <span className="block font-display text-2xl font-bold leading-none tracking-wide text-charcoal-900">
                VASTRA
              </span>
              <span className="hidden text-[10px] font-medium uppercase tracking-widest text-terracotta-700 sm:block">
                Local Fashion Marketplace
              </span>
            </div>
          </Link>
        </div>

        {/* City / Location Selector */}
        <div className="relative hidden md:block">
          <button
            type="button"
            onClick={() => {
              setCityMenuOpen(!cityMenuOpen);
              setUserMenuOpen(false);
            }}
            className="flex items-center gap-2 rounded-full border border-cream-300 bg-cream-50 px-3.5 py-2 text-xs font-semibold text-charcoal-800 transition hover:border-terracotta-500"
          >
            <MapPin className="h-4 w-4 text-terracotta-600" />
            <span>{state.selectedCity}</span>
            <ChevronDown className="h-3.5 w-3.5 text-charcoal-700" />
          </button>

          {cityMenuOpen && (
            <div className="absolute left-0 mt-2 w-64 rounded-2xl border border-cream-200 bg-white p-2 shadow-xl">
              <div className="mb-1.5 flex items-center justify-between px-2 py-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-700">
                  Select Your City
                </span>
                <button
                  type="button"
                  onClick={() => {
                    requestUserLocation();
                    setCityMenuOpen(false);
                  }}
                  className="flex items-center gap-1 text-[11px] font-semibold text-terracotta-600 hover:underline"
                >
                  <Navigation className="h-3 w-3" />
                  {userCoords ? 'GPS Active' : 'Use GPS'}
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {availableCities.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => {
                      setSelectedCity(city);
                      setCityMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                      state.selectedCity === city
                        ? 'bg-terracotta-50 font-semibold text-terracotta-700'
                        : 'text-charcoal-800 hover:bg-cream-100'
                    }`}
                  >
                    <span>{city}</span>
                    {state.selectedCity === city && (
                      <span className="h-2 w-2 rounded-full bg-terracotta-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Search Bar */}
        <form
          onSubmit={handleSearch}
          className="hidden max-w-md flex-1 items-center rounded-full border border-cream-300 bg-cream-50 px-3.5 py-1.5 focus-within:border-terracotta-500 focus-within:bg-white sm:flex"
        >
          <Search className="h-4 w-4 text-charcoal-700" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder='Search "black kurta", "sneakers", "Jaipur", shop...'
            className="w-full bg-transparent px-2.5 py-1 text-sm text-charcoal-900 placeholder:text-charcoal-700/60 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-charcoal-900 px-3.5 py-1 text-xs font-semibold text-cream-50 transition hover:bg-terracotta-600"
          >
            Search
          </button>
        </form>

        {/* Right Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <Link
            to="/wishlist"
            className="relative rounded-full p-2 text-charcoal-800 transition hover:bg-cream-100"
            title="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {activeWishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-maroon-600 px-1 text-[10px] font-bold text-white">
                {activeWishlist.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="relative rounded-full p-2 text-charcoal-800 transition hover:bg-cream-100"
            title="Shopping Cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta-600 px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Profile / Auth Dropdown */}
          <div className="relative">
            {currentUser ? (
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(!userMenuOpen);
                  setCityMenuOpen(false);
                }}
                className="flex items-center gap-2 rounded-full border border-cream-300 bg-cream-50 py-1 pl-1.5 pr-3 text-sm font-medium text-charcoal-900 transition hover:border-terracotta-500"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-maroon-700 text-xs font-bold text-white">
                  {getInitials(currentUser.name)}
                </span>
                <span className="hidden max-w-[100px] truncate sm:inline">
                  {currentUser.name.split(' ')[0]}
                </span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 rounded-full bg-charcoal-900 px-4 py-2 text-xs font-semibold text-cream-50 transition hover:bg-terracotta-600"
              >
                <User className="h-4 w-4" />
                <span>Sign In</span>
              </Link>
            )}

            {userMenuOpen && currentUser && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-cream-200 bg-white p-2 shadow-xl">
                <div className="border-b border-cream-200 px-3 py-2">
                  <p className="truncate text-sm font-bold text-charcoal-900">
                    {currentUser.name}
                  </p>
                  <p className="truncate text-xs text-charcoal-700">{currentUser.email}</p>
                  <span className="mt-1 inline-block rounded-full bg-cream-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-terracotta-700">
                    {currentUser.role} • {currentUser.city}
                  </span>
                </div>

                <div className="py-1 text-sm">
                  <Link
                    to="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-charcoal-800 hover:bg-cream-100"
                  >
                    <User className="h-4 w-4 text-terracotta-600" />
                    My Unique Profile
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-charcoal-800 hover:bg-cream-100"
                  >
                    <ShoppingBag className="h-4 w-4 text-terracotta-600" />
                    My Orders & Tracking
                  </Link>
                  <Link
                    to="/reservations"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-charcoal-800 hover:bg-cream-100"
                  >
                    <Store className="h-4 w-4 text-terracotta-600" />
                    Store Pickup Reservations
                  </Link>
                  {(currentUser.role === 'seller' || currentUser.role === 'admin') && (
                    <Link
                      to="/seller/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 font-semibold text-maroon-700 hover:bg-cream-100"
                    >
                      <Store className="h-4 w-4" />
                      Seller Dashboard
                    </Link>
                  )}
                  {currentUser.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 font-semibold text-terracotta-700 hover:bg-cream-100"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Admin Dashboard
                    </Link>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setUserMenuOpen(false);
                  }}
                  className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-cream-200 px-3 py-2 text-left text-sm font-medium text-maroon-700 hover:bg-terracotta-50"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Category Sub-Navigation */}
      <nav className="hidden border-t border-cream-200 bg-cream-50/70 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2 text-xs font-semibold uppercase tracking-wider text-charcoal-800">
          <div className="flex items-center gap-6">
            <Link to="/shops" className="text-terracotta-700 hover:text-terracotta-500">
              Explore Local Shops
            </Link>
            <Link to="/products" className="hover:text-terracotta-600">
              All Collections
            </Link>
            <Link to="/products?audience=Men" className="hover:text-terracotta-600">
              Men
            </Link>
            <Link to="/products?audience=Women" className="hover:text-terracotta-600">
              Women
            </Link>
            <Link to="/products?audience=Kids" className="hover:text-terracotta-600">
              Kids
            </Link>
            <Link to="/products?category=Ethnic" className="hover:text-terracotta-600">
              Ethnic
            </Link>
            <Link to="/products?category=Casual" className="hover:text-terracotta-600">
              Casual & Western
            </Link>
            <Link to="/products?category=Sports" className="hover:text-terracotta-600">
              Sports
            </Link>
            <Link to="/products?category=Swimwear" className="hover:text-terracotta-600">
              Swimwear &amp; Bikinis
            </Link>
            <Link to="/products?category=Footwear" className="hover:text-terracotta-600">
              Footwear
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/seller/register" className="text-maroon-700 hover:underline">
              Become a Seller
            </Link>
            <Link to="/admin" className="text-charcoal-700 hover:text-terracotta-600">
              Admin
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-cream-200 bg-white px-4 py-4 lg:hidden">
          <form
            onSubmit={handleSearch}
            className="mb-4 flex items-center rounded-xl border border-cream-300 bg-cream-50 px-3 py-2"
          >
            <Search className="h-4 w-4 text-charcoal-700" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search clothes, shops, cities..."
              className="w-full bg-transparent px-2 text-sm focus:outline-none"
            />
          </form>

          <div className="mb-4">
            <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
              Your City
            </label>
            <select
              value={state.selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm font-medium"
            >
              {availableCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm font-medium">
            <Link
              to="/shops"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-cream-100 px-3 py-2 text-terracotta-700"
            >
              Local Shops
            </Link>
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-cream-100 px-3 py-2"
            >
              All Products
            </Link>
            <Link
              to="/products?audience=Men"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-cream-50 px-3 py-2"
            >
              Men
            </Link>
            <Link
              to="/products?audience=Women"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-cream-50 px-3 py-2"
            >
              Women
            </Link>
            <Link
              to="/products?audience=Kids"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-cream-50 px-3 py-2"
            >
              Kids
            </Link>
            <Link
              to="/products?category=Sports"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-cream-50 px-3 py-2"
            >
              Sports & Active
            </Link>
            <Link
              to="/products?category=Footwear"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-cream-50 px-3 py-2"
            >
              Footwear
            </Link>
            <Link
              to="/seller/register"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-maroon-700 px-3 py-2 text-white"
            >
              Become a Seller
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
