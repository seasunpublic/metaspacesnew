/**
 * Interior price estimator engine. Pure functions — no React, no DOM — so the maths
 * is unit-tested independently of the UI (see estimator.test.ts).
 *
 *   Estimated cost = Base configuration cost
 *                  + Selected room costs
 *                  + Finish level adjustment
 *                  + Additional feature costs
 */
import {
  PRICING,
  type ConfigurationId,
  type FeatureId,
  type FinishId,
  type PricingConfig,
  type PropertyTypeId,
  type Range,
  type SpaceId,
} from '../config/pricing';

export interface EstimatorInput {
  propertyType?: PropertyTypeId;
  configuration?: ConfigurationId;
  /** Optional carpet area in sq ft. null/undefined = not provided. */
  carpetArea?: number | null;
  finish?: FinishId;
  spaces: SpaceId[];
  features: FeatureId[];
}

export type EstimatorField = 'propertyType' | 'configuration' | 'carpetArea' | 'finish' | 'spaces';
export type EstimatorErrors = Partial<Record<EstimatorField, string>>;

export interface LineItem {
  id: string;
  label: string;
  group: 'base' | 'space' | 'finish' | 'feature';
  quantity?: number;
  min: number;
  max: number;
  /** Rooms bundled into the Complete Home package. */
  includes?: { id: SpaceId; label: string; quantity: number }[];
  note?: string;
}

export interface EstimateResult {
  lines: LineItem[];
  /** Rounded totals for display. */
  min: number;
  max: number;
  /** Share of the midpoint total per non-zero line (0–1), for the budget chart. */
  distribution: { id: string; label: string; share: number; group: LineItem['group'] }[];
  areaFactor: number;
  isSample: boolean;
}

export type EstimateOutcome = { ok: true; result: EstimateResult } | { ok: false; errors: EstimatorErrors };

const unique = <T,>(xs: readonly T[]) => Array.from(new Set(xs));
const scale = ([a, b]: Range, f: number): [number, number] => [a * f, b * f];
const add = (x: [number, number], y: [number, number]): [number, number] => [x[0] + y[0], x[1] + y[1]];

export function bedroomsFor(configuration: ConfigurationId, pricing: PricingConfig = PRICING) {
  return pricing.configurations[configuration].bedrooms;
}

/** Whether a space can be chosen for this configuration (e.g. no kids' room in a 1BHK). */
export function isSpaceAvailable(space: SpaceId, configuration: ConfigurationId | undefined, pricing: PricingConfig = PRICING) {
  const rule = pricing.spaces[space];
  if (!configuration || !('minBedrooms' in rule) || rule.minBedrooms === undefined) return true;
  return bedroomsFor(configuration, pricing) >= rule.minBedrooms;
}

export function spaceQuantity(space: SpaceId, configuration: ConfigurationId, pricing: PricingConfig = PRICING) {
  const bedrooms = bedroomsFor(configuration, pricing);
  const q = pricing.spaces[space].quantity;
  if (q === 'perBedroom') return bedrooms;
  if (q === 'extraBedrooms') return Math.max(0, bedrooms - 2);
  return 1;
}

/** Spaces bundled into "Complete Home Interiors" for a configuration. */
export function completeHomeSpaces(configuration: ConfigurationId, pricing: PricingConfig = PRICING): SpaceId[] {
  const { includes, includesFrom3Bhk } = pricing.completeHome;
  const list = bedroomsFor(configuration, pricing) >= 3 ? [...includes, ...includesFrom3Bhk] : [...includes];
  return list.filter((s) => isSpaceAvailable(s, configuration, pricing) && spaceQuantity(s, configuration, pricing) > 0);
}

/**
 * Resolves the user's selection into the set that will be priced:
 * removes duplicates, drops spaces that do not fit the configuration, and
 * removes rooms already covered by Complete Home Interiors (no double counting).
 */
