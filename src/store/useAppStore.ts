import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AvailabilityStatus,
  Coordinates,
  DrawerView,
  ExperienceBand,
  FreelancerFilters,
  MapViewportState,
  ThemeMode,
  UserSession,
  WorkMode,
} from '@/types/domain';

export const DEFAULT_VIEWPORT: MapViewportState = {
  lng: 77.605,
  lat: 12.965,
  zoom: 12.2,
};

export const WORLD_VIEWPORT: MapViewportState = {
  lng: 10,
  lat: 26,
  zoom: 2.1,
};

const EMPTY_FILTERS: FreelancerFilters = {
  role: null,
  skills: [],
  experience: null,
  availability: null,
  workModes: [],
};

export interface FlyToRequest {
  lng: number;
  lat: number;
  zoom: number;
  nonce: number;
}

interface AppState {
  theme: ThemeMode;
  viewport: MapViewportState;
  selectedCityId: string | null;
  searchQuery: string;
  filters: FreelancerFilters;
  selectedFreelancerId: string | null;
  hoveredFreelancerId: string | null;
  drawerView: DrawerView;
  session: UserSession | null;
  isPickingLocation: boolean;
  draftCoordinates: Coordinates | null;
  flyToTarget: FlyToRequest | null;
  // Future-ready slices
  savedProfileIds: string[];
  activeCommunityId: string | null;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setViewport: (viewport: MapViewportState) => void;
  setSelectedCityId: (cityId: string | null) => void;
  setSearchQuery: (query: string) => void;
  setRoleFilter: (role: string | null) => void;
  toggleSkillFilter: (skill: string) => void;
  setExperienceFilter: (exp: ExperienceBand | null) => void;
  setAvailabilityFilter: (availability: AvailabilityStatus | null) => void;
  toggleWorkModeFilter: (mode: WorkMode) => void;
  clearFilters: () => void;
  selectFreelancer: (id: string | null) => void;
  setHoveredFreelancer: (id: string | null) => void;
  openAuthDrawer: () => void;
  openEditorDrawer: (freelancerId?: string) => void;
  closeDrawer: () => void;
  setSession: (session: UserSession | null) => void;
  setPickingLocation: (picking: boolean) => void;
  setDraftCoordinates: (coords: Coordinates | null) => void;
  requestFlyTo: (lng: number, lat: number, zoom: number) => void;
  toggleSavedProfile: (freelancerId: string) => void;
}

function applyThemeClass(theme: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      viewport: DEFAULT_VIEWPORT,
      selectedCityId: 'bengaluru',
      searchQuery: '',
      filters: EMPTY_FILTERS,
      selectedFreelancerId: null,
      hoveredFreelancerId: null,
      drawerView: { type: 'closed' },
      session: null,
      isPickingLocation: false,
      draftCoordinates: null,
      flyToTarget: null,
      savedProfileIds: [],
      activeCommunityId: null,

      setTheme: (theme) => {
        applyThemeClass(theme);
        set({ theme });
      },

      toggleTheme: () => {
        const next: ThemeMode = get().theme === 'light' ? 'dark' : 'light';
        applyThemeClass(next);
        set({ theme: next });
      },

      setViewport: (viewport) => set({ viewport }),

      setSelectedCityId: (selectedCityId) => set({ selectedCityId }),

      setSearchQuery: (searchQuery) => set({ searchQuery }),

      setRoleFilter: (role) =>
        set((state) => ({ filters: { ...state.filters, role } })),

      toggleSkillFilter: (skill) =>
        set((state) => {
          const exists = state.filters.skills.includes(skill);
          const skills = exists
            ? state.filters.skills.filter((s) => s !== skill)
            : [...state.filters.skills, skill];
          return { filters: { ...state.filters, skills } };
        }),

      setExperienceFilter: (experience) =>
        set((state) => ({ filters: { ...state.filters, experience } })),

      setAvailabilityFilter: (availability) =>
        set((state) => ({ filters: { ...state.filters, availability } })),

      toggleWorkModeFilter: (mode) =>
        set((state) => {
          const exists = state.filters.workModes.includes(mode);
          const workModes = exists
            ? state.filters.workModes.filter((m) => m !== mode)
            : [...state.filters.workModes, mode];
          return { filters: { ...state.filters, workModes } };
        }),

      clearFilters: () =>
        set({
          filters: EMPTY_FILTERS,
        }),

      selectFreelancer: (id) =>
        set({
          selectedFreelancerId: id,
          isPickingLocation: false,
          drawerView: id ? { type: 'profile', freelancerId: id } : { type: 'closed' },
        }),

      setHoveredFreelancer: (hoveredFreelancerId) => set({ hoveredFreelancerId }),

      openAuthDrawer: () =>
        set({
          selectedFreelancerId: null,
          isPickingLocation: false,
          drawerView: { type: 'auth' },
        }),

      openEditorDrawer: (freelancerId) =>
        set({
          selectedFreelancerId: null,
          drawerView: { type: 'editor', freelancerId },
        }),

      closeDrawer: () =>
        set({
          selectedFreelancerId: null,
          isPickingLocation: false,
          draftCoordinates: null,
          drawerView: { type: 'closed' },
        }),

      setSession: (session) => set({ session }),

      setPickingLocation: (isPickingLocation) => set({ isPickingLocation }),

      setDraftCoordinates: (draftCoordinates) => set({ draftCoordinates }),

      requestFlyTo: (lng, lat, zoom) =>
        set({
          flyToTarget: { lng, lat, zoom, nonce: Date.now() + Math.random() },
        }),

      toggleSavedProfile: (freelancerId) =>
        set((state) => {
          const exists = state.savedProfileIds.includes(freelancerId);
          return {
            savedProfileIds: exists
              ? state.savedProfileIds.filter((id) => id !== freelancerId)
              : [...state.savedProfileIds, freelancerId],
          };
        }),
    }),
    {
      name: 'pinwork-app-state-v2',
      partialize: (state) => ({
        theme: state.theme,
        viewport: state.viewport,
        selectedCityId: state.selectedCityId,
        session: state.session,
        savedProfileIds: state.savedProfileIds,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyThemeClass(state.theme);
        }
      },
    }
  )
);
