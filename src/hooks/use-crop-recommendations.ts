import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { createIsomorphicFn } from '@tanstack/react-start';
import type { CropInfo } from '../lib/best-crops';
export type Upazila = { name_en: string; name_bn: string; district: string; lat: number; lon: number };
const get = createIsomorphicFn()
  .server(async (p: string) => { const { getRequest } = await import('@tanstack/react-start/server'); return fetch(new URL(p, getRequest().url)); })
  .client(async (p: string) => fetch(p));
export const recommendationOptions = () => queryOptions({
  queryKey: ['best-crops-data'], staleTime: Infinity, retry: false,
  queryFn: async () => {
    const [a, b] = await Promise.all([get('/data/district_yields.json'), get('/data/upazilas.json')]);
    if (!a.ok || !b.ok) throw new Error('Crop data unavailable');
    const y = await a.json() as { districts: Record<string, { yield_factor: number; crops: Record<string, CropInfo> }> };
    return { districts: y.districts, upazilas: await b.json() as Upazila[] };
  },
});
export function useCropRecommendations() { return useSuspenseQuery(recommendationOptions()).data; }