export function normalizeSpaces(spaces: readonly SpaceId[], configuration: ConfigurationId | undefined, pricing: PricingConfig = PRICING): SpaceId[] {
  let list = unique(spaces).filter((s) => s in pricing.spaces && isSpaceAvailable(s, configuration, pricing));
  if (configuration) list = list.filter((s) => s === 'completeHome' || spaceQuantity(s, configuration, pricing) > 0);
  if (list.includes('completeHome') && configuration) {
    const bundled = new Set(completeHomeSpaces(configuration, pricing));
    list = list.filter((s) => !bundled.has(s));
  }
  return list;
}

/** Carpet-area adjustment, clamped so unusual inputs cannot produce absurd numbers. */
export function areaFactorFor(carpetArea: number | null | undefined, configuration: ConfigurationId, pricing: PricingConfig = PRICING) {
  if (carpetArea == null) return 1;
  const { factorMin, factorMax } = pricing.carpetArea;
  const f = carpetArea / pricing.configurations[configuration].typicalArea;
  return Math.min(factorMax, Math.max(factorMin, f));
}

export function validateCarpetArea(value: number | null | undefined, pricing: PricingConfig = PRICING): string | undefined {
  if (value == null) return undefined;
  if (!Number.isFinite(value) || !Number.isInteger(value)) return 'Enter the carpet area as a whole number of square feet';
  if (value < pricing.carpetArea.min || value > pricing.carpetArea.max) {
    return `Enter a carpet area between ${pricing.carpetArea.min.toLocaleString('en-IN')} and ${pricing.carpetArea.max.toLocaleString('en-IN')} sq ft, or leave it blank`;
  }
  return undefined;
}

export function validateInput(input: EstimatorInput, pricing: PricingConfig = PRICING): EstimatorErrors {
  const errors: EstimatorErrors = {};
  if (!input.propertyType || !(input.propertyType in pricing.propertyTypes)) errors.propertyType = 'Choose your property type';
  if (!input.configuration || !(input.configuration in pricing.configurations)) errors.configuration = 'Choose your home configuration';
  const areaError = validateCarpetArea(input.carpetArea, pricing);
  if (areaError) errors.carpetArea = areaError;
  if (!input.finish || !(input.finish in pricing.finishes)) errors.finish = 'Choose a finish level';
  if (normalizeSpaces(input.spaces, input.configuration, pricing).length === 0) errors.spaces = 'Select at least one space to estimate';
  return errors;
}

function spaceCost(space: SpaceId, configuration: ConfigurationId, areaFactor: number, pm: number, pricing: PricingConfig): [number, number] {
  const rule = pricing.spaces[space];
  const qty = spaceQuantity(space, configuration, pricing);
  let f = qty * pm;
  if ('scalesWithKitchen' in rule && rule.scalesWithKitchen) f *= pricing.configurations[configuration].kitchenFactor;
  if ('scalesWithArea' in rule && rule.scalesWithArea) f *= areaFactor;
  return scale(rule.range, f);
}

// The small tolerance keeps exact targets (e.g. ₹4,16,000) from rounding down a whole step.
const roundDown = (n: number, step: number) => Math.floor(n / step + 1e-9) * step;
const roundUp = (n: number, step: number) => Math.ceil(n / step - 1e-9) * step;

/**
 * Factors applied to the low and high ends of the Complete Home package so that an apartment
 * of typical size lands exactly on `completeHome.targets[configuration][finish]`. 1 when unset.
 */
export function completeHomeFactors(configuration: ConfigurationId, finish: FinishId, pricing: PricingConfig = PRICING): [number, number] {
  const t = pricing.completeHome.targets[configuration]?.[finish];
  if (!t) return [1, 1];
  const fm = pricing.finishes[finish].multiplier;
  const base = pricing.configurations[configuration].base;
  let pkg: [number, number] = [0, 0];
  for (const s of completeHomeSpaces(configuration, pricing)) pkg = add(pkg, spaceCost(s, configuration, 1, 1, pricing));
  pkg = scale(pkg, 1 - pricing.completeHome.packageDiscount);
  const f = (target: number | undefined, i: 0 | 1) => (target && pkg[i] > 0 ? Math.max(0, (target / fm - base[i]) / pkg[i]) : 1);
  return [f(t.from, 0), f(t.to, 1)];
}

