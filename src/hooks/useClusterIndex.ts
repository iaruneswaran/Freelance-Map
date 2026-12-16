import { useMemo } from 'react';
import Supercluster from 'supercluster';
import type { Freelancer } from '@/types/domain';

export interface FreelancerPointProperties {
  cluster: false;
  freelancerId: string;
  freelancer: Freelancer;
}

export type ClusterProperties = Record<string, never>;

export type MapFeature =
  | Supercluster.ClusterFeature<ClusterProperties>
  | Supercluster.PointFeature<FreelancerPointProperties>;

export function isClusterFeature(
  feature: MapFeature
): feature is Supercluster.ClusterFeature<ClusterProperties> {
  return feature.properties.cluster === true;
}

export function useClusterIndex(freelancers: Freelancer[]) {
  const index = useMemo(() => {
    const sc = new Supercluster<FreelancerPointProperties, ClusterProperties>({
      radius: 56,
      maxZoom: 15,
      minPoints: 2,
    });

    const points: Supercluster.PointFeature<FreelancerPointProperties>[] =
      freelancers.map((f) => ({
        type: 'Feature',
        properties: {
          cluster: false,
          freelancerId: f.id,
          freelancer: f,
        },
        geometry: {
          type: 'Point',
          coordinates: [f.coordinates.lng, f.coordinates.lat],
        },
      }));

    sc.load(points);
    return sc;
  }, [freelancers]);

  return index;
}
