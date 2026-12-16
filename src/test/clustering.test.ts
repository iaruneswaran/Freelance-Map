import { describe, expect, it } from 'vitest';
import Supercluster from 'supercluster';
import { SEED_FREELANCERS } from '@/data/freelancers';

describe('Supercluster marker clustering', () => {
  it('clusters nearby city freelancers at low zoom and separates them at high zoom', () => {
    const sc = new Supercluster({
      radius: 56,
      maxZoom: 15,
      minPoints: 2,
    });

    sc.load(
      SEED_FREELANCERS.map((f) => ({
        type: 'Feature' as const,
        properties: { freelancerId: f.id },
        geometry: {
          type: 'Point' as const,
          coordinates: [f.coordinates.lng, f.coordinates.lat],
        },
      }))
    );

    const sfLowZoom = sc.getClusters([-122.6, 37.65, -122.3, 37.85], 9);
    expect(sfLowZoom.some((item) => item.properties && 'cluster' in item.properties && item.properties.cluster)).toBe(true);

    const sfHighZoom = sc.getClusters([-122.6, 37.65, -122.3, 37.85], 15);
    expect(sfHighZoom.length).toBe(6);
    expect(
      sfHighZoom.every(
        (item) => !('cluster' in item.properties && item.properties.cluster)
      )
    ).toBe(true);
  });
});
