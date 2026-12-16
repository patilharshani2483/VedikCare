import { create } from 'zustand';

interface UiState {
  cartOpen: boolean;
  menuOpen: boolean;
  searchOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  setMenu: (open: boolean) => void;
  setSearch: (open: boolean) => void;
}

export const useUi = create<UiState>()((set) => ({
  cartOpen: false,
  menuOpen: false,
  searchOpen: false,
  openCart: () => set({ cartOpen: true, menuOpen: false, searchOpen: false }),
  closeCart: () => set({ cartOpen: false }),
  setMenu: (menuOpen) => set({ menuOpen, cartOpen: false, searchOpen: false }),
  setSearch: (searchOpen) => set({ searchOpen, menuOpen: false, cartOpen: false }),
}));
