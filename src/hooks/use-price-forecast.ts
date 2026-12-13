import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { createIsomorphicFn } from '@tanstack/react-start';
import { z } from 'zod';
import { forecastSchema, selectForecast } from '../lib/price-forecast';

const fetchForecasts = createIsomorphicFn()
  .server(async () => {
    const { getRequest } = await import('@tanstack/react-start/server');
    return fetch(new URL('/data/price_forecasts.json', getRequest().url));
  })
  .client(async () => fetch('/data/price_forecasts.json'));

export const priceForecastOptions = () => queryOptions({
  queryKey: ['price-forecasts'], staleTime: 5 * 60_000, retry: false,
  queryFn: async () => {
    const response = await fetchForecasts();
    if (!response.ok) throw new Error('Price forecasts are unavailable.');
    return z.array(forecastSchema).parse(await response.json());
  },
});

export function usePriceForecast(crop?: string, market?: string) {
  const { data } = useSuspenseQuery(priceForecastOptions());
  const row = selectForecast(data, crop, market);
  return { row, crops: [...new Set(data.map(r => r.crop))],
    markets: data.filter(r => r.crop === row?.crop).map(r => r.market) };
}