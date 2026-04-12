import { create } from 'zustand'

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  description: string;
  inStock: boolean;
  unit?: string;
}

// Dummy products removed since they are now fetched from the database.

interface CartItem extends Product {
  quantity: number;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  created_at?: string;
}

export interface CartState {
  user: Profile | null;
  isAuthDialogOpen: boolean;
  authMode: 'signin' | 'signup' | 'reset';
  items: CartItem[];
  favorites: string[]; // store product IDs
  restockNotifications: string[]; // IDs of products that came back in stock    
  products: Product[]; // Global list of products to simulate stock changes     
  setUser: (user: Profile | null) => void;
  openAuthDialog: (mode?: 'signin' | 'signup' | 'reset') => void;
  closeAuthDialog: () => void;
  setProducts: (items: Product[]) => void;
  addItem: (product: Product) => void;
  decrementItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  simulateRestock: (productId: string) => void;
  dismissRestockNotification: (productId: string) => void;
  userLocation: string | null;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
  setUserLocation: (location: string | null) => void;
}

export const useStore = create<CartState>((set) => ({
  user: null,
  isAuthDialogOpen: false,
  authMode: 'signin',
  items: [],
  favorites: [],
  restockNotifications: [],
  products: [],
  isSidebarOpen: false,
  setIsSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),
  userLocation: null,
  setUserLocation: (location) => set({ userLocation: location }),
  setUser: (user) => set({ user }),
  openAuthDialog: (mode = 'signin') => set({ isAuthDialogOpen: true, authMode: mode }),
  closeAuthDialog: () => set({ isAuthDialogOpen: false }),
  setProducts: (items) => set({ products: items }),
  addItem: (product) => set((state) => {
    const existing = state.items.find(i => i.id === product.id);
    if (existing) {
      return { items: state.items.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) };
    }
    return { items: [...state.items, { ...product, quantity: 1 }] };
  }),
  decrementItem: (productId) => set((state) => {
    const existing = state.items.find(i => i.id === productId);
    if (existing && existing.quantity > 1) {
      return { items: state.items.map(i => i.id === productId ? { ...i, quantity: i.quantity - 1 } : i) };
    }
    return { items: state.items.filter(i => i.id !== productId) };
  }),
  removeItem: (productId) => set((state) => ({
    items: state.items.filter(i => i.id !== productId)
  })),
  clearCart: () => set(() => ({ items: [] })),
  toggleFavorite: (productId) => set((state) => ({
    favorites: state.favorites.includes(productId)
      ? state.favorites.filter(id => id !== productId)
      : [...state.favorites, productId]
  })),
  simulateRestock: (productId) => set((state) => {
    // Switch the product to in-stock
    const updatedProducts = state.products.map(p => p.id === productId ? { ...p, inStock: true } : p);
    // If it's a favorite, add it to notifications
    const notifications = [...state.restockNotifications];
    if (state.favorites.includes(productId) && !notifications.includes(productId)) {
        notifications.push(productId);
    }
    return { products: updatedProducts, restockNotifications: notifications };
  }),
  dismissRestockNotification: (productId) => set((state) => ({
    restockNotifications: state.restockNotifications.filter(id => id !== productId)
  }))
}));
