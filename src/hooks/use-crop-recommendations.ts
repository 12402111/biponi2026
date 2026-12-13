import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { createIsomorphicFn } from '@tanstack/react-start';
import { z } from 'zod';

const schema = z.object({
  generated: z.string(), plant_month: z.number(), method: z.string(),
  costs_are_placeholders: z.boolean(), prices_provided: z.boolean(),
  upazilas: z.record(z.string(), z.object({ recommended: z.array(z.unknown()), needs_price: z.array(z.string()),
    next_14_days: z.object({ rain_mm_next_14d: z.number(), coldest_night_c: z.number(), hottest_day_c: z.number() }) })),
});
const fetchRecommendations = createIsomorphicFn()
  .server(async () => {
    const { getRequest } = await import('@tanstack/react-start/server');
    return fetch(new URL('/data/crop_recommendations.json', getRequest().url));
  })
  .client(async () => fetch('/data/crop_recommendations.json'));
export const recommendationOptions = () => queryOptions({
  queryKey: ['crop-recommendations'], staleTime: 5 * 60_000, retry: false,
  queryFn: async () => {
    const response = await fetchRecommendations();
    if (!response.ok) throw new Error('Crop recommendations are unavailable.');
    return schema.parse(await response.json());
  },
});
export function useCropRecommendations() { return useSuspenseQuery(recommendationOptions()).data; }