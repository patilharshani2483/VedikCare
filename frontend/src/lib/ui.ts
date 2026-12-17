import { create } from 'zustand';
import type { FlavourId } from '../content/site';

interface UiState {
  cartOpen: boolean;
  menuOpen: boolean;
  searchOpen: boolean;
  /** Product shown in the Quick View modal, or null. */
  quickView: FlavourId | null;
  openQuickView: (id: FlavourId) => void;
  closeQuickView: () => void;
  openCart: () => void;
  closeCart: () => void;
  setMenu: (open: boolean) => void;
  setSearch: (open: boolean) => void;
}

export const useUi = create<UiState>()((set) => ({
  cartOpen: false,
  menuOpen: false,
  searchOpen: false,
  quickView: null,
  openQuickView: (quickView) => set({ quickView, cartOpen: false, menuOpen: false, searchOpen: false }),
  closeQuickView: () => set({ quickView: null }),
  openCart: () => set({ cartOpen: true, menuOpen: false, searchOpen: false, quickView: null }),
  closeCart: () => set({ cartOpen: false }),
  setMenu: (menuOpen) => set({ menuOpen, cartOpen: false, searchOpen: false }),
  setSearch: (searchOpen) => set({ searchOpen, menuOpen: false, cartOpen: false }),
}));
