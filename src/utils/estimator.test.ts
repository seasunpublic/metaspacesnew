import { PRICING } from '../config/pricing';
import { describe, expect, it } from 'vitest';
import { calculateEstimate, completeHomeSpaces, normalizeSpaces, validateCarpetArea, type EstimatorInput } from './estimator';
import { formatLakh } from './format';

const base: EstimatorInput = { propertyType: 'apartment', configuration: '2bhk', finish: 'essential', spaces: ['kitchen'], features: [] };
const run = (patch: Partial<EstimatorInput>) => calculateEstimate({ ...base, ...patch });
const ok = (patch: Partial<EstimatorInput>) => {
  const r = run(patch);
  if (!r.ok) throw new Error('expected ok: ' + JSON.stringify(r.errors));
  return r.result;
};

describe('validation', () => {
  it('reports every missing selection', () => {
    const r = calculateEstimate({ spaces: [], features: [] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['configuration', 'finish', 'propertyType', 'spaces']);
  });
  it('rejects invalid carpet areas but allows blank', () => {
    expect(validateCarpetArea(null)).toBeUndefined();
    expect(validateCarpetArea(0)).toBeDefined();
    expect(validateCarpetArea(-50)).toBeDefined();
    expect(validateCarpetArea(120.5)).toBeDefined();
    expect(validateCarpetArea(Number.NaN)).toBeDefined();
    expect(validateCarpetArea(99999)).toBeDefined();
    expect(validateCarpetArea(1200)).toBeUndefined();
  });
  it('treats a selection made only of unavailable rooms as empty', () => {
    const r = run({ configuration: '1bhk', spaces: ['kidsBedroom', 'additionalBedroom'] });
    expect(r.ok).toBe(false);
  });
});

describe('selection normalisation', () => {
  it('removes duplicates', () => {
    expect(normalizeSpaces(['kitchen', 'kitchen', 'living'], '2bhk')).toEqual(['kitchen', 'living']);
  });
  it('removes rooms bundled in Complete Home but keeps add-ons', () => {
    expect(normalizeSpaces(['kitchen', 'completeHome', 'studyArea', 'wardrobes'], '3bhk')).toEqual(['completeHome', 'studyArea']);
  });
  it('drops rooms the configuration cannot have', () => {
    expect(normalizeSpaces(['kidsBedroom', 'kitchen'], '1bhk')).toEqual(['kitchen']);
    expect(normalizeSpaces(['additionalBedroom'], '2bhk')).toEqual([]);
  });
  it('adds dining and pooja to the package from 3BHK upwards', () => {
    expect(completeHomeSpaces('2bhk')).not.toContain('dining');
    expect(completeHomeSpaces('3bhk')).toContain('dining');
    expect(completeHomeSpaces('1bhk')).not.toContain('kidsBedroom');
  });
});

describe('calculation', () => {
  it('always returns min ≤ max, rounded to PRICING.roundTo', () => {
    const r = ok({ spaces: ['kitchen', 'living', 'wardrobes'], features: ['premiumLighting', 'customFurniture'] });
    expect(r.min).toBeLessThanOrEqual(r.max);
    expect(r.min % PRICING.roundTo).toBe(0);
    expect(r.max % PRICING.roundTo).toBe(0);
  });
  it('sums the four cost components', () => {
    const r = ok({ finish: 'premium', features: ['wallPanelling'] });
    expect(r.lines.map((l) => l.group)).toEqual(['base', 'space', 'finish', 'feature']);
    const rawMin = r.lines.reduce((s, l) => s + l.min, 0);
    expect(r.min).toBe(Math.floor(rawMin / PRICING.roundTo + 1e-9) * PRICING.roundTo);
  });
  it('Essential finish adds nothing; higher finishes cost more', () => {
    const e = ok({ finish: 'essential' });
    const p = ok({ finish: 'premium' });
    const l = ok({ finish: 'luxury' });
    expect(e.lines.find((x) => x.id === 'finish')!.min).toBe(0);
    expect(p.min).toBeGreaterThan(e.min);
    expect(l.min).toBeGreaterThan(p.min);
  });
  it('villas cost more than apartments for the same scope', () => {
    expect(ok({ propertyType: 'villa' }).min).toBeGreaterThan(ok({ propertyType: 'apartment' }).min);
  });
  it('prices one wardrobe per bedroom', () => {
    const two = ok({ spaces: ['wardrobes'] }).lines.find((l) => l.id === 'wardrobes')!;
    const three = ok({ configuration: '3bhk', spaces: ['wardrobes'] }).lines.find((l) => l.id === 'wardrobes')!;
    expect(two.quantity).toBe(2);
    expect(three.quantity).toBe(3);
    expect(three.min / two.min).toBeCloseTo(1.5, 5);
  });
  it('clamps carpet-area scaling', () => {
    const huge = ok({ spaces: ['living'], carpetArea: 15000 });
    const small = ok({ spaces: ['living'], carpetArea: 250 });
    expect(huge.areaFactor).toBe(1.6);
    expect(small.areaFactor).toBe(0.75);
  });
  it('ignores duplicate feature selections', () => {
    expect(ok({ features: ['customFurniture', 'customFurniture'] }).min).toBe(ok({ features: ['customFurniture'] }).min);
  });
  it('does not double count Complete Home with individual rooms', () => {
    const pkg = ok({ spaces: ['completeHome'] });
    const pkgPlusDupes = ok({ spaces: ['completeHome', 'kitchen', 'living', 'wardrobes'] });
    expect(pkgPlusDupes.min).toBe(pkg.min);
    expect(pkgPlusDupes.max).toBe(pkg.max);
  });
  it('lands near the ranges published on metaspaces.in', () => {
    // 2BHK Essential full home: site says ₹3.1L – ₹6.65L
    const twoBhk = ok({ spaces: ['completeHome'] });
    expect([twoBhk.min, twoBhk.max]).toEqual([3_10_000, 6_65_000]);
    // 3BHK Premium full home: site says ₹7L – ₹12L (low end follows the ₹4.16L Essential start)
    const threeBhk = ok({ configuration: '3bhk', finish: 'premium', spaces: ['completeHome'] });
    expect(threeBhk.min).toBeGreaterThanOrEqual(5_50_000);
    expect(threeBhk.max).toBeLessThanOrEqual(19_00_000);
  });
  it('keeps every size and finish in order (bigger home or finish never cheaper)', () => {
    const sizes = ['1bhk', '2bhk', '3bhk', '4bhk', '4bhk-plus'] as const;
    const fin = ['essential', 'premium', 'luxury'] as const;
    for (const f of fin) for (let i = 1; i < sizes.length; i++) {
      const a = ok({ configuration: sizes[i - 1], finish: f, spaces: ['completeHome'] });
      const b = ok({ configuration: sizes[i], finish: f, spaces: ['completeHome'] });
      expect(b.min).toBeGreaterThan(a.min);
      expect(b.max).toBeGreaterThan(a.max);
    }
    for (const c of sizes) for (let i = 1; i < fin.length; i++) {
      const lo = ok({ configuration: c, finish: fin[i - 1], spaces: ['completeHome'] });
      const hi = ok({ configuration: c, finish: fin[i], spaces: ['completeHome'] });
      expect(hi.min).toBeGreaterThan(lo.max);
    }
  });
  it('puts 3BHK Complete Home on the client price ranges', () => {
    const r = (finish: 'essential' | 'premium' | 'luxury') => ok({ configuration: '3bhk', finish, spaces: ['completeHome'] });
    expect(r('essential').min).toBe(4_16_000);
    expect([r('premium').min, r('premium').max]).toEqual([9_00_000, 18_90_000]);
    expect([r('luxury').min, r('luxury').max]).toEqual([19_00_000, 32_00_000]);
  });
  it('builds a distribution that sums to 1 and skips zero lines', () => {
    const r = ok({ spaces: ['kitchen', 'living'], features: ['turnkeyExecution'] });
    const total = r.distribution.reduce((s, d) => s + d.share, 0);
    expect(total).toBeCloseTo(1, 6);
    expect(r.distribution.find((d) => d.id === 'finish')).toBeUndefined();
  });
});

describe('formatting', () => {
  it('formats lakhs and crores', () => {
    expect(formatLakh(450000)).toBe('₹4.5 L');
    expect(formatLakh(1_25_00_000)).toBe('₹1.25 Cr');
    expect(formatLakh(95000)).toBe('₹95,000');
  });
});

describe('package splits (three finish tiers side by side)', () => {
  it('prices every tier, cheapest first, and keeps the totals identical to calculateEstimate', async () => {
    const { packageSplits } = await import('./estimator');
    const input: EstimatorInput = { ...base, spaces: ['kitchen', 'wardrobes', 'living'], finish: 'premium' };
    const splits = packageSplits(input)!;
    expect(splits.map((s) => s.finish)).toEqual(['essential', 'premium', 'luxury']);
    expect(splits[0].result.max).toBeLessThan(splits[1].result.max);
    expect(splits[1].result.max).toBeLessThan(splits[2].result.max);
    const direct = ok({ ...input, finish: 'luxury' });
    expect(splits[2].result.min).toBe(direct.min);
    expect(splits[2].result.max).toBe(direct.max);
    expect(splits[1].parts.map((p) => p.id)).toEqual(['kitchen', 'wardrobes', 'other']);
  });
  it('parts add up to the total within rounding', async () => {
    const { packageSplits } = await import('./estimator');
    for (const spaces of [['kitchen'], ['completeHome'], ['living', 'tvUnit'], ['completeHome', 'studyArea']] as const) {
      for (const s of packageSplits({ ...base, configuration: '3bhk', spaces: [...spaces], features: ['premiumLighting'] })!) {
        const sumMin = s.parts.reduce((a, p) => a + p.min, 0);
        const sumMax = s.parts.reduce((a, p) => a + p.max, 0);
        expect(Math.abs(sumMin - s.result.min)).toBeLessThanOrEqual(3 * 5000);
        expect(Math.abs(sumMax - s.result.max)).toBeLessThanOrEqual(3 * 5000);
        for (const p of s.parts) expect(p.min).toBeLessThanOrEqual(p.max);
      }
    }
  });
  it('carves kitchen and wardrobes out of the Complete Home package', async () => {
    const { packageSplits } = await import('./estimator');
    const s = packageSplits({ ...base, spaces: ['completeHome'] })![0];
    expect(s.parts.map((p) => p.id)).toEqual(['kitchen', 'wardrobes', 'other']);
    const only = packageSplits({ ...base, spaces: ['living'] })![0];
    expect(only.parts.map((p) => p.label)).toEqual(['Interiors']);
  });
  it('returns null while the selection is incomplete', async () => {
    const { packageSplits } = await import('./estimator');
    expect(packageSplits({ spaces: [], features: [] })).toBeNull();
  });
});

describe('spaces toggle with Complete Home Interiors', () => {
  it('lets a visitor untick a package room and keeps the rest', async () => {
    const { toggleSpaceSelection, completeHomeSpaces } = await import('./estimator');
    let s = toggleSpaceSelection(['studyArea'], 'completeHome', '3bhk');
    expect(s.sort()).toEqual(['completeHome', 'studyArea']);
    s = toggleSpaceSelection(s, 'poojaUnit', '3bhk');
    expect(s).not.toContain('completeHome');
    expect(s).not.toContain('poojaUnit');
    expect(s).toContain('studyArea');
    expect(s.sort()).toEqual([...completeHomeSpaces('3bhk').filter((x) => x !== 'poojaUnit'), 'studyArea'].sort());
    // ticking it again restores the package
    s = toggleSpaceSelection(s, 'poojaUnit', '3bhk');
    expect(s.sort()).toEqual(['completeHome', 'studyArea']);
    // unticking the package clears its rooms but keeps extras
    expect(toggleSpaceSelection(s, 'completeHome', '3bhk')).toEqual(['studyArea']);
  });
  it('prices individually (no package saving) once a room is removed', async () => {
    const { toggleSpaceSelection } = await import('./estimator');
    const pkg = ok({ configuration: '3bhk', spaces: ['completeHome'] });
    const partial = ok({ configuration: '3bhk', spaces: toggleSpaceSelection(['completeHome'], 'poojaUnit', '3bhk') });
    expect(partial.lines.some((l) => l.id === 'completeHome')).toBe(false);
    expect(partial.max).toBeLessThan(pkg.max * 1.06);
  });
});
