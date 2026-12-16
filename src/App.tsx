import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { Header } from '@/components/header/Header';
import { CommunityMap } from '@/components/map/CommunityMap';
import { DrawerShell } from '@/components/drawer/DrawerShell';
import { ProfileDrawer } from '@/components/drawer/ProfileDrawer';
import { AuthDrawer } from '@/components/drawer/AuthDrawer';
import { ProfileEditorDrawer } from '@/components/drawer/ProfileEditorDrawer';
import { getCityBySlug } from '@/data/cities';
import { useCitiesQuery, useFreelancersQuery } from '@/hooks/useFreelancers';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { filterFreelancers } from '@/services/freelancerService';
import { useAppStore, WORLD_VIEWPORT } from '@/store/useAppStore';
import type { City, Freelancer, UserSession } from '@/types/domain';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function MapPlatformShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const { citySlug, freelancerSlug } = useParams<{
    citySlug?: string;
    freelancerSlug?: string;
  }>();

  const isMobile = useMediaQuery('(max-width: 767px)');
  const handledRouteRef = useRef<string>('');

  const { data: allFreelancers = [], isLoading: isLoadingFreelancers } =
    useFreelancersQuery();
  const { data: cities = [] } = useCitiesQuery();

  const searchQuery = useAppStore((s) => s.searchQuery);
  const setSearchQuery = useAppStore((s) => s.setSearchQuery);
  const filters = useAppStore((s) => s.filters);
  const clearFilters = useAppStore((s) => s.clearFilters);
  const drawerView = useAppStore((s) => s.drawerView);
  const selectFreelancer = useAppStore((s) => s.selectFreelancer);
  const openAuthDrawer = useAppStore((s) => s.openAuthDrawer);
  const openEditorDrawer = useAppStore((s) => s.openEditorDrawer);
  const closeDrawer = useAppStore((s) => s.closeDrawer);
  const setSelectedCityId = useAppStore((s) => s.setSelectedCityId);
  const selectedCityId = useAppStore((s) => s.selectedCityId);
  const requestFlyTo = useAppStore((s) => s.requestFlyTo);
  const session = useAppStore((s) => s.session);
  const setSession = useAppStore((s) => s.setSession);
  const isPickingLocation = useAppStore((s) => s.isPickingLocation);
  const setDraftCoordinates = useAppStore((s) => s.setDraftCoordinates);

  const filteredFreelancers = useMemo(
    () => filterFreelancers(allFreelancers, searchQuery, filters),
    [allFreelancers, searchQuery, filters]
  );

  const ownFreelancer = useMemo(() => {
    if (!session) return undefined;
    return allFreelancers.find(
      (f) =>
        f.id === session.freelancerId ||
        f.email.toLowerCase() === session.email.toLowerCase()
    );
  }, [allFreelancers, session]);

  // Sync deep-link routes with store state when entering or navigating browser history
  useEffect(() => {
    const pathKey = `${location.pathname}|${allFreelancers.length}`;
    if (handledRouteRef.current === pathKey) return;

    if (location.pathname === '/login') {
      handledRouteRef.current = pathKey;
      openAuthDrawer();
      return;
    }

    if (
      location.pathname === '/profile/create' ||
      location.pathname === '/profile/edit'
    ) {
      handledRouteRef.current = pathKey;
      if (!session) {
        openAuthDrawer();
      } else {
        openEditorDrawer(ownFreelancer?.id);
      }
      return;
    }

    if (citySlug) {
      const matchedCity = getCityBySlug(citySlug);
      if (matchedCity) {
        handledRouteRef.current = pathKey;
        setSelectedCityId(matchedCity.id);
        closeDrawer();
        requestFlyTo(
          matchedCity.center.lng,
          matchedCity.center.lat,
          matchedCity.defaultZoom
        );
      }
      return;
    }

    if (freelancerSlug) {
      if (allFreelancers.length === 0) return;
      const matched = allFreelancers.find((f) => f.slug === freelancerSlug);
      handledRouteRef.current = pathKey;
      if (matched) {
        selectFreelancer(matched.id);
        setSelectedCityId(matched.cityId);
        requestFlyTo(matched.coordinates.lng, matched.coordinates.lat, 13.2);
      } else {
        closeDrawer();
      }
      return;
    }

    if (location.pathname === '/') {
      handledRouteRef.current = pathKey;
    }
  }, [
    location.pathname,
    citySlug,
    freelancerSlug,
    allFreelancers,
    session,
    ownFreelancer?.id,
    openAuthDrawer,
    openEditorDrawer,
    setSelectedCityId,
    closeDrawer,
    requestFlyTo,
    selectFreelancer,
  ]);

  const handleLogoClick = useCallback(() => {
    setSearchQuery('');
    clearFilters();
    closeDrawer();
    navigate('/');
  }, [setSearchQuery, clearFilters, closeDrawer, navigate]);

  const handleSelectCity = useCallback(
    (city: City | null) => {
      closeDrawer();
      if (city) {
        setSelectedCityId(city.id);
        requestFlyTo(city.center.lng, city.center.lat, city.defaultZoom);
        navigate(`/city/${city.slug}`);
      } else {
        setSelectedCityId(null);
        requestFlyTo(WORLD_VIEWPORT.lng, WORLD_VIEWPORT.lat, WORLD_VIEWPORT.zoom);
        navigate('/');
      }
    },
    [closeDrawer, setSelectedCityId, requestFlyTo, navigate]
  );

  const handleOpenProfile = useCallback(
    (freelancer: Freelancer) => {
      selectFreelancer(freelancer.id);
      handledRouteRef.current = `/freelancer/${freelancer.slug}|${allFreelancers.length}`;
      navigate(`/freelancer/${freelancer.slug}`);
    },
    [selectFreelancer, allFreelancers.length, navigate]
  );

  const handleCloseDrawer = useCallback(() => {
    closeDrawer();
    const activeCity = cities.find((c) => c.id === selectedCityId);
    const targetPath = activeCity ? `/city/${activeCity.slug}` : '/';
    handledRouteRef.current = `${targetPath}|${allFreelancers.length}`;
    navigate(targetPath);
  }, [closeDrawer, cities, selectedCityId, allFreelancers.length, navigate]);

  const handleJumpToMatch = useCallback(
    (freelancer: Freelancer) => {
      setSelectedCityId(freelancer.cityId);
      requestFlyTo(freelancer.coordinates.lng, freelancer.coordinates.lat, 13.0);
    },
    [setSelectedCityId, requestFlyTo]
  );

  const handleOpenAuth = useCallback(() => {
    openAuthDrawer();
    handledRouteRef.current = `/login|${allFreelancers.length}`;
    navigate('/login');
  }, [openAuthDrawer, allFreelancers.length, navigate]);

  const handleOpenEditor = useCallback(
    (freelancerId?: string) => {
      setDraftCoordinates(null);
      openEditorDrawer(freelancerId);
      const targetPath = freelancerId ? '/profile/edit' : '/profile/create';
      handledRouteRef.current = `${targetPath}|${allFreelancers.length}`;
      navigate(targetPath);
    },
    [setDraftCoordinates, openEditorDrawer, allFreelancers.length, navigate]
  );

  const handleAuthenticated = useCallback(
    (newSession: UserSession) => {
      setSession(newSession);
      const existing = allFreelancers.find(
        (f) =>
          f.id === newSession.freelancerId ||
          f.email.toLowerCase() === newSession.email.toLowerCase()
      );
      if (existing) {
        selectFreelancer(existing.id);
        setSelectedCityId(existing.cityId);
        requestFlyTo(existing.coordinates.lng, existing.coordinates.lat, 13.2);
        handledRouteRef.current = `/freelancer/${existing.slug}|${allFreelancers.length}`;
        navigate(`/freelancer/${existing.slug}`);
      } else {
        setDraftCoordinates(null);
        openEditorDrawer();
        handledRouteRef.current = `/profile/create|${allFreelancers.length}`;
        navigate('/profile/create');
      }
    },
    [
      setSession,
      allFreelancers,
      selectFreelancer,
      setSelectedCityId,
      requestFlyTo,
      navigate,
      setDraftCoordinates,
      openEditorDrawer,
    ]
  );

  const handleProfileSaved = useCallback(
    (saved: Freelancer) => {
      if (session) {
        setSession({
          ...session,
          name: saved.name,
          freelancerId: saved.id,
        });
      }
      setSelectedCityId(saved.cityId);
      selectFreelancer(saved.id);
      requestFlyTo(saved.coordinates.lng, saved.coordinates.lat, 13.5);
      handledRouteRef.current = `/freelancer/${saved.slug}|${allFreelancers.length + 1}`;
      navigate(`/freelancer/${saved.slug}`);
    },
    [
      session,
      setSession,
      setSelectedCityId,
      selectFreelancer,
      requestFlyTo,
      allFreelancers.length,
      navigate,
    ]
  );

  const handleSignOut = useCallback(() => {
    setSession(null);
    if (drawerView.type === 'editor' || drawerView.type === 'auth') {
      closeDrawer();
      navigate('/');
    }
  }, [setSession, drawerView.type, closeDrawer, navigate]);

  const activeProfileFreelancer = useMemo(() => {
    if (drawerView.type !== 'profile') return null;
    return (
      allFreelancers.find((f) => f.id === drawerView.freelancerId) ?? null
    );
  }, [drawerView, allFreelancers]);

  const editorProfile = useMemo(() => {
    if (drawerView.type !== 'editor') return undefined;
    if (drawerView.freelancerId) {
      return allFreelancers.find((f) => f.id === drawerView.freelancerId);
    }
    return ownFreelancer;
  }, [drawerView, allFreelancers, ownFreelancer]);

  const drawerShouldShow =
    drawerView.type !== 'closed' && !(isMobile && isPickingLocation);

  const drawerAriaLabel =
    drawerView.type === 'profile'
      ? activeProfileFreelancer
        ? `${activeProfileFreelancer.name} profile`
        : 'Freelancer profile'
      : drawerView.type === 'auth'
        ? 'Sign in'
        : 'Freelancer profile editor';

  return (
    <div className="flex h-screen h-dvh w-full flex-col overflow-hidden bg-white text-brand-primary dark:bg-brand-dark-bg dark:text-white">
      {/* Section 1: Sticky 72px Header */}
      <Header
        cities={cities}
        allFreelancers={allFreelancers}
        filteredFreelancers={filteredFreelancers}
        ownFreelancer={ownFreelancer}
        onLogoClick={handleLogoClick}
        onSelectCity={handleSelectCity}
        onJumpToMatch={handleJumpToMatch}
        onOpenAuth={handleOpenAuth}
        onOpenEditor={handleOpenEditor}
        onOpenOwnProfile={handleOpenProfile}
        onSignOut={handleSignOut}
      />

      {/* Section 2: Full-Screen Vector Map */}
      <CommunityMap
        freelancers={filteredFreelancers}
        isLoading={isLoadingFreelancers}
        onOpenProfile={handleOpenProfile}
      />

      {/* Section 3: Responsive Right-Side Drawer */}
      <DrawerShell
        open={drawerShouldShow}
        onClose={handleCloseDrawer}
        ariaLabel={drawerAriaLabel}
      >
        {drawerView.type === 'profile' && (
          <ProfileDrawer
            key={drawerView.freelancerId}
            freelancer={activeProfileFreelancer}
            isLoading={isLoadingFreelancers}
            isOwner={
              Boolean(ownFreelancer) &&
              ownFreelancer?.id === activeProfileFreelancer?.id
            }
            onClose={handleCloseDrawer}
            onEdit={(id) => handleOpenEditor(id)}
          />
        )}

        {drawerView.type === 'auth' && (
          <AuthDrawer
            onClose={handleCloseDrawer}
            onAuthenticated={handleAuthenticated}
          />
        )}

        {drawerView.type === 'editor' && (
          <ProfileEditorDrawer
            existingProfile={editorProfile}
            onClose={handleCloseDrawer}
            onSaved={handleProfileSaved}
          />
        )}
      </DrawerShell>
    </div>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<MapPlatformShell />} />
            <Route path="/city/:citySlug" element={<MapPlatformShell />} />
            <Route
              path="/freelancer/:freelancerSlug"
              element={<MapPlatformShell />}
            />
            <Route path="/login" element={<MapPlatformShell />} />
            <Route path="/profile/create" element={<MapPlatformShell />} />
            <Route path="/profile/edit" element={<MapPlatformShell />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </MotionConfig>
    </QueryClientProvider>
  );
}

export default App;
