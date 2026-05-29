import { create } from 'zustand';

/**
 * Sidebar UI state store.
 * Source: roadmap/02-web.md section 5.2
 */

interface SidebarState {
  collapsed: boolean;
  pinned: boolean;

  toggle: () => void;
  collapse: () => void;
  expand: () => void;
  pin: () => void;
  unpin: () => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  collapsed: false,
  pinned: true,

  toggle: () => set((s) => ({ collapsed: !s.collapsed })),
  collapse: () => set({ collapsed: true }),
  expand: () => set({ collapsed: false }),
  pin: () => set({ pinned: true }),
  unpin: () => set({ pinned: false }),
}));
