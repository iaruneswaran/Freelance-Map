import { describe, expect, it } from 'vitest';
import { validateStyleMin } from '@maplibre/maplibre-gl-style-spec';
import { createCustomMapStyle } from '@/map/mapStyles';

describe('createCustomMapStyle', () => {
  it('passes MapLibre style specification validation in both light and dark modes', () => {
    const lightErrors = validateStyleMin(createCustomMapStyle('light') as never);
    const darkErrors = validateStyleMin(createCustomMapStyle('dark') as never);
    expect(lightErrors).toEqual([]);
    expect(darkErrors).toEqual([]);
  });
  it('uses OpenFreeMap vector source and Noto Sans glyphs without sprites', () => {
    const style = createCustomMapStyle('light');
    expect(style.version).toBe(8);
    expect(style.sources.openmaptiles).toEqual({
      type: 'vector',
      url: 'https://tiles.openfreemap.org/planet',
    });
    expect(style.glyphs).toBe('https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf');
    expect(style.sprite).toBeUndefined();
  });

  it('applies exact Light Mode color tokens', () => {
    const light = createCustomMapStyle('light');
    const byId = new Map(light.layers.map((l) => [l.id, l]));

    expect(byId.get('background')?.paint).toMatchObject({
      'background-color': '#F7F7F5',
    });
    expect(byId.get('water')?.paint).toMatchObject({
      'fill-color': '#DCEFFF',
    });
    expect(byId.get('park')?.paint).toMatchObject({
      'fill-color': '#EAF5E6',
    });
    expect(byId.get('building')?.paint).toMatchObject({
      'fill-color': '#ECECEC',
    });
    expect(byId.get('road-minor')?.paint).toMatchObject({
      'line-color': '#FFFFFF',
    });
    expect(byId.get('place-city-labels')?.paint).toMatchObject({
      'text-color': '#2B2B2B',
    });
  });

  it('applies exact Dark Mode color tokens', () => {
    const dark = createCustomMapStyle('dark');
    const byId = new Map(dark.layers.map((l) => [l.id, l]));

    expect(byId.get('background')?.paint).toMatchObject({
      'background-color': '#111315',
    });
    expect(byId.get('water')?.paint).toMatchObject({
      'fill-color': '#1C3348',
    });
    expect(byId.get('park')?.paint).toMatchObject({
      'fill-color': '#1E3024',
    });
    expect(byId.get('building')?.paint).toMatchObject({
      'fill-color': '#1D1F22',
    });
    expect(byId.get('road-minor')?.paint).toMatchObject({
      'line-color': '#232528',
    });
    expect(byId.get('place-city-labels')?.paint).toMatchObject({
      'text-color': '#FFFFFF',
    });
  });

  it('includes street, area, park, water, and landmark labels while excluding aeroway and housenumber layers', () => {
    const light = createCustomMapStyle('light');
    const sourceLayers = new Set(
      light.layers
        .map((l) => ('source-layer' in l ? l['source-layer'] : undefined))
        .filter(Boolean)
    );

    expect(sourceLayers.has('place')).toBe(true);
    expect(sourceLayers.has('transportation_name')).toBe(true);
    expect(sourceLayers.has('park')).toBe(true);
    expect(sourceLayers.has('water_name')).toBe(true);
    expect(sourceLayers.has('poi')).toBe(true);
    expect(sourceLayers.has('aerodrome_label')).toBe(false);
    expect(sourceLayers.has('aeroway')).toBe(false);
    expect(sourceLayers.has('housenumber')).toBe(false);
    expect(sourceLayers.has('mountain_peak')).toBe(false);
  });
});
