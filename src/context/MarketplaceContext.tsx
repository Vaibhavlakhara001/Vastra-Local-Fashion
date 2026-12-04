import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INDIAN_CITIES,
  SEED_BANNERS,
  SEED_COUPONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REPORTS,
  SEED_RESERVATIONS,
  SEED_REVIEWS,
  SEED_SHOPS,
  SEED_USERS,
} from '../data/seedData';
import {
  AudienceType,
  BannerConfig,
  CartItem,
  ClothingCategory,
  ContactSubmission,
  Coupon,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductReport,
  Reservation,
  ReservationStatus,
  Review,
  SavedAddress,
  Shop,
  UserProfile,
} from '../types/marketplace';
import { generateId, getProductTotalStock } from '../utils/helpers';

const STORAGE_KEY = 'vastra_marketplace_state_v2';

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface PersistedState {
  users: UserProfile[];
  currentUserId: string | null;
  selectedCity: string;
  shops: Shop[];
  products: Product[];
  cartsByUser: Record<string, CartItem[]>;
  wishlistsByUser: Record<string, string[]>;
  orders: Order[];
  reservations: Reservation[];
  reviews: Review[];
  reports: ProductReport[];
  coupons: Coupon[];
  banners: BannerConfig[];
  contacts: ContactSubmission[];
}

function getInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.shops) && Array.isArray(parsed.products)) {
        return parsed;
      }
    }
  } catch {
    // Ignore corrupt local storage and load clean seed state
  }
  return {
    users: SEED_USERS,
    currentUserId: null,
    selectedCity: 'All Cities',
    shops: SEED_SHOPS,
    products: SEED_PRODUCTS,
    cartsByUser: {
      'user-cust-1': [
        {
          id: 'cart-seed-1',
          productId: 'prod-1',
          shopId: 'shop-sharma',
          size: 'L',
          color: 'Charcoal Black',
          quantity: 1,
        },
      ],
    },
    wishlistsByUser: {
      'user-cust-1': ['prod-7', 'prod-19'],
    },
    orders: SEED_ORDERS,
    reservations: SEED_RESERVATIONS,
    reviews: SEED_REVIEWS,
    reports: SEED_REPORTS,
    coupons: SEED_COUPONS,
    banners: SEED_BANNERS,
    contacts: [],
  };
}

interface RegisterCustomerInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  city: string;
}

interface RegisterSellerInput {
  ownerName: string;
  email: string;
  password: string;
  phone: string;
  shopName: string;
  tagline: string;
  description: string;
  city: string;
  area: string;
  state: string;
  pincode: string;
  address: string;
  openingHours: string;
  categories: ClothingCategory[];
  audiences: AudienceType[];
  onlineDeliveryAvailable: boolean;
  offlineVisitAvailable: boolean;
  priceTier: 'Budget' | 'Mid-Range' | 'Premium';
  logoUrl?: string;
  bannerUrl?: string;
}

interface PlaceOrderInput {
  shippingAddress: SavedAddress;
  deliveryOption: 'standard' | 'express_local';
  paymentMethod: PaymentMethod;
  couponCode?: string;
  isLiveGateway: boolean;
}

interface CreateReservationInput {
  productId: string;
  size: string;
  color: string;
  quantity: number;
  pickupDate: string;
  pickupSlot: string;
  notes?: string;
}