export function calculateEstimate(input: EstimatorInput, pricing: PricingConfig = PRICING): EstimateOutcome {
  const errors = validateInput(input, pricing);
  if (Object.keys(errors).length) return { ok: false, errors };

  const configuration = input.configuration!;
  const finish = pricing.finishes[input.finish!];
  const pm = pricing.propertyTypes[input.propertyType!].multiplier;
  const areaFactor = areaFactorFor(input.carpetArea, configuration, pricing);
  const lines: LineItem[] = [];

  // 1. Base configuration cost
  const base = scale(pricing.configurations[configuration].base, pm * areaFactor);
  lines.push({ id: 'base', label: `${pricing.baseLabel} · ${pricing.configurations[configuration].label}`, group: 'base', min: base[0], max: base[1] });
  let rooms: [number, number] = [...base];

  // 2. Selected room costs
  const spaces = normalizeSpaces(input.spaces, configuration, pricing);
  if (spaces.includes('completeHome')) {
    const bundled = completeHomeSpaces(configuration, pricing);
    let pkg: [number, number] = [0, 0];
    for (const s of bundled) pkg = add(pkg, spaceCost(s, configuration, areaFactor, pm, pricing));
    pkg = scale(pkg, 1 - pricing.completeHome.packageDiscount);
    const [fMin, fMax] = completeHomeFactors(configuration, input.finish!, pricing);
    pkg = [pkg[0] * fMin, pkg[1] * fMax];
    lines.push({
      id: 'completeHome',
      label: pricing.spaces.completeHome.label,
      group: 'space',
      min: pkg[0],
      max: pkg[1],
      includes: bundled.map((s) => ({ id: s, label: pricing.spaces[s].label, quantity: spaceQuantity(s, configuration, pricing) })),
      note: `Includes a ${Math.round(pricing.completeHome.packageDiscount * 100)}% package saving`,
    });
    rooms = add(rooms, pkg);
  }
  for (const s of spaces) {
    if (s === 'completeHome') continue;
    const cost = spaceCost(s, configuration, areaFactor, pm, pricing);
    const qty = spaceQuantity(s, configuration, pricing);
    lines.push({ id: s, label: pricing.spaces[s].label, group: 'space', quantity: qty > 1 ? qty : undefined, min: cost[0], max: cost[1] });
    rooms = add(rooms, cost);
  }

  // 3. Finish level adjustment (relative to Essential)
  const finishAdj = scale(rooms, finish.multiplier - 1);
  lines.push({
    id: 'finish',
    label: finish.multiplier === 1 ? `${finish.label} finish` : `${finish.label} finish adjustment`,
    group: 'finish',
    min: finishAdj[0],
    max: finishAdj[1],
    note: finish.multiplier === 1 ? 'Included in room costs' : `+${Math.round((finish.multiplier - 1) * 100)}% on rooms and base`,
  });
  const finished = add(rooms, finishAdj);

  // 4. Additional features
  for (const id of unique(input.features).filter((f) => f in pricing.features)) {
    const rule = pricing.features[id];
    const cost: [number, number] =
      rule.kind === 'percent' ? [finished[0] * rule.range[0], finished[1] * rule.range[1]] : scale(rule.range, finish.multiplier * pm);
    lines.push({ id, label: rule.label, group: 'feature', min: cost[0], max: cost[1], note: rule.kind === 'percent' ? `${Math.round(rule.range[0] * 100)}–${Math.round(rule.range[1] * 100)}% of project value` : undefined });
  }

  const totalMin = lines.reduce((s, l) => s + l.min, 0);
  const totalMax = lines.reduce((s, l) => s + l.max, 0);
  const min = roundDown(totalMin, pricing.roundTo);
  const max = Math.max(min, roundUp(totalMax, pricing.roundTo));

  const mid = (l: LineItem) => (l.min + l.max) / 2;
  const midTotal = lines.reduce((s, l) => s + mid(l), 0) || 1;
  const distribution = lines.filter((l) => mid(l) > 0).map((l) => ({ id: l.id, label: l.label, share: mid(l) / midTotal, group: l.group }));

  return { ok: true, result: { lines, min, max, distribution, areaFactor, isSample: pricing.isSample } };
}

/** The three finish tiers shown side by side on the results screen, in display order. */
export const PACKAGE_TIERS: FinishId[] = ['essential', 'premium', 'luxury'];

