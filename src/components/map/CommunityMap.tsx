import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MapPin } from 'lucide-react';
import { createCustomMapStyle } from '@/map/mapStyles';
import {
  isClusterFeature,
  useClusterIndex,
  type MapFeature,
} from '@/hooks/useClusterIndex';
import { useAppStore } from '@/store/useAppStore';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { FreelancerPin } from '@/components/map/FreelancerPin';
import { ClusterPin } from '@/components/map/ClusterPin';
import type { Freelancer } from '@/types/domain';

interface CommunityMapProps {
  freelancers: Freelancer[];
  isLoading: boolean;
  onOpenProfile: (freelancer: Freelancer) => void;
}

interface MarkerRecord {
  key: string;
  marker: maplibregl.Marker;
  element: HTMLDivElement;
  feature: MapFeature;
}

export function CommunityMap({
  freelancers,
  isLoading,
  onOpenProfile,
}: CommunityMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRecordsRef = useRef<Map<string, MarkerRecord>>(new Map());
  const draftMarkerRef = useRef<maplibregl.Marker | null>(null);
  const lastZoomBucketRef = useRef<number>(-1);
  const appliedThemeRef = useRef<string | null>(null);

  const [renderedRecords, setRenderedRecords] = useState<MarkerRecord[]>([]);
  const [mapReady, setMapReady] = useState(false);
  const [mapInitError, setMapInitError] = useState<string | null>(null);

  const theme = useAppStore((s) => s.theme);
  const setViewport = useAppStore((s) => s.setViewport);
  const selectedFreelancerId = useAppStore((s) => s.selectedFreelancerId);
  const hoveredFreelancerId = useAppStore((s) => s.hoveredFreelancerId);
  const setHoveredFreelancer = useAppStore((s) => s.setHoveredFreelancer);
  const flyToTarget = useAppStore((s) => s.flyToTarget);
  const isPickingLocation = useAppStore((s) => s.isPickingLocation);
  const setPickingLocation = useAppStore((s) => s.setPickingLocation);
  const draftCoordinates = useAppStore((s) => s.draftCoordinates);
  const setDraftCoordinates = useAppStore((s) => s.setDraftCoordinates);
  const drawerView = useAppStore((s) => s.drawerView);

  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1023px)');

  const clusterIndex = useClusterIndex(freelancers);

  const syncClustersRef = useRef<() => void>(() => {});

  const syncClusters = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    const bounds = map.getBounds();
    const west = bounds.getWest();
    const east = bounds.getEast();
    const south = bounds.getSouth();
    const north = bounds.getNorth();

    const lngSpan = Math.max(east - west, 0.02);
    const latSpan = Math.max(north - south, 0.02);
    const padX = lngSpan * 0.35;
    const padY = latSpan * 0.35;

    const bbox: [number, number, number, number] = [
      Math.max(-180, west - padX),
      Math.max(-85, south - padY),
      Math.min(180, east + padX),
      Math.min(85, north + padY),
    ];

    const zoom = Math.floor(map.getZoom());
    const features = clusterIndex.getClusters(bbox, zoom) as MapFeature[];

    const currentMap = markerRecordsRef.current;
    const nextKeys = new Set<string>();
    const nextRecords: MarkerRecord[] = [];

    for (const feature of features) {
      const [lng, lat] = feature.geometry.coordinates;
      const key = isClusterFeature(feature)
        ? `cluster-${feature.properties.cluster_id}`
        : `fl-${feature.properties.freelancerId}`;

      nextKeys.add(key);

      const existing = currentMap.get(key);
      if (existing) {
        existing.feature = feature;
        existing.marker.setLngLat([lng, lat]);
        nextRecords.push(existing);
      } else {
        const el = document.createElement('div');
        el.className = 'pinwork-marker-host';
        const marker = new maplibregl.Marker({
          element: el,
          anchor: 'center',
        })
          .setLngLat([lng, lat])
          .addTo(map);

        const rec: MarkerRecord = { key, marker, element: el, feature };
        currentMap.set(key, rec);
        nextRecords.push(rec);
      }
    }

    for (const [key, rec] of currentMap.entries()) {
      if (!nextKeys.has(key)) {
        rec.marker.remove();
        currentMap.delete(key);
      }
    }

    setRenderedRecords(nextRecords);
  }, [clusterIndex]);

  syncClustersRef.current = syncClusters;

  // Initialize MapLibre GL JS instance once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialTheme = useAppStore.getState().theme;
    const initialViewport = useAppStore.getState().viewport;
    appliedThemeRef.current = initialTheme;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: createCustomMapStyle(initialTheme),
        center: [initialViewport.lng, initialViewport.lat],
        zoom: initialViewport.zoom,
        minZoom: 1.8,
        maxZoom: 18,
        attributionControl: false,
        pitchWithRotate: false,
        dragRotate: false,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to initialize vector map.';
      setMapInitError(message);
      setMapReady(true);
      return;
    }

    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-left'
    );

    map.on('load', () => {
      setMapReady(true);
      map.resize();
      lastZoomBucketRef.current = Math.floor(map.getZoom());
      syncClustersRef.current();
    });

    map.on('style.load', () => {
      setMapReady(true);
      syncClustersRef.current();
    });

    map.on('resize', () => {
      syncClustersRef.current();
    });

    map.on('error', (event) => {
      if (event.error) {
        console.warn('MapLibre warning:', event.error.message);
      }
      setMapReady(true);
    });

    map.on('zoom', () => {
      const bucket = Math.floor(map.getZoom());
      if (bucket !== lastZoomBucketRef.current) {
        lastZoomBucketRef.current = bucket;
        syncClustersRef.current();
      }
    });

    map.on('moveend', () => {
      const center = map.getCenter();
      setViewport({
        lng: Number(center.lng.toFixed(5)),
        lat: Number(center.lat.toFixed(5)),
        zoom: Number(map.getZoom().toFixed(2)),
      });
      lastZoomBucketRef.current = Math.floor(map.getZoom());
      syncClustersRef.current();
    });

    mapRef.current = map;
    lastZoomBucketRef.current = Math.floor(map.getZoom());
    syncClustersRef.current();
    const rafId = requestAnimationFrame(() => {
      map.resize();
      syncClustersRef.current();
    });

    const recordsMap = markerRecordsRef.current;
    return () => {
      cancelAnimationFrame(rafId);
      for (const rec of recordsMap.values()) {
        rec.marker.remove();
      }
      recordsMap.clear();
      draftMarkerRef.current?.remove();
      draftMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-sync clusters whenever filtered freelancers / clusterIndex change
  useEffect(() => {
    if (!mapRef.current) return;
    syncClusters();
  }, [syncClusters]);

  // Update custom vector map style when theme toggles
  useEffect(() => {
    const map = mapRef.current;
    if (!map || appliedThemeRef.current === theme) return;
    appliedThemeRef.current = theme;
    map.setStyle(createCustomMapStyle(theme));
  }, [theme]);

  // Execute smooth flyTo requests (City Selector, Search Jump, Profile Create)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !flyToTarget) return;
    map.flyTo({
      center: [flyToTarget.lng, flyToTarget.lat],
      zoom: flyToTarget.zoom,
      duration: 680,
      essential: true,
    });
  }, [flyToTarget]);

  // Update z-index of active / hovered markers so tooltips & selected pins sit cleanly above peers
  useEffect(() => {
    for (const rec of renderedRecords) {
      const el = rec.marker.getElement();
      if (isClusterFeature(rec.feature)) {
        el.style.zIndex = '1';
      } else {
        const fid = rec.feature.properties.freelancerId;
        if (fid === selectedFreelancerId) {
          el.style.zIndex = '30';
        } else if (fid === hoveredFreelancerId) {
          el.style.zIndex = '25';
        } else {
          el.style.zIndex = '2';
        }
      }
    }
  }, [renderedRecords, selectedFreelancerId, hoveredFreelancerId]);

  // Handle interactive map pin placement when creating or editing a profile
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const canvas = map.getCanvas();
    canvas.style.cursor = isPickingLocation ? 'crosshair' : '';

    if (!isPickingLocation) return;

    const handleClick = (e: maplibregl.MapMouseEvent) => {
      const coords = {
        lng: Number(e.lngLat.lng.toFixed(5)),
        lat: Number(e.lngLat.lat.toFixed(5)),
      };
      setDraftCoordinates(coords);
      setPickingLocation(false);
    };

    map.on('click', handleClick);
    return () => {
      canvas.style.cursor = '';
      map.off('click', handleClick);
    };
  }, [isPickingLocation, setDraftCoordinates, setPickingLocation]);

  // Render temporary placement pin in Editor drawer mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (drawerView.type === 'editor' && draftCoordinates) {
      if (!draftMarkerRef.current) {
        const el = document.createElement('div');
        el.className =
          'h-5 w-5 rounded-full border-2 border-white bg-brand-accent shadow-md dark:border-brand-dark-bg dark:bg-brand-accent-bright';
        draftMarkerRef.current = new maplibregl.Marker({
          element: el,
          anchor: 'center',
        })
          .setLngLat([draftCoordinates.lng, draftCoordinates.lat])
          .addTo(map);
      } else {
        draftMarkerRef.current.setLngLat([
          draftCoordinates.lng,
          draftCoordinates.lat,
        ]);
      }
    } else {
      draftMarkerRef.current?.remove();
      draftMarkerRef.current = null;
    }
  }, [drawerView.type, draftCoordinates]);

  const handleSelectFreelancer = useCallback(
    (freelancer: Freelancer) => {
      onOpenProfile(freelancer);
      const map = mapRef.current;
      if (!map) return;

      // Keep selected pin comfortably visible beside the right-side drawer
      const drawerWidth = isDesktop ? 420 : isTablet ? 480 : 0;
      if (drawerWidth > 0) {
        const containerWidth = map.getContainer().clientWidth;
        const point = map.project([
          freelancer.coordinates.lng,
          freelancer.coordinates.lat,
        ]);
        const safeRightBoundary = containerWidth - drawerWidth - 48;
        if (point.x > safeRightBoundary || point.x < 36) {
          const targetX = (containerWidth - drawerWidth) / 2;
          map.panBy([point.x - targetX, 0], { duration: 220 });
        }
      }
    },
    [isDesktop, isTablet, onOpenProfile]
  );

  const handleExpandCluster = useCallback(
    (clusterId: number, lng: number, lat: number) => {
      const map = mapRef.current;
      if (!map) return;
      const zoom = Math.min(clusterIndex.getClusterExpansionZoom(clusterId), 16);
      map.easeTo({
        center: [lng, lat],
        zoom,
        duration: 380,
      });
    },
    [clusterIndex]
  );

  const showEmptyState = !isLoading && freelancers.length === 0;

  return (
    <main
      className="relative flex-1 min-h-0 w-full overflow-hidden bg-[#F7F7F5] dark:bg-brand-dark-bg"
      aria-label="Freelancer Community Map"
    >
      <div
        ref={containerRef}
        className="absolute inset-0 h-full w-full"
        tabIndex={0}
        aria-label="Interactive vector map of freelancer profiles"
      />

      {/* Portal-mounted MapLibre markers */}
      {renderedRecords.map((rec) => {
        if (isClusterFeature(rec.feature)) {
          const { cluster_id, point_count } = rec.feature.properties;
          const [lng, lat] = rec.feature.geometry.coordinates;
          return createPortal(
            <ClusterPin
              key={rec.key}
              pointCount={point_count}
              theme={theme}
              onClick={() => handleExpandCluster(cluster_id, lng, lat)}
            />,
            rec.element
          );
        }

        const { freelancer } = rec.feature.properties;
        return createPortal(
          <FreelancerPin
            key={rec.key}
            freelancer={freelancer}
            isSelected={selectedFreelancerId === freelancer.id}
            isHovered={hoveredFreelancerId === freelancer.id}
            theme={theme}
            onSelect={handleSelectFreelancer}
            onHoverChange={setHoveredFreelancer}
          />,
          rec.element
        );
      })}

      {/* Subtle non-pill skeleton state while initial data or map initializes */}
      {(isLoading || !mapReady) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-pulse bg-[#F7F7F5]/60 dark:bg-brand-dark-bg/60"
        />
      )}

      {/* Minimal Empty State */}
      {showEmptyState && !mapInitError && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6">
          <div className="flex flex-col items-center gap-3 rounded-xl border border-brand-border bg-white px-8 py-6 text-center shadow-sm dark:border-brand-border-dark dark:bg-brand-dark-surface">
            <MapPin
              className="h-6 w-6 text-gray-400 dark:text-zinc-500"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <p className="text-base font-medium text-brand-primary dark:text-white">
              No freelancers found.
            </p>
          </div>
        </div>
      )}

      {mapInitError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center px-6">
          <div className="rounded-xl border border-brand-border bg-white px-6 py-4 text-center text-sm text-brand-primary shadow-sm dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white">
            {mapInitError}
          </div>
        </div>
      )}
    </main>
  );
}
