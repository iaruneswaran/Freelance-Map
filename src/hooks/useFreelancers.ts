import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { freelancerService } from '@/services/freelancerService';
import type { DirectMessage, Freelancer } from '@/types/domain';

export const QUERY_KEYS = {
  freelancers: ['freelancers'] as const,
  cities: ['cities'] as const,
};

export function useFreelancersQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.freelancers,
    queryFn: () => freelancerService.listFreelancers(),
    staleTime: 60_000,
  });
}

export function useCitiesQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.cities,
    queryFn: () => freelancerService.listCities(),
    staleTime: Infinity,
  });
}

export function useSaveProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      input: Omit<Freelancer, 'id' | 'slug' | 'updatedAt'> & { id?: string }
    ) => freelancerService.upsertProfile(input),
    onSuccess: (saved) => {
      queryClient.setQueryData<Freelancer[]>(QUERY_KEYS.freelancers, (old = []) => {
        const filtered = old.filter((item) => item.id !== saved.id);
        return [saved, ...filtered];
      });
    },
  });
}

export function useSendMessageMutation() {
  return useMutation({
    mutationFn: (payload: Omit<DirectMessage, 'id' | 'createdAt'>) =>
      freelancerService.sendMessage(payload),
  });
}
