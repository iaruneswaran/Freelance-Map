import type { StyleSpecification } from 'maplibre-gl';
import type { ThemeMode } from '@/types/domain';

interface Palette {
  land: string;
  water: string;
  park: string;
  building: string;
  buildingOutline: string;
  road: string;
  roadCasing: string;
  border: string;
  label: string;
  labelHalo: string;
}

const LIGHT_PALETTE: Palette = {
  land: '#F7F7F5',
  water: '#DCEFFF',
  park: '#EAF5E6',
  building: '#ECECEC',
  buildingOutline: '#E2E2DE',
  road: '#FFFFFF',
  roadCasing: '#E6E6E2',
  border: '#E1E1DC',
  label: '#2B2B2B',
  labelHalo: '#F7F7F5',
};

const DARK_PALETTE: Palette = {
  land: '#111315',
  water: '#1C3348',
  park: '#1E3024',
  building: '#1D1F22',
  buildingOutline: '#25282C',
  road: '#232528',
  roadCasing: '#181A1D',
  border: '#25282E',
  label: '#FFFFFF',
  labelHalo: '#111315',
};

const ROAD_CLASSES = [
  'motorway',
  'trunk',
  'primary',
  'secondary',
  'tertiary',
  'minor',
  'service',
];

export function createCustomMapStyle(theme: ThemeMode): StyleSpecification {
  const p = theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;

  return {
    version: 8,
    name: theme === 'dark' ? 'Pinwork Map Dark' : 'Pinwork Map Light',
    sources: {
      openmaptiles: {
        type: 'vector',
        url: 'https://tiles.openfreemap.org/planet',
      },
    },
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    layers: [
      // Land background
      {
        id: 'background',
        type: 'background',
        paint: {
          'background-color': p.land,
        },
      },

      // Parks & soft natural green spaces
      {
        id: 'landcover-park',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['in', ['get', 'class'], ['literal', ['grass', 'wood']]],
        paint: {
          'fill-color': p.park,
          'fill-opacity': 0.9,
        },
      },
      {
        id: 'landuse-park',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landuse',
        filter: [
          'in',
          ['get', 'class'],
          ['literal', ['park', 'cemetery', 'recreation_ground']],
        ],
        paint: {
          'fill-color': p.park,
        },
      },
      {
        id: 'park',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'park',
        paint: {
          'fill-color': p.park,
        },
      },

      // Water bodies & waterways
      {
        id: 'water',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'fill-color': p.water,
        },
      },
      {
        id: 'waterway',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'waterway',
        minzoom: 8,
        paint: {
          'line-color': p.water,
          'line-width': ['interpolate', ['linear'], ['zoom'], 8, 0.8, 14, 3],
        },
      },

      // Buildings (subtle architectural footprints)
      {
        id: 'building',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 13,
        paint: {
          'fill-color': p.building,
          'fill-outline-color': p.buildingOutline,
          'fill-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0.35, 14.5, 0.95],
        },
      },

      // Very subtle borders (no heavy outlines)
      {
        id: 'boundary-admin-state',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'boundary',
        filter: [
          'all',
          ['==', ['get', 'admin_level'], 4],
          ['!=', ['get', 'maritime'], 1],
        ],
        minzoom: 3,
        paint: {
          'line-color': p.border,
          'line-width': 0.7,
          'line-opacity': 0.45,
          'line-dasharray': [4, 3],
        },
      },
      {
        id: 'boundary-admin-country',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'boundary',
        filter: [
          'all',
          ['==', ['get', 'admin_level'], 2],
          ['!=', ['get', 'maritime'], 1],
        ],
        paint: {
          'line-color': p.border,
          'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.7, 8, 1.1],
          'line-opacity': 0.7,
        },
      },

      // Road casings for clean crisp contrast (especially white roads on soft light land)
      {
        id: 'road-minor-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 12,
        filter: [
          'all',
          ['in', ['get', 'class'], ['literal', ['minor', 'service']]],
          ['!=', ['get', 'brunnel'], 'tunnel'],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': p.roadCasing,
          'line-width': [
            'interpolate',
            ['exponential', 1.5],
            ['zoom'],
            12,
            1.2,
            15,
            5.2,
            18,
            14,
          ],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 12, 0.4, 13.5, 0.9],
        },
      },
      {
        id: 'road-tertiary-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 10,
        filter: [
          'all',
          ['==', ['get', 'class'], 'tertiary'],
          ['!=', ['get', 'brunnel'], 'tunnel'],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': p.roadCasing,
          'line-width': [
            'interpolate',
            ['exponential', 1.5],
            ['zoom'],
            10,
            1.2,
            12,
            3,
            16,
            9,
            18,
            16,
          ],
          'line-opacity': 0.9,
        },
      },
      {
        id: 'road-secondary-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 9,
        filter: [
          'all',
          ['==', ['get', 'class'], 'secondary'],
          ['!=', ['get', 'brunnel'], 'tunnel'],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': p.roadCasing,
          'line-width': [
            'interpolate',
            ['exponential', 1.5],
            ['zoom'],
            9,
            1.3,
            12,
            3.5,
            16,
            10.5,
            18,
            18,
          ],
          'line-opacity': 0.9,
        },
      },
      {
        id: 'road-primary-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 7,
        filter: [
          'all',
          ['==', ['get', 'class'], 'primary'],
          ['!=', ['get', 'brunnel'], 'tunnel'],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': p.roadCasing,
          'line-width': [
            'interpolate',
            ['exponential', 1.5],
            ['zoom'],
            7,
            1.4,
            12,
            4,
            16,
            12,
            18,
            19.5,
          ],
          'line-opacity': 0.95,
        },
      },
      {
        id: 'road-motorway-trunk-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 6,
        filter: [
          'all',
          ['in', ['get', 'class'], ['literal', ['motorway', 'trunk']]],
          ['!=', ['get', 'brunnel'], 'tunnel'],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': p.roadCasing,
          'line-width': [
            'interpolate',
            ['exponential', 1.5],
            ['zoom'],
            6,
            1.5,
            12,
            4.8,
            16,
            14,
            18,
            22,
          ],
          'line-opacity': 0.95,
        },
      },

      // Road fills (#FFFFFF in light, #232528 in dark)
      {
        id: 'road-minor',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 12,
        filter: [
          'all',
          ['in', ['get', 'class'], ['literal', ['minor', 'service']]],
          ['!=', ['get', 'brunnel'], 'tunnel'],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': p.road,
          'line-width': [
            'interpolate',
            ['exponential', 1.5],
            ['zoom'],
            12,
            0.7,
            15,
            3.8,
            18,
            12,
          ],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 12, 0.5, 13.5, 1],
        },
      },
      {
        id: 'road-secondary-tertiary',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 9,
        filter: [
          'all',
          ['in', ['get', 'class'], ['literal', ['secondary', 'tertiary']]],
          ['!=', ['get', 'brunnel'], 'tunnel'],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': p.road,
          'line-width': [
            'interpolate',
            ['exponential', 1.5],
            ['zoom'],
            9,
            0.8,
            12,
            2.4,
            16,
            8.5,
            18,
            15.5,
          ],
        },
      },
      {
        id: 'road-primary',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 7,
        filter: [
          'all',
          ['==', ['get', 'class'], 'primary'],
          ['!=', ['get', 'brunnel'], 'tunnel'],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': p.road,
          'line-width': [
            'interpolate',
            ['exponential', 1.5],
            ['zoom'],
            7,
            0.8,
            12,
            2.8,
            16,
            10,
            18,
            17,
          ],
        },
      },
      {
        id: 'road-motorway-trunk',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 6,
        filter: [
          'all',
          ['in', ['get', 'class'], ['literal', ['motorway', 'trunk']]],
          ['!=', ['get', 'brunnel'], 'tunnel'],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': p.road,
          'line-width': [
            'interpolate',
            ['exponential', 1.5],
            ['zoom'],
            6,
            0.9,
            12,
            3.6,
            16,
            12,
            18,
            20,
          ],
        },
      },
      {
        id: 'road-bridge',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 11,
        filter: [
          'all',
          ['in', ['get', 'class'], ['literal', ROAD_CLASSES]],
          ['==', ['get', 'brunnel'], 'bridge'],
        ],
        layout: {
          'line-cap': 'butt',
          'line-join': 'round',
        },
        paint: {
          'line-color': p.road,
          'line-width': [
            'interpolate',
            ['exponential', 1.5],
            ['zoom'],
            11,
            2,
            16,
            10,
          ],
        },
      },

      // Minor, residential, and service street names (lowest label priority)
      {
        id: 'road-name-minor',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'transportation_name',
        minzoom: 12,
        maxzoom: 18,
        filter: [
          'all',
          ['has', 'name'],
          [
            'in',
            ['get', 'class'],
            ['literal', ['minor', 'service', 'residential', 'unclassified', 'living_street', 'track', 'path']],
          ],
        ],
        layout: {
          'symbol-placement': 'line',
          'symbol-spacing': 250,
          'text-rotation-alignment': 'map',
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 12, 9.5, 15, 11.5, 17, 13],
          'text-padding': 2,
        },
        paint: {
          'text-color': p.label,
          'text-opacity': theme === 'dark' ? 0.68 : 0.62,
          'text-halo-color': p.labelHalo,
          'text-halo-width': 1.5,
        },
      },

      // Key landmarks and POIs (text-only, no sprite icons required)
      {
        id: 'poi-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'poi',
        minzoom: 13,
        maxzoom: 18,
        filter: [
          'all',
          ['has', 'name'],
          [
            'in',
            ['get', 'class'],
            [
              'literal',
              [
                'attraction',
                'bus',
                'college',
                'garden',
                'hospital',
                'library',
                'monument',
                'museum',
                'park',
                'place_of_worship',
                'railway',
                'school',
                'stadium',
                'theatre',
                'theme_park',
                'town_hall',
                'university',
                'zoo',
              ],
            ],
          ],
        ],
        layout: {
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 13, 9.5, 15, 11],
          'text-max-width': 8,
          'text-padding': 2,
        },
        paint: {
          'text-color': p.label,
          'text-opacity': theme === 'dark' ? 0.65 : 0.6,
          'text-halo-color': p.labelHalo,
          'text-halo-width': 1.4,
        },
      },

      // Water body labels
      {
        id: 'water-name-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'water_name',
        minzoom: 10,
        maxzoom: 18,
        filter: ['has', 'name'],
        layout: {
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 10, 10, 14, 12],
          'text-max-width': 8,
          'text-padding': 2,
        },
        paint: {
          'text-color': theme === 'dark' ? '#8AB8E6' : '#4A7BA7',
          'text-opacity': 0.85,
          'text-halo-color': p.labelHalo,
          'text-halo-width': 1.5,
        },
      },

      // Park & green space labels (e.g. Cubbon Park, Lalbagh)
      {
        id: 'park-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'park',
        minzoom: 11,
        maxzoom: 18,
        filter: ['has', 'name'],
        layout: {
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 11, 10.5, 14, 12.5],
          'text-max-width': 8,
          'text-padding': 2,
        },
        paint: {
          'text-color': theme === 'dark' ? '#8DC499' : '#3E6B48',
          'text-opacity': 0.85,
          'text-halo-color': p.labelHalo,
          'text-halo-width': 1.5,
        },
      },

      // Major road & street names
      {
        id: 'road-name-major',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'transportation_name',
        minzoom: 10,
        maxzoom: 18,
        filter: [
          'all',
          ['has', 'name'],
          [
            'in',
            ['get', 'class'],
            ['literal', ['motorway', 'trunk', 'primary', 'secondary', 'tertiary']],
          ],
        ],
        layout: {
          'symbol-placement': 'line',
          'symbol-spacing': 240,
          'text-rotation-alignment': 'map',
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 10, 10, 13, 11.5, 16, 13.5],
          'text-padding': 2,
        },
        paint: {
          'text-color': p.label,
          'text-opacity': theme === 'dark' ? 0.8 : 0.78,
          'text-halo-color': p.labelHalo,
          'text-halo-width': 1.8,
        },
      },

      // Neighbourhood, quarter, village, and hamlet names (lower priority than major areas)
      {
        id: 'place-neighbourhood-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        minzoom: 11,
        maxzoom: 18,
        filter: [
          'in',
          ['get', 'class'],
          ['literal', ['neighbourhood', 'quarter', 'village', 'hamlet', 'isolated_dwelling', 'island']],
        ],
        layout: {
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 11, 10, 14, 12, 16, 13],
          'text-letter-spacing': 0.02,
          'text-max-width': 8,
          'text-padding': 1,
        },
        paint: {
          'text-color': p.label,
          'text-opacity': theme === 'dark' ? 0.78 : 0.72,
          'text-halo-color': p.labelHalo,
          'text-halo-width': 1.5,
        },
      },

      // Major area names: suburbs, boroughs, and districts (placed after neighbourhoods for priority)
      {
        id: 'place-area-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        minzoom: 9.5,
        maxzoom: 18,
        filter: [
          'in',
          ['get', 'class'],
          ['literal', ['suburb', 'borough', 'district']],
        ],
        layout: {
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 10, 11, 13.5, 13.5, 16, 15],
          'text-letter-spacing': 0.04,
          'text-max-width': 8,
          'text-padding': 1,
        },
        paint: {
          'text-color': p.label,
          'text-opacity': theme === 'dark' ? 0.9 : 0.86,
          'text-halo-color': p.labelHalo,
          'text-halo-width': 1.8,
        },
      },

      // City & town names
      {
        id: 'place-town-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        minzoom: 7,
        maxzoom: 16,
        filter: ['==', ['get', 'class'], 'town'],
        layout: {
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 7, 11, 12, 14],
          'text-max-width': 8,
          'text-padding': 2,
        },
        paint: {
          'text-color': p.label,
          'text-opacity': 0.9,
          'text-halo-color': p.labelHalo,
          'text-halo-width': 1.5,
        },
      },
      {
        id: 'place-city-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        minzoom: 2.5,
        maxzoom: 16,
        filter: ['==', ['get', 'class'], 'city'],
        layout: {
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 3, 11, 8, 14, 12, 17],
          'text-max-width': 8,
          'text-padding': 4,
        },
        paint: {
          'text-color': p.label,
          'text-opacity': 0.94,
          'text-halo-color': p.labelHalo,
          'text-halo-width': 1.8,
        },
      },
    ],
  };
}
