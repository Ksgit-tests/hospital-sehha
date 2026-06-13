// ============================================
// STORE RECHERCHE GLOBALE
// Permet aux barres de recherche des Layouts
// de filtrer les données des pages
// ============================================

import { create } from "zustand";

interface SearchState {
  query: string;
  setQuery: (q: string) => void;
  clear: () => void;
}

export const useSearchStore = create<SearchState>((set) => ({
  query: "",
  setQuery: (q: string) => set({ query: q }),
  clear: () => set({ query: "" }),
}));
