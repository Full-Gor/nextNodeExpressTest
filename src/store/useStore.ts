'use client';

import { create } from 'zustand';
import { api } from '@/lib/api';
import { User, CartItem, Favorite } from '@/lib/types';

interface Store {
  // Auth
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;

  // Cart
  cartItems: CartItem[];
  cartTotal: number;
  fetchCart: () => Promise<void>;
  addToCart: (productId: number, quantity?: number) => Promise<void>;
  updateCartItem: (productId: number, quantity: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  checkout: () => Promise<{ orderId: number; total: number }>;

  // Favorites
  favorites: Favorite[];
  fetchFavorites: () => Promise<void>;
  addToFavorites: (productId: number) => Promise<void>;
  removeFromFavorites: (productId: number) => Promise<void>;
  isFavorite: (productId: number) => boolean;

  // UI
  notification: { type: 'success' | 'error'; message: string } | null;
  showNotification: (type: 'success' | 'error', message: string) => void;
  clearNotification: () => void;
}

export const useStore = create<Store>((set, get) => ({
  // Auth state
  user: null,
  isLoading: true,

  setUser: (user) => set({ user }),

  login: async (username: string, password: string) => {
    const response = await api.login(username, password);
    api.setToken(response.token);
    set({ user: response.user as User });
    get().fetchCart();
    get().fetchFavorites();
  },

  register: async (username: string, password: string) => {
    const response = await api.register(username, password);
    api.setToken(response.token);
    set({ user: response.user as User });
  },

  logout: () => {
    api.setToken(null);
    set({ user: null, cartItems: [], cartTotal: 0, favorites: [] });
  },

  checkAuth: async () => {
    const token = api.getToken();
    if (!token) {
      set({ isLoading: false });
      return;
    }

    try {
      const response = await api.getMe();
      set({ user: response.user as User, isLoading: false });
      get().fetchCart();
      get().fetchFavorites();
    } catch {
      api.setToken(null);
      set({ user: null, isLoading: false });
    }
  },

  // Cart state
  cartItems: [],
  cartTotal: 0,

  fetchCart: async () => {
    if (!get().user) return;
    try {
      const response = await api.getCart();
      set({ cartItems: response.items, cartTotal: response.total });
    } catch {
      // Ignore errors for unauthenticated users
    }
  },

  addToCart: async (productId: number, quantity: number = 1) => {
    const response = await api.addToCart(productId, quantity);
    set({ cartItems: response.items, cartTotal: response.total });
    get().showNotification('success', 'Produit ajouté au panier');
  },

  updateCartItem: async (productId: number, quantity: number) => {
    const response = await api.updateCartItem(productId, quantity);
    set({ cartItems: response.items, cartTotal: response.total });
  },

  removeFromCart: async (productId: number) => {
    const response = await api.removeFromCart(productId);
    set({ cartItems: response.items, cartTotal: response.total });
    get().showNotification('success', 'Produit retiré du panier');
  },

  clearCart: async () => {
    const response = await api.clearCart();
    set({ cartItems: response.items, cartTotal: response.total });
  },

  checkout: async () => {
    const response = await api.checkout();
    set({ cartItems: [], cartTotal: 0 });
    get().showNotification('success', 'Commande passée avec succès!');
    return { orderId: response.orderId, total: response.total };
  },

  // Favorites state
  favorites: [],

  fetchFavorites: async () => {
    if (!get().user) return;
    try {
      const response = await api.getFavorites();
      set({ favorites: response });
    } catch {
      // Ignore errors for unauthenticated users
    }
  },

  addToFavorites: async (productId: number) => {
    await api.addToFavorites(productId);
    get().fetchFavorites();
    get().showNotification('success', 'Produit ajouté aux favoris');
  },

  removeFromFavorites: async (productId: number) => {
    await api.removeFromFavorites(productId);
    set({ favorites: get().favorites.filter((f) => f.id !== productId) });
    get().showNotification('success', 'Produit retiré des favoris');
  },

  isFavorite: (productId: number) => {
    return get().favorites.some((f) => f.id === productId);
  },

  // UI state
  notification: null,

  showNotification: (type, message) => {
    set({ notification: { type, message } });
    setTimeout(() => {
      set({ notification: null });
    }, 3000);
  },

  clearNotification: () => {
    set({ notification: null });
  },
}));
