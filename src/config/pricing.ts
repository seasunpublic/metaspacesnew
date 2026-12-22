/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  INTERIOR PRICE ESTIMATOR — PRICING CONFIGURATION
 * ─────────────────────────────────────────────────────────────────────────────
 *  SAMPLE RATES. These are NOT official Metaspaces prices. They are calibrated so
 *  the results line up with the indicative ranges already published on
 *  metaspaces.in (kitchens from ₹1.5L / ₹2.5L / ₹4L; 2BHK essential ₹4–6L;
 *  3BHK premium ₹7–12L). Every estimate is labelled "indicative sample estimate"
 *  while `isSample` is true.
 *
 *  To publish real rates: edit the numbers below and set `isSample: false`.
 *  No UI code needs to change. All amounts are in rupees, at the Essential
 *  finish level, for an Apartment. [min, max] ranges.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type Range = readonly [min: number, max: number];

export type PropertyTypeId = 'apartment' | 'independent' | 'villa';
export type ConfigurationId = '1bhk' | '2bhk' | '3bhk' | '4bhk' | '4bhk-plus';
export type FinishId = 'essential' | 'premium' | 'luxury';
export type SpaceId =
  | 'kitchen' | 'living' | 'masterBedroom' | 'kidsBedroom' | 'additionalBedroom' | 'wardrobes'
  | 'tvUnit' | 'falseCeiling' | 'poojaUnit' | 'studyArea' | 'dining' | 'completeHome';
export type FeatureId = 'customFurniture' | 'premiumLighting' | 'additionalStorage' | 'wallPanelling' | 'decorativeElements' | 'turnkeyExecution';

export interface SpaceRule {
  label: string;
  description: string;
  /** Cost per unit at Essential finish. Ignored for completeHome. */
  range: Range;
  /** How many units this config needs: fixed 1, one per bedroom, or bedrooms beyond the first two. */
  quantity: 'one' | 'perBedroom' | 'extraBedrooms';
  /** Scales with carpet area when the user provides it. */
  scalesWithArea?: boolean;
  /** Scales with the configuration's kitchen factor. */
  scalesWithKitchen?: boolean;
  /** Smallest configuration (bedroom count) where this space applies. */
  minBedrooms?: number;
}

export interface FeatureRule {
  label: string;
  description: string;
  /** fixed: rupee range (scaled by finish). percent: share of the rooms subtotal. */
  kind: 'fixed' | 'percent';
  range: Range;
}

