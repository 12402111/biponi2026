import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { forecastRange, forecastSchema, isForecastStale, selectForecast, type PriceForecast } from '../lib/price-forecast';

const row: PriceForecast = { crop: 'wheat', market: 'Market Average', source: 'rtfp', method: 'band', horizon: '3m', ref_date: '2026-07-01', current: 60, change_pct: 5, low_pct: -10, high_pct: 20, price: 60, low: 54, high: 72, signal: 'stable', volatility: 'medium' };
describe('Price advisor rules', () => {
  it('uses current price when the local price is empty', () => {
    expect(forecastRange(row, '')).toEqual({ base: 60, low: 54, high: 72, expected: 60 });
  });
  it('applies percentage bounds to the entered local price', () => {
    expect(forecastRange(row, '100')).toEqual({ base: 100, low: 90, high: 120, expected: 100 });
  });
  it('applies expected change only for ensemble predictions', () => {
    expect(forecastRange({ ...row, method: 'ensemble' }, '100')?.expected).toBe(105);
  });
  it('accepts Bangla prices and rejects non-positive or invalid values', () => {
    expect(forecastRange(row, '১০০')?.low).toBe(90);
    for (const input of ['0', '-1', 'hello', 'Infinity']) expect(forecastRange(row, input)).toBeNull();
  });
  it('defaults to Market Average when available, otherwise to a real market', () => {
    const regional = { ...row, market: 'Bogura Sadar' };
    expect(selectForecast([regional, row], 'wheat')?.market).toBe('Market Average');
    expect(selectForecast([regional], 'wheat')?.market).toBe('Bogura Sadar');
    expect(selectForecast([], 'wheat')).toBeUndefined();
  });
  it('warns only when the reference date is older than 30 days', () => {
    expect(isForecastStale('2026-11-14', new Date('2026-12-14T00:00:00Z'))).toBe(false);
    expect(isForecastStale('2026-11-13', new Date('2026-12-14T00:00:00Z'))).toBe(true);
  });
  it('validates the supplied export and retains national chickpea coverage', () => {
    const rows = z.array(forecastSchema).parse(JSON.parse(readFileSync('public/data/price_forecasts.json', 'utf8')));
    expect(rows).toHaveLength(206);
    expect(selectForecast(rows, 'chickpea')).toMatchObject({ source: 'agripricebd', market: 'national', method: 'ensemble' });
    expect(selectForecast(rows, 'wheat')?.market).toBe('Market Average');
  });
});