export interface PackageSplit {
  finish: FinishId;
  result: EstimateResult;
  /** Kitchen, wardrobes and everything else, rounded the same way as the totals. */
  parts: { id: 'kitchen' | 'wardrobes' | 'other'; label: string; min: number; max: number }[];
}

/**
 * Prices the same selection at every finish level and splits each total into
 * Kitchen / Wardrobes / Other interiors — the three-column view on the results screen.
 * Kitchen and wardrobes are carved out of the Complete Home package when it is chosen.
 */
export function packageSplits(input: EstimatorInput, pricing: PricingConfig = PRICING): PackageSplit[] | null {
  const out: PackageSplit[] = [];
  for (const finish of PACKAGE_TIERS) {
    const r = calculateEstimate({ ...input, finish }, pricing);
    if (!r.ok) return null;
    const configuration = input.configuration!;
    const pm = pricing.propertyTypes[input.propertyType!].multiplier;
    const areaFactor = areaFactorFor(input.carpetArea, configuration, pricing);
    const fm = pricing.finishes[finish].multiplier;
    const spaces = normalizeSpaces(input.spaces, configuration, pricing);
    const bundled = spaces.includes('completeHome') ? new Set(completeHomeSpaces(configuration, pricing)) : new Set<SpaceId>();
    const discount = 1 - pricing.completeHome.packageDiscount;

    const part = (id: 'kitchen' | 'wardrobes'): [number, number] | null => {
      if (bundled.has(id)) {
        const c = scale(spaceCost(id, configuration, areaFactor, pm, pricing), discount * fm);
        const [fMin, fMax] = completeHomeFactors(configuration, finish, pricing);
        return [c[0] * fMin, c[1] * fMax];
      }
      if (spaces.includes(id)) return scale(spaceCost(id, configuration, areaFactor, pm, pricing), fm);
      return null;
    };
    const totalMin = r.result.lines.reduce((s, l) => s + l.min, 0);
    const totalMax = r.result.lines.reduce((s, l) => s + l.max, 0);
    const parts: PackageSplit['parts'] = [];
    let used: [number, number] = [0, 0];
    for (const [id, label] of [['kitchen', 'Kitchen'], ['wardrobes', 'Wardrobes']] as const) {
      const c = part(id);
      if (!c) continue;
      used = add(used, c);
      parts.push({ id, label, min: roundDown(c[0], pricing.roundTo), max: roundUp(c[1], pricing.roundTo) });
    }
    const other: [number, number] = [totalMin - used[0], totalMax - used[1]];
    if (other[1] > 0) parts.push({ id: 'other', label: parts.length ? 'Other interiors' : 'Interiors', min: roundDown(other[0], pricing.roundTo), max: roundUp(other[1], pricing.roundTo) });
    out.push({ finish, result: r.result, parts });
  }
  return out;
}

/**
 * Spaces-step toggle. "Complete Home Interiors" selects every core room as one package;
 * unticking any of those rooms drops the package (and its saving) but keeps the other
 * rooms selected individually. Selecting all core rooms again restores the package.
 */
export function toggleSpaceSelection(spaces: readonly SpaceId[], id: SpaceId, configuration: ConfigurationId | undefined, pricing: PricingConfig = PRICING): SpaceId[] {
  const core = configuration ? completeHomeSpaces(configuration, pricing) : [];
  const hasPackage = spaces.includes('completeHome');
  let next: SpaceId[];
  if (id === 'completeHome') {
    next = hasPackage ? spaces.filter((s) => s !== 'completeHome' && !core.includes(s)) : [...spaces.filter((s) => !core.includes(s)), 'completeHome'];
  } else if (hasPackage && core.includes(id)) {
    next = [...spaces.filter((s) => s !== 'completeHome'), ...core.filter((s) => s !== id)];
  } else {
    next = spaces.includes(id) ? spaces.filter((s) => s !== id) : [...spaces, id];
  }
  next = unique(next);
  if (core.length && !next.includes('completeHome') && core.every((s) => next.includes(s))) {
    next = [...next.filter((s) => !core.includes(s)), 'completeHome'];
  }
  return next;
}