export const PRICING = {
  version: '2026-11-sample',
  isSample: true,
  currency: 'INR',
  /** Rounds displayed results to the nearest value (₹). */
  roundTo: 1000,

  propertyTypes: {
    apartment: { label: 'Apartment', description: 'Flats in gated communities and standalone buildings.', multiplier: 1 },
    independent: { label: 'Independent House', description: 'Individual homes, duplexes and builder floors.', multiplier: 1.08 },
    villa: { label: 'Villa', description: 'Larger villas with more rooms and ceiling height.', multiplier: 1.18 },
  } satisfies Record<PropertyTypeId, { label: string; description: string; multiplier: number }>,

  configurations: {
    '1bhk': { label: '1BHK', bedrooms: 1, typicalArea: 600, base: [25000, 40000], kitchenFactor: 0.85 },
    '2bhk': { label: '2BHK', bedrooms: 2, typicalArea: 1050, base: [30000, 50000], kitchenFactor: 1 },
    '3bhk': { label: '3BHK', bedrooms: 3, typicalArea: 1500, base: [45000, 75000], kitchenFactor: 1.1 },
    '4bhk': { label: '4BHK', bedrooms: 4, typicalArea: 2100, base: [65000, 100000], kitchenFactor: 1.2 },
    '4bhk-plus': { label: '4BHK+', bedrooms: 5, typicalArea: 3000, base: [90000, 140000], kitchenFactor: 1.3 },
  } satisfies Record<ConfigurationId, { label: string; bedrooms: number; typicalArea: number; base: Range; kitchenFactor: number }>,

  /** Base configuration cost covers design, site measurement, project management and coordination. */
  baseLabel: 'Design, site services & project management',

  carpetArea: { min: 250, max: 15000, factorMin: 0.75, factorMax: 1.6 },

  finishes: {
    essential: { label: 'Essential', multiplier: 1, description: 'Laminate finishes, moisture-resistant ply and reliable soft-close hardware. Smart, durable and budget-conscious.' },
    premium: { label: 'Premium', multiplier: 1.45, description: 'Acrylic and membrane shutters, branded hardware, quartz options and layered lighting for a richer look.' },
    luxury: { label: 'Luxury', multiplier: 2.1, description: 'Designer finishes and profiles, veneers and lacquered glass, premium fittings and bespoke detailing.' },
  } satisfies Record<FinishId, { label: string; multiplier: number; description: string }>,

  /**
   * Top tier above Luxury for larger budgets. Not calculated: shown as a starting price
   * (client-confirmed, Dec 2026) and handled as a designer-led consultation.
   */
  elite: {
    label: 'Elite Interiors',
    from: 3500000, // client, 22 Dec 2026 (was ₹22 L)
    description: 'For larger budgets and fully bespoke homes — designer-led, and priced on your design.',
  },

  spaces: {
    kitchen: { label: 'Modular Kitchen', description: 'Base, wall and tall units with countertop', range: [150000, 220000], quantity: 'one', scalesWithKitchen: true },
    living: { label: 'Living Room', description: 'Seating wall, shelving and decor joinery', range: [40000, 80000], quantity: 'one', scalesWithArea: true },
    masterBedroom: { label: 'Master Bedroom', description: 'Bed back panel, side units and dresser', range: [30000, 55000], quantity: 'one' },
    kidsBedroom: { label: "Kids' Bedroom", description: 'Bed, study nook and playful storage', range: [25000, 45000], quantity: 'one', minBedrooms: 2 },
    additionalBedroom: { label: 'Additional Bedroom', description: 'Per extra bedroom beyond the first two', range: [22000, 40000], quantity: 'extraBedrooms', minBedrooms: 3 },
    wardrobes: { label: 'Wardrobes', description: 'One wardrobe per bedroom, sliding or hinged', range: [45000, 70000], quantity: 'perBedroom' },
    tvUnit: { label: 'TV Unit', description: 'Wall or floor unit with storage', range: [25000, 50000], quantity: 'one' },
    falseCeiling: { label: 'False Ceiling', description: 'Gypsum ceiling with cove lighting', range: [25000, 55000], quantity: 'one', scalesWithArea: true },
    poojaUnit: { label: 'Pooja Unit', description: 'Wall-mounted or standalone mandir', range: [20000, 45000], quantity: 'one' },
    studyArea: { label: 'Study Area', description: 'Desk, shelving and cable management', range: [20000, 40000], quantity: 'one' },
    dining: { label: 'Dining Area', description: 'Crockery unit and dining wall', range: [20000, 45000], quantity: 'one' },
    completeHome: { label: 'Complete Home Interiors', description: 'Every core room for your configuration, planned as one home', range: [0, 0], quantity: 'one' },
  } satisfies Record<SpaceId, SpaceRule>,

  /**
   * Spaces included when "Complete Home Interiors" is chosen. Spaces with minBedrooms
   * are only included when the configuration has enough bedrooms. dining and poojaUnit
   * join the package from 3BHK upwards; study is always an optional add-on.
   */
  completeHome: {
    includes: ['kitchen', 'living', 'masterBedroom', 'kidsBedroom', 'additionalBedroom', 'wardrobes', 'tvUnit', 'falseCeiling'] as SpaceId[],
    includesFrom3Bhk: ['dining', 'poojaUnit'] as SpaceId[],
    /** Package saving vs. pricing rooms one by one. */
    packageDiscount: 0.05,
    /**
     * Client price ranges (₹) for Complete Home Interiors, apartment of typical size, per finish.
     * `from` sets the low end, `to` the high end; leave either out to use the calculated price.
     * Independent houses, villas and larger carpet areas scale up from these as usual.
     * Configurations not listed use the calculated prices.
     */
    targets: {
      // 3BHK: client, 22 Dec 2026. Other sizes: derived from 3BHK using the size ratios of the
      // calculated prices, rounded to ₹5,000 (agreed with client to keep sizes in step).
      '1bhk': {
        essential: { from: 240000, to: 515000 },
        premium: { from: 520000, to: 1075000 },
        luxury: { from: 1095000, to: 1825000 },
      },
      '2bhk': {
        essential: { from: 310000, to: 665000 },
        premium: { from: 675000, to: 1395000 },
        luxury: { from: 1430000, to: 2360000 },
      },
      '3bhk': {
        essential: { from: 416000, to: 899000 },
        premium: { from: 900000, to: 1890000 },
        luxury: { from: 1900000, to: 3200000 },
      },
      '4bhk': {
        essential: { from: 495000, to: 1050000 },
        premium: { from: 1070000, to: 2205000 },
        luxury: { from: 2255000, to: 3735000 },
      },
      '4bhk-plus': {
        essential: { from: 575000, to: 1215000 },
        premium: { from: 1245000, to: 2550000 },
        luxury: { from: 2625000, to: 4325000 },
      },
    } as Partial<Record<ConfigurationId, Partial<Record<FinishId, { from?: number; to?: number }>>>>,
  },

  features: {
    customFurniture: { label: 'Custom Furniture', description: 'Made-to-measure sofas, beds and dining', kind: 'fixed', range: [60000, 150000] },
    premiumLighting: { label: 'Premium Lighting', description: 'Profile lights, designer fixtures, scenes', kind: 'percent', range: [0.04, 0.07] },
    additionalStorage: { label: 'Additional Storage', description: 'Lofts, shoe racks, utility storage', kind: 'fixed', range: [30000, 70000] },
    wallPanelling: { label: 'Wall Panelling', description: 'Fluted panels, veneers or mouldings', kind: 'fixed', range: [35000, 90000] },
    decorativeElements: { label: 'Decorative Elements', description: 'Partitions, mirrors, wallpaper, decor', kind: 'fixed', range: [20000, 60000] },
    turnkeyExecution: { label: 'Turnkey Execution', description: 'Painting, electrical and civil coordination', kind: 'percent', range: [0.06, 0.1] },
  } satisfies Record<FeatureId, FeatureRule>,
} as const;

export type PricingConfig = typeof PRICING;