interface MarketplaceContextValue {
  state: PersistedState;
  currentUser: UserProfile | null;
  activeCart: CartItem[];
  activeWishlist: string[];
  userCoords: { lat: number; lng: number } | null;
  availableCities: string[];
  toasts: ToastMessage[];
  visitStoreTarget: { shop: Shop; product?: Product } | null;
  openVisitStoreModal: (shop: Shop, product?: Product) => void;
  closeVisitStoreModal: () => void;
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
  setSelectedCity: (city: string) => void;
  requestUserLocation: () => void;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  loginAsDemoUser: (userId: string) => void;
  registerCustomer: (input: RegisterCustomerInput) => { ok: boolean; error?: string };
  registerSeller: (input: RegisterSellerInput) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  addAddress: (addr: Omit<SavedAddress, 'id'>) => void;
  updateAddress: (id: string, addr: Omit<SavedAddress, 'id'>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  addToCart: (productId: string, size: string, color: string, quantity?: number) => boolean;
  updateCartQty: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  placeOrder: (input: PlaceOrderInput) => { ok: boolean; order?: Order; error?: string };
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  createReservation: (input: CreateReservationInput) => {
    ok: boolean;
    reservation?: Reservation;
    error?: string;
  };
  updateReservationStatus: (resId: string, status: ReservationStatus) => void;
  addReview: (
    targetType: 'product' | 'shop',
    targetId: string,
    rating: number,
    title: string,
    comment: string
  ) => { ok: boolean; error?: string };
  reportItem: (
    targetType: 'product' | 'review',
    targetId: string,
    targetLabel: string,
    reason: string
  ) => void;
  updateShop: (shopId: string, updates: Partial<Shop>) => void;
  addProduct: (
    product: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'createdAt'>
  ) => Product;
  updateProduct: (productId: string, updates: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;
  verifyShop: (shopId: string, status: 'verified' | 'rejected') => void;
  toggleFeaturedShop: (shopId: string) => void;
  toggleBlockUser: (userId: string) => void;
  updateBanner: (banner: BannerConfig) => void;
  resolveReport: (reportId: string, status: 'resolved' | 'dismissed') => void;
  deleteReview: (reviewId: string) => void;
  submitContact: (data: Omit<ContactSubmission, 'id' | 'createdAt'>) => void;
  resetDemoData: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | undefined>(undefined);

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [visitStoreTarget, setVisitStoreTarget] = useState<{
    shop: Shop;
    product?: Product;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const notify = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const activeCartKey = currentUser ? currentUser.id : 'guest';
  const activeCart = state.cartsByUser[activeCartKey] ?? [];
  const activeWishlist = state.wishlistsByUser[activeCartKey] ?? [];

  const availableCities = useMemo(() => {
    const set = new Set<string>(INDIAN_CITIES.map((c) => c.name));
    state.shops.forEach((s) => {
      if (s.city?.trim()) set.add(s.city.trim());
    });
    return ['All Cities', ...Array.from(set).sort()];
  }, [state.shops]);

  const openVisitStoreModal = (shop: Shop, product?: Product) => {
    setVisitStoreTarget({ shop, product });
  };

  const closeVisitStoreModal = () => {
    setVisitStoreTarget(null);
  };

  const setSelectedCity = (city: string) => {
    setState((prev) => ({ ...prev, selectedCity: city }));
    notify(`Location set to ${city}`, 'info');
  };

  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      notify('Geolocation is not supported by your browser.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        notify('Live distance enabled using your current location.', 'success');
      },
      () => {
        notify('Location permission declined. Showing city-based results.', 'info');
      }
    );
  };

  const mergeGuestStateIntoUser = (
    prev: PersistedState,
    userId: string
  ): { cartsByUser: Record<string, CartItem[]>; wishlistsByUser: Record<string, string[]> } => {
    const guestCart = prev.cartsByUser['guest'] ?? [];
    const userCart = prev.cartsByUser[userId] ?? [];
    const mergedCart = [...userCart];
    guestCart.forEach((gItem) => {
      const existing = mergedCart.find(
        (u) =>
          u.productId === gItem.productId &&
          u.size === gItem.size &&
          u.color === gItem.color
      );
      if (existing) {
        existing.quantity += gItem.quantity;
      } else {
        mergedCart.push(gItem);
      }
    });

    const guestWish = prev.wishlistsByUser['guest'] ?? [];
    const userWish = prev.wishlistsByUser[userId] ?? [];
    const mergedWish = Array.from(new Set([...userWish, ...guestWish]));

    return {
      cartsByUser: { ...prev.cartsByUser, [userId]: mergedCart, guest: [] },
      wishlistsByUser: { ...prev.wishlistsByUser, [userId]: mergedWish, guest: [] },
    };
  };

  const login = (email: string, password: string) => {
    const user = state.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!user || user.password !== password) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    if (user.isBlocked) {
      return { ok: false, error: 'This account has been suspended by an administrator.' };
    }
    setState((prev) => {
      const merged = mergeGuestStateIntoUser(prev, user.id);
      return {
        ...prev,
        currentUserId: user.id,
        cartsByUser: merged.cartsByUser,
        wishlistsByUser: merged.wishlistsByUser,
      };
    });
    notify(`Welcome back, ${user.name}!`, 'success');
    return { ok: true };
  };

