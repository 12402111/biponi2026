import { describe, expect, it } from 'vitest';
import { monthGap, profits, rankCrops } from '../lib/best-crops';
const c = (m: number[], mid: number) => ({ planting_months: m, crop_min_temp_c: 0, crop_max_temp_c: 40, yield_kg_per_decimal: { low: mid, mid, high: mid } });
describe('best crops', () => {
  it('wraps months around the year', () => expect(monthGap(12, 1)).toBe(1));
  it('ranks by closeness then yield, off-month last', () => {
    const r = rankCrops({ A: c([12], 5), B: c([1], 9), C: c([12], 8), D: c([6], 99) }, 12);
    expect(r.map(x => x.name)).toEqual(['C', 'A', 'B', 'D']); expect(r[3]?.offMonth).toBe(true);
  });
  it('profit = yield x bigha x 33 x price - spending', () => expect(profits({ low: 1, mid: 2, high: 3 }, 1, 100, 10)[1]?.profit).toBe(560));
});