  const loginAsDemoUser = (userId: string) => {
    const user = state.users.find((u) => u.id === userId);
    if (!user) return;
    if (user.isBlocked) {
      notify('This account is blocked by admin.', 'error');
      return;
    }
    setState((prev) => {
      const merged = mergeGuestStateIntoUser(prev, user.id);
      return {
        ...prev,
        currentUserId: user.id,
        cartsByUser: merged.cartsByUser,
        wishlistsByUser: merged.wishlistsByUser,
      };
    });
    notify(`Signed in as ${user.name} (${user.role})`, 'success');
  };

  const registerCustomer = (input: RegisterCustomerInput) => {
    const emailExists = state.users.some(
      (u) => u.email.toLowerCase() === input.email.trim().toLowerCase()
    );
    if (emailExists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser: UserProfile = {
      id: generateId('user-cust'),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      password: input.password,
      phone: input.phone.trim(),
      role: 'customer',
      city: input.city || 'Delhi',
      bio: 'VASTRA local fashion shopper.',
      preferredAudience: 'All',
      preferredSize: 'M',
      addresses: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => {
      const next = { ...prev, users: [...prev.users, newUser] };
      const merged = mergeGuestStateIntoUser(next, newUser.id);
      return {
        ...next,
        currentUserId: newUser.id,
        selectedCity: input.city || prev.selectedCity,
        cartsByUser: merged.cartsByUser,
        wishlistsByUser: merged.wishlistsByUser,
      };
    });
    notify(`Account created for ${newUser.name}!`, 'success');
    return { ok: true };
  };

  const registerSeller = (input: RegisterSellerInput) => {
    const emailExists = state.users.some(
      (u) => u.email.toLowerCase() === input.email.trim().toLowerCase()
    );
    if (emailExists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const shopId = generateId('shop');
    const userId = generateId('user-seller');
    const cityInfo = INDIAN_CITIES.find(
      (c) => c.name.toLowerCase() === input.city.trim().toLowerCase()
    );

    const newShop: Shop = {
      id: shopId,
      ownerId: userId,
      name: input.shopName.trim(),
      slug: input.shopName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-'),
      tagline: input.tagline.trim() || 'Local Clothing & Apparel Store',
      description: input.description.trim(),
      logoUrl:
        input.logoUrl?.trim() ||
        'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=300&q=80',
      bannerUrl:
        input.bannerUrl?.trim() ||
        'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80',
      city: input.city.trim(),
      area: input.area.trim(),
      state: input.state.trim() || cityInfo?.state || 'India',
      pincode: input.pincode.trim(),
      address: input.address.trim(),
      lat: cityInfo ? cityInfo.lat + (Math.random() - 0.5) * 0.04 : 28.6139,
      lng: cityInfo ? cityInfo.lng + (Math.random() - 0.5) * 0.04 : 77.209,
      phone: input.phone.trim(),
      email: input.email.trim().toLowerCase(),
      openingHours: input.openingHours.trim() || '10:00 AM – 9:00 PM',
      categories: input.categories.length > 0 ? input.categories : ['Casual', 'Ethnic'],
      audiences: input.audiences.length > 0 ? input.audiences : ['Men', 'Women', 'Kids'],
      rating: 5.0,
      reviewCount: 0,
      onlineDeliveryAvailable: input.onlineDeliveryAvailable,
      offlineVisitAvailable: input.offlineVisitAvailable,
      verificationStatus: 'pending',
      isFeatured: false,
      establishedYear: new Date().getFullYear(),
      priceTier: input.priceTier,
      createdAt: new Date().toISOString(),
    };

    const newSeller: UserProfile = {
      id: userId,
      name: input.ownerName.trim(),
      email: input.email.trim().toLowerCase(),
      password: input.password,
      phone: input.phone.trim(),
      role: 'seller',
      city: input.city.trim(),
      bio: `Owner of ${newShop.name}`,
      shopId,
      addresses: [],
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      users: [...prev.users, newSeller],
      shops: [...prev.shops, newShop],
      currentUserId: userId,
    }));
    notify(
      'Shop registered! Pending admin verification before public listing.',
      'info'
    );
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    notify('Signed out.', 'info');
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, ...updates, id: u.id, role: u.role } : u
      ),
    }));
    notify('Your unique profile has been updated.', 'success');
  };

  const addAddress = (addr: Omit<SavedAddress, 'id'>) => {
    if (!currentUser) return;
    const newAddr: SavedAddress = { ...addr, id: generateId('addr') };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== currentUser.id) return u;
        const base = addr.isDefault
          ? u.addresses.map((a) => ({ ...a, isDefault: false }))
          : u.addresses;
        return {
          ...u,
          addresses: [
            ...base,
            { ...newAddr, isDefault: base.length === 0 ? true : addr.isDefault },
          ],
        };
      }),
    }));
    notify('Delivery address saved.', 'success');
  };

  const updateAddress = (id: string, addr: Omit<SavedAddress, 'id'>) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== currentUser.id) return u;
        return {
          ...u,
          addresses: u.addresses.map((a) => {
            if (a.id === id) return { ...addr, id };
            return addr.isDefault ? { ...a, isDefault: false } : a;
          }),
        };
      }),
    }));
    notify('Address updated.', 'success');
  };

  const deleteAddress = (id: string) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? { ...u, addresses: u.addresses.filter((a) => a.id !== id) }
          : u
      ),
    }));
    notify('Address removed.', 'info');
  };

  const setDefaultAddress = (id: string) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              addresses: u.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
            }
          : u
      ),
    }));
    notify('Default address updated.', 'success');
  };

  const addToCart = (
    productId: string,
    size: string,
    color: string,
    quantity = 1
  ): boolean => {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return false;
    if (!product.onlineDeliveryAvailable) {
      notify(
        'This item is Store Visit / Pickup only. Use "Reserve for Store Pickup" instead!',
        'info'
      );
      return false;
    }
    const availableStock = product.stockBySize[size] ?? 0;
    const existingItem = activeCart.find(
      (i) => i.productId === productId && i.size === size && i.color === color
    );
    const desiredQty = (existingItem?.quantity ?? 0) + quantity;
    if (desiredQty > availableStock) {
      notify(`Only ${availableStock} left in size ${size}.`, 'error');
      return false;
    }

    setState((prev) => {
      const current = prev.cartsByUser[activeCartKey] ?? [];
      let next: CartItem[];
      if (existingItem) {
        next = current.map((i) =>
          i.id === existingItem.id ? { ...i, quantity: desiredQty } : i
        );
      } else {
        next = [
          ...current,
          {
            id: generateId('cart'),
            productId,
            shopId: product.shopId,
            size,
            color,
            quantity,
          },
        ];
      }
      return {
        ...prev,
        cartsByUser: { ...prev.cartsByUser, [activeCartKey]: next },
      };
    });
    notify(`Added "${product.name}" (${size}) to cart.`, 'success');
    return true;
  };

  const updateCartQty = (cartItemId: string, quantity: number) => {
    const item = activeCart.find((i) => i.id === cartItemId);
    if (!item) return;
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    const product = state.products.find((p) => p.id === item.productId);
    const maxStock = product?.stockBySize[item.size] ?? 10;
    if (quantity > maxStock) {
      notify(`Maximum available stock for size ${item.size} is ${maxStock}.`, 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      cartsByUser: {
        ...prev.cartsByUser,
        [activeCartKey]: (prev.cartsByUser[activeCartKey] ?? []).map((i) =>
          i.id === cartItemId ? { ...i, quantity } : i
        ),
      },
    }));
  };

  const removeFromCart = (cartItemId: string) => {
    setState((prev) => ({
      ...prev,
      cartsByUser: {
        ...prev.cartsByUser,
        [activeCartKey]: (prev.cartsByUser[activeCartKey] ?? []).filter(
          (i) => i.id !== cartItemId
        ),
      },
    }));
    notify('Item removed from cart.', 'info');
  };

  const clearCart = () => {
    setState((prev) => ({
      ...prev,
      cartsByUser: { ...prev.cartsByUser, [activeCartKey]: [] },
    }));
  };

  const toggleWishlist = (productId: string) => {
    const exists = activeWishlist.includes(productId);
    setState((prev) => {
      const current = prev.wishlistsByUser[activeCartKey] ?? [];
      const next = exists
        ? current.filter((id) => id !== productId)
        : [...current, productId];
      return {
        ...prev,
        wishlistsByUser: { ...prev.wishlistsByUser, [activeCartKey]: next },
      };
    });
    notify(exists ? 'Removed from wishlist.' : 'Saved to wishlist!', 'info');
  };

  const placeOrder = (input: PlaceOrderInput) => {
    if (!currentUser) {
      return { ok: false, error: 'Please sign in to place an order.' };
    }
    if (activeCart.length === 0) {
      return { ok: false, error: 'Your cart is empty.' };
    }

    // Verify stock for every item
    for (const item of activeCart) {
      const prod = state.products.find((p) => p.id === item.productId);
      if (!prod) {
        return { ok: false, error: 'One of the products is no longer available.' };
      }
      const stock = prod.stockBySize[item.size] ?? 0;
      if (stock < item.quantity) {
        return {
          ok: false,
          error: `Insufficient stock for ${prod.name} (Size ${item.size}). Only ${stock} remaining.`,
        };
      }
    }

    const orderItems = activeCart.map((item) => {
      const prod = state.products.find((p) => p.id === item.productId)!;
      const shop = state.shops.find((s) => s.id === item.shopId)!;
      return {
        productId: prod.id,
        productName: prod.name,
        productImage: prod.images[0],
        shopId: shop.id,
        shopName: shop.name,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        unitPrice: prod.price,
      };
    });

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );

    let discount = 0;
    let appliedCode: string | undefined;
    if (input.couponCode) {
      const coupon = state.coupons.find(
        (c) =>
          c.isActive && c.code.toUpperCase() === input.couponCode!.trim().toUpperCase()
      );
      if (coupon && subtotal >= coupon.minOrder) {
        discount = Math.min(
          Math.round((subtotal * coupon.discountPercent) / 100),
          coupon.maxDiscount
        );
        appliedCode = coupon.code;
      }
    }

    const deliveryFee =
      input.deliveryOption === 'express_local' ? 99 : subtotal >= 1499 ? 0 : 60;
    const total = Math.max(0, subtotal - discount + deliveryFee);

    const isDemoPayment = input.paymentMethod !== 'COD' && !input.isLiveGateway;
    const paymentNoteMap: Record<PaymentMethod, string> = {
      COD: 'Cash on Delivery — Pay at doorstep upon delivery',
      UPI_DEMO: input.isLiveGateway
        ? 'Paid via UPI Gateway'
        : 'Demo UPI Payment (Simulated — No real money collected)',
      CARD_DEMO: input.isLiveGateway
        ? 'Paid via Card Gateway'
        : 'Demo Card Payment (Simulated — No real money collected)',
      NETBANKING_DEMO: input.isLiveGateway
        ? 'Paid via NetBanking'
        : 'Demo NetBanking (Simulated — No real money collected)',
    };

    const nowFormatted = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newOrder: Order = {
      id: `ORD-VAS-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: currentUser.id,
      customerName: input.shippingAddress.fullName || currentUser.name,
      customerPhone: input.shippingAddress.phone || currentUser.phone,
      items: orderItems,
      subtotal,
      discount,
      couponCode: appliedCode,
      deliveryFee,
      total,
      deliveryOption: input.deliveryOption,
      shippingAddress: input.shippingAddress,
      paymentMethod: input.paymentMethod,
      paymentNote: paymentNoteMap[input.paymentMethod],
      isDemoPayment,
      status: 'Placed',
      estimatedDelivery:
        input.deliveryOption === 'express_local'
          ? 'Same Day / Within 6 Hours'
          : '2–3 Days via Local Courier',
      createdAt: new Date().toISOString(),
      timeline: [
        { label: 'Order Placed', time: nowFormatted, done: true },
        { label: 'Seller Confirmation', time: 'Awaiting Store', done: false },
        { label: 'Packed at Local Shop', time: 'Pending', done: false },
        { label: 'Out for Delivery', time: 'Pending', done: false },
        { label: 'Delivered', time: 'Pending', done: false },
      ],
    };

    setState((prev) => {
      const updatedProducts = prev.products.map((prod) => {
        const matchingItems = activeCart.filter((c) => c.productId === prod.id);
        if (matchingItems.length === 0) return prod;
        const nextStock = { ...prod.stockBySize };
        matchingItems.forEach((m) => {
          nextStock[m.size] = Math.max(0, (nextStock[m.size] ?? 0) - m.quantity);
        });
        return { ...prod, stockBySize: nextStock };
      });

      return {
        ...prev,
        products: updatedProducts,
        orders: [newOrder, ...prev.orders],
        cartsByUser: { ...prev.cartsByUser, [activeCartKey]: [] },
      };
    });

    notify(`Order ${newOrder.id} placed successfully!`, 'success');
    return { ok: true, order: newOrder };
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => {
      const targetOrder = prev.orders.find((o) => o.id === orderId);
      if (!targetOrder || targetOrder.status === status) return prev;

      // Restock if cancelling an active order
      let nextProducts = prev.products;
      if (status === 'Cancelled' && targetOrder.status !== 'Cancelled') {
        nextProducts = prev.products.map((prod) => {
          const cancelledItems = targetOrder.items.filter(
            (item) => item.productId === prod.id
          );
          if (cancelledItems.length === 0) return prod;
          const nextStock = { ...prod.stockBySize };
          cancelledItems.forEach((item) => {
            nextStock[item.size] = (nextStock[item.size] ?? 0) + item.quantity;
          });
          return { ...prod, stockBySize: nextStock };
        });
      }

      const stageOrder: OrderStatus[] = [
        'Placed',
        'Confirmed',
        'Packed',
        'Out for Delivery',
        'Delivered',
      ];
      const stageIdx = stageOrder.indexOf(status);

      const nextOrders = prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        const nowStr = new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        });
        const timeline =
          status === 'Cancelled'
            ? [
                ...o.timeline.filter((t) => t.done),
                { label: 'Order Cancelled (Stock Restored)', time: nowStr, done: true },
              ]
            : o.timeline.map((step, idx) => ({
                ...step,
                done: idx <= stageIdx,
                time: idx === stageIdx ? nowStr : step.time,
              }));
        return { ...o, status, timeline };
      });

      return { ...prev, products: nextProducts, orders: nextOrders };
    });
    notify(`Order ${orderId} marked as ${status}.`, 'info');
  };

  const createReservation = (input: CreateReservationInput) => {
    if (!currentUser) {
      return { ok: false, error: 'Please sign in to reserve a product for store pickup.' };
    }
    const product = state.products.find((p) => p.id === input.productId);
    if (!product) return { ok: false, error: 'Product not found.' };
    if (!product.storePickupAvailable) {
      return { ok: false, error: 'Store pickup is disabled for this item.' };
    }
    const stock = product.stockBySize[input.size] ?? 0;
    if (stock < input.quantity) {
      return {
        ok: false,
        error: `Only ${stock} available in size ${input.size} at the shop.`,
      };
    }
    const shop = state.shops.find((s) => s.id === product.shopId)!;

    const newRes: Reservation = {
      id: `RES-VAS-${Math.floor(100 + Math.random() * 900)}`,
      userId: currentUser.id,
      customerName: currentUser.name,
      customerPhone: currentUser.phone,
      shopId: shop.id,
      shopName: shop.name,
      shopAddress: shop.address,
      productId: product.id,
      productName: product.name,
      productImage: product.images[0],
      size: input.size,
      color: input.color,
      quantity: input.quantity,
      price: product.price * input.quantity,
      pickupDate: input.pickupDate,
      pickupSlot: input.pickupSlot,
      notes: input.notes,
      status: 'Pending Seller Confirmation',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      reservations: [newRes, ...prev.reservations],
    }));
    notify(`Reserved "${product.name}" at ${shop.name}!`, 'success');
    return { ok: true, reservation: newRes };
  };

  const updateReservationStatus = (resId: string, status: ReservationStatus) => {
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        r.id === resId ? { ...r, status } : r
      ),
    }));
    notify(`Reservation ${resId} updated to "${status}".`, 'info');
  };

  const addReview = (
    targetType: 'product' | 'shop',
    targetId: string,
    rating: number,
    title: string,
    comment: string
  ) => {
    if (!currentUser) {
      return { ok: false, error: 'Please sign in to submit a review.' };
    }
    const newRev: Review = {
      id: generateId('rev'),
      userId: currentUser.id,
      userName: currentUser.name,
      targetType,
      targetId,
      rating,
      title: title.trim(),
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => {
      const nextReviews = [newRev, ...prev.reviews];
      const matching = nextReviews.filter(
        (r) => r.targetType === targetType && r.targetId === targetId
      );
      const avg =
        Math.round(
          (matching.reduce((s, r) => s + r.rating, 0) / matching.length) * 10
        ) / 10;

      return {
        ...prev,
        reviews: nextReviews,
        products:
          targetType === 'product'
            ? prev.products.map((p) =>
                p.id === targetId
                  ? { ...p, rating: avg, reviewCount: p.reviewCount + 1 }
                  : p
              )
            : prev.products,
        shops:
          targetType === 'shop'
            ? prev.shops.map((s) =>
                s.id === targetId
                  ? { ...s, rating: avg, reviewCount: s.reviewCount + 1 }
                  : s
              )
            : prev.shops,
      };
    });
    notify('Thank you! Your review has been posted.', 'success');
    return { ok: true };
  };

  const reportItem = (
    targetType: 'product' | 'review',
    targetId: string,
    targetLabel: string,
    reason: string
  ) => {
    const rep: ProductReport = {
      id: generateId('rep'),
      targetType,
      targetId,
      targetLabel,
      reportedBy: currentUser?.name ?? 'Guest Shopper',
      reason,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, reports: [rep, ...prev.reports] }));
    notify('Report submitted to VASTRA moderation team.', 'info');
  };

  const updateShop = (shopId: string, updates: Partial<Shop>) => {
    setState((prev) => ({
      ...prev,
      shops: prev.shops.map((s) => (s.id === shopId ? { ...s, ...updates } : s)),
    }));
    notify('Shop details updated.', 'success');
  };

  const addProduct = (
    productData: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'createdAt'>
  ) => {
    const newProd: Product = {
      ...productData,
      id: generateId('prod'),
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      products: [newProd, ...prev.products],
    }));
    notify(`Added "${newProd.name}" to your store catalog.`, 'success');
    return newProd;
  };

  const updateProduct = (productId: string, updates: Partial<Product>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, ...updates } : p)),
    }));
    notify('Product updated.', 'success');
  };

  const deleteProduct = (productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
    notify('Product removed from catalog.', 'info');
  };

  const verifyShop = (shopId: string, status: 'verified' | 'rejected') => {
    setState((prev) => ({
      ...prev,
      shops: prev.shops.map((s) =>
        s.id === shopId ? { ...s, verificationStatus: status } : s
      ),
    }));
    notify(`Shop ${status === 'verified' ? 'approved & verified' : 'rejected'}.`, 'success');
  };

  const toggleFeaturedShop = (shopId: string) => {
    setState((prev) => ({
      ...prev,
      shops: prev.shops.map((s) =>
        s.id === shopId ? { ...s, isFeatured: !s.isFeatured } : s
      ),
    }));
    notify('Featured shop status updated.', 'info');
  };

  const toggleBlockUser = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, isBlocked: !u.isBlocked } : u
      ),
    }));
    notify('User account status updated.', 'info');
  };

  const updateBanner = (banner: BannerConfig) => {
    setState((prev) => ({
      ...prev,
      banners: prev.banners.map((b) => (b.id === banner.id ? banner : b)),
    }));
    notify('Homepage banner updated.', 'success');
  };

  const resolveReport = (reportId: string, status: 'resolved' | 'dismissed') => {
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) => (r.id === reportId ? { ...r, status } : r)),
    }));
    notify(`Report marked as ${status}.`, 'info');
  };

  const deleteReview = (reviewId: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((r) => r.id !== reviewId),
    }));
    notify('Review removed by moderator.', 'info');
  };

  const submitContact = (data: Omit<ContactSubmission, 'id' | 'createdAt'>) => {
    const entry: ContactSubmission = {
      ...data,
      id: generateId('msg'),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, contacts: [entry, ...prev.contacts] }));
    notify('Message sent! Our local support team will reply shortly.', 'success');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(getInitialState());
    notify('Marketplace demo data restored to defaults.', 'info');
  };

  // Suppress unused helper lint while keeping it exported for consumers
  void getProductTotalStock;

  return (
    <MarketplaceContext.Provider
      value={{
        state,
        currentUser,
        activeCart,
        activeWishlist,
        userCoords,
        availableCities,
        toasts,
        visitStoreTarget,
        openVisitStoreModal,
        closeVisitStoreModal,
        notify,
        dismissToast,
        setSelectedCity,
        requestUserLocation,
        login,
        loginAsDemoUser,
        registerCustomer,
        registerSeller,
        logout,
        updateProfile,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        placeOrder,
        updateOrderStatus,
        createReservation,
        updateReservationStatus,
        addReview,
        reportItem,
        updateShop,
        addProduct,
        updateProduct,
        deleteProduct,
        verifyShop,
        toggleFeaturedShop,
        toggleBlockUser,
        updateBanner,
        resolveReport,
        deleteReview,
        submitContact,
        resetDemoData,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  }
  return ctx;
}
