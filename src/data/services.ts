import type { ImageKey } from './images';

export interface ServiceFeature { title: string; text: string }
export interface ServiceVariant { title: string; text: string; image?: ImageKey }
export interface PricePackage { name: string; price: string; priceNote?: string; items: string[]; featured?: boolean }

export interface Service {
  slug: string;
  path: string;
  name: string;
  shortName: string;
  /** Homepage / overview teaser copy (from the live site). */
  summary: string;
  image: ImageKey;
  heroImage: ImageKey;
  h1: string;
  intro: string;
  detailHeading: string;
  detailText: string;
  features: ServiceFeature[];
  variantsHeading: string;
  variants: ServiceVariant[];
  pricing?: { eyebrow: string; heading: string; text: string; packages: PricePackage[] };
  /** Value for the enquiry form "service" field. */
  enquiryService: 'Modular Kitchen' | 'Wardrobes' | 'Living Room' | 'Bedroom' | 'Full Home Interiors';
  relatedProjectCategory: string;
  schemaName: string;
}

/** All copy below is preserved verbatim from the corresponding pages on metaspaces.in. */
export const SERVICES: Service[] = [
  {
    slug: 'modular-kitchen',
    path: '/modular-kitchen.html',
    name: 'Modular Kitchen',
    shortName: 'Kitchens',
    summary: 'L-shaped, U-shaped, parallel and island kitchens with moisture-resistant ply, premium hardware and smart storage.',
    image: 'kitchen-blush-island',
    heroImage: 'kitchen-plum-island',
    h1: 'Modular kitchen design in Bangalore',
    intro: 'Beautiful, hard-working kitchens designed around how you cook — with durable materials built for daily Indian cooking.',
    detailHeading: 'Kitchens that work as good as they look',
    detailText:
      'We plan an efficient work triangle, the right mix of base, wall and tall units, and clever corner solutions so nothing goes to waste. Finishes are chosen to handle heat, steam and daily use.',
    features: [
      { title: 'Moisture & termite-resistant ply', text: "Long-lasting carcass built for Bangalore's climate" },
      { title: 'Premium soft-close hardware', text: 'Quiet, smooth hinges, channels and tandem boxes' },
      { title: 'Tall & corner storage', text: 'Pantry pull-outs, carousels and magic corners' },
      { title: 'Durable countertops & shutters', text: 'Quartz, granite, acrylic, laminate & membrane options' },
    ],
    variantsHeading: 'The right layout for your space',
    variants: [
      { title: 'L-Shaped', text: 'Efficient for compact apartments and open-plan homes.', image: 'kitchen-sage-lshape' },
      { title: 'U-Shaped', text: 'Maximum counter and storage for keen cooks.', image: 'project-05' },
      { title: 'Parallel', text: 'Two facing runs — ideal for narrow kitchens.', image: 'ba-kitchen-after' },
      { title: 'Island', text: 'A statement centerpiece for spacious villas.', image: 'kitchen-blush-island' },
    ],
    pricing: {
      eyebrow: 'Indicative pricing',
      heading: 'Transparent modular kitchen packages',
      text: 'Indicative ranges — your final quote is itemized after a free measurement and design session.',
      packages: [
        { name: 'Essential', price: '₹1.5L', priceNote: 'onwards', items: ['Laminate shutters', 'Moisture-resistant ply', 'Standard soft-close hardware', 'Base + wall units'] },
        { name: 'Premium', price: '₹2.5L', priceNote: 'onwards', featured: true, items: ['Acrylic / membrane shutters', 'Tall & corner storage units', 'Branded soft-close hardware', 'Quartz countertop option'] },
        { name: 'Luxe', price: '₹4L', priceNote: 'onwards', items: ['Island / U-shape layouts', 'Premium appliances integration', 'Designer finishes & profiles', 'Full accessory suite'] },
      ],
    },
    enquiryService: 'Modular Kitchen',
    relatedProjectCategory: 'kitchen',
    schemaName: 'Modular Kitchen Interior Design',
  },
  {
    slug: 'wardrobes',
    path: '/wardrobes.html',
    name: 'Wardrobes & Storage',
    shortName: 'Wardrobes',
    summary: 'Sliding and hinged wardrobes, walk-ins and loft storage tailored to your room and routine.',
    image: 'wardrobe-sliding-chevron',
    heroImage: 'wardrobe-glass-display',
    h1: 'Custom wardrobes & storage in Bangalore',
    intro: 'From sleek sliding wardrobes to full walk-ins, we design storage that fits your room, your wardrobe and your routine.',
    detailHeading: 'Wardrobes designed around what you own',
    detailText:
      'We plan the right mix of hanging, shelves, drawers and accessories so everything has a place. Finishes range from warm laminates to premium acrylic and lacquered glass.',
    features: [
      { title: 'Sliding & hinged options', text: 'Space-saving sliders or classic hinged doors' },
      { title: 'Smart internals', text: 'Pull-out trays, tie & belt racks, drawer organizers' },
      { title: 'Loft & corner storage', text: 'Use every inch, including awkward corners' },
      { title: 'Premium finishes', text: 'Laminate, acrylic, lacquered glass & mirror fronts' },
    ],
    variantsHeading: 'Pick the style that suits your room',
    variants: [
      { title: 'Sliding Wardrobes', text: 'Space-saving doors, ideal for compact bedrooms.', image: 'wardrobe-sliding-chevron' },
      { title: 'Hinged Wardrobes', text: 'Full access and a classic look with more front options.', image: 'bedroom-quilted' },
      { title: 'Walk-in Wardrobes', text: 'Boutique-style dressing areas for larger homes.', image: 'wardrobe-glass-display' },
    ],
    enquiryService: 'Wardrobes',
    relatedProjectCategory: 'bedroom',
    schemaName: 'Wardrobe Design',
  },
  {
    slug: 'living-room',
    path: '/living-room.html',
    name: 'Living Room Interiors',
    shortName: 'Living rooms',
    summary: 'TV units, false ceilings, accent walls, lighting and furniture that make a warm first impression.',
    image: 'living-tv-wall',
    heroImage: 'living-feature-wall',
    h1: 'Living room interiors in Bangalore',
    intro: 'The room that makes the first impression — designed to feel warm, premium and effortlessly livable.',
    detailHeading: 'A living room designed to host and unwind',
    detailText:
      'We bring together the TV unit, ceiling, lighting, seating and accent details into one cohesive look — balanced for both everyday relaxing and welcoming guests.',
    features: [
      { title: 'Statement TV & media units', text: 'Smart storage with clean cable management' },
      { title: 'False ceiling & cove lighting', text: 'Layered light that sets the mood' },
      { title: 'Accent walls & panelling', text: 'Textures, veneers and wallpapers with character' },
      { title: 'Curated furniture', text: 'Sofas, center tables and decor that tie it together' },
    ],
    variantsHeading: 'What we design in your living room',
    variants: [
      { title: 'TV Units', text: 'Wall-mounted and floor units with display & storage.', image: 'project-09' },
      { title: 'False Ceiling', text: 'Designer ceilings with integrated lighting.', image: 'ceiling-chandelier-living' },
      { title: 'Accent Walls', text: 'Veneer, fluted panels, textures and wallpaper.', image: 'project-02' },
      { title: 'Furniture', text: 'Seating and decor curated to your palette.', image: 'project-06' },
    ],
    enquiryService: 'Living Room',
    relatedProjectCategory: 'living',
    schemaName: 'Living Room Interior Design',
  },
  {
    slug: 'bedroom',
    path: '/bedroom.html',
    name: 'Bedroom Interiors',
    shortName: 'Bedrooms',
    summary: "Restful master and kids' bedrooms with cohesive wardrobes, study units and ambient lighting.",
    image: 'bedroom-quilted',
    heroImage: 'bedroom-chandelier',
    h1: 'Bedroom interiors in Bangalore',
    intro: 'Calm, clutter-free bedrooms with cohesive wardrobes, smart storage and soft, restful lighting.',
    detailHeading: 'Bedrooms designed for calm and storage',
    detailText:
      "We coordinate the wardrobe, bed, side units, study and lighting into a single relaxing scheme — for master bedrooms, kids' rooms and guest rooms alike.",
    features: [
      { title: 'Coordinated wardrobes', text: "Storage that matches the room's palette" },
      { title: 'Headboards & bed units', text: 'Upholstered or panelled statement walls' },
      { title: 'Study & dresser units', text: 'Functional work and vanity zones' },
      { title: 'Ambient lighting', text: 'Soft, layered light for a restful feel' },
    ],
    variantsHeading: 'Designed for every member of the family',
    variants: [
      { title: 'Master Bedroom', text: 'Premium, calming retreats with ample storage.', image: 'hero-bedroom-walnut' },
      { title: "Kids' Bedroom", text: 'Playful, practical rooms that grow with them.', image: 'project-08' },
      { title: 'Guest Bedroom', text: 'Comfortable, versatile rooms for visitors.', image: 'project-03' },
    ],
    enquiryService: 'Bedroom',
    relatedProjectCategory: 'bedroom',
    schemaName: 'Bedroom Interior Design',
  },
  {
    slug: 'full-home',
    path: '/full-home.html',
    name: 'Full Home Interiors',
    shortName: 'Full home',
    summary: 'End-to-end interiors for 2BHK, 3BHK, apartments and villas — designed, costed and executed by us.',
    image: 'home-living-dining',
    heroImage: 'ceiling-chandelier-living',
    h1: 'Full home interiors in Bangalore',
    intro: 'One team, one plan, one accountable timeline — complete interiors for 2BHK, 3BHK, apartments and villas.',
    detailHeading: 'Your whole home, designed and delivered together',
    detailText:
      'From space planning to the final styling, we cover the kitchen, wardrobes, living room, bedrooms, pooja unit, TV unit, false ceiling, lighting and furniture — so the whole home feels considered and cohesive.',
    features: [
      { title: 'Single design language', text: 'A consistent palette and detailing throughout' },
      { title: 'One transparent quote', text: 'Every item costed upfront, no surprises' },
      { title: 'Coordinated execution', text: 'One team manages every trade and timeline' },
      { title: 'On-time handover', text: 'Clear schedule with stage-wise updates' },
    ],
    variantsHeading: 'Complete interiors for every home',
    variants: [
      { title: '2BHK interior design', text: 'Modular kitchen, two wardrobes, TV unit, ceiling and core lighting, planned as one home.', image: 'project-04' },
      { title: '3BHK interior design', text: 'Premium kitchen, three wardrobes, living, dining and ceiling with layered lighting and decor.', image: 'home-living-dining' },
      { title: 'Villa interior design', text: 'Bespoke design language, island kitchens, walk-ins and designer ceilings and lighting.', image: 'hero-kitchen' },
    ],
    pricing: {
      eyebrow: 'Indicative packages',
      heading: '2BHK & 3BHK interior pricing in Bangalore',
      text: 'Indicative ranges to help you plan. Final pricing is itemized after a free consultation and site measurement.',
      packages: [
        { name: '2BHK Essential', price: '₹3.1L', priceNote: '– ₹6.65L', items: ['Modular kitchen', '2 wardrobes', 'TV unit & basic ceiling', 'Core lighting'] },
        { name: '3BHK Premium', price: '₹9L', priceNote: '– ₹18.9L', featured: true, items: ['Premium modular kitchen', '3 wardrobes', 'Living + dining + ceiling', 'Layered lighting & decor'] },
        { name: 'Villa / Luxe', price: 'Custom', items: ['Bespoke design language', 'Island kitchen & walk-ins', 'Designer ceilings & lighting', 'Curated loose furniture'] },
      ],
    },
    enquiryService: 'Full Home Interiors',
    relatedProjectCategory: 'full-home',
    schemaName: 'Full Home Interior Design',
  },
];

/** Homepage "Ceiling, Lighting & Decor" tile — links to the services overview (no dedicated page on the live site). */
export const DECOR_SERVICE = {
  name: 'Ceiling, Lighting & Decor',
  summary: 'False ceilings, layered lighting, pooja units, partitions and finishing touches that tie a home together.',
  image: 'ceiling-chandelier-living' as ImageKey,
  path: '/services.html#finishing',
};

/** "Everything a finished home needs" — from services.html. */
export const FINISHING_SERVICES = [
  { title: 'False Ceiling', text: 'Designer POP and gypsum ceilings with cove lighting.' },
  { title: 'Lighting Design', text: 'Layered ambient, task and accent lighting plans.' },
  { title: 'Pooja Units', text: 'Elegant, functional pooja spaces tailored to your home.' },
  { title: 'TV & Media Units', text: 'Statement TV units with smart cable and storage management.' },
  { title: 'Wall Treatments', text: 'Accent walls, panelling, textures and wallpapers.' },
  { title: 'Partitions', text: 'Space-defining partitions and crockery units.' },
  { title: 'Loose Furniture', text: 'Sofas, dining and beds curated to match your interiors.' },
  { title: 'Execution & PM', text: 'Dedicated project management and quality checks.' },
];

export const UNITS_DECOR = { title: 'Units & Decor', text: 'Pooja units, TV units, crockery units, partitions and finishing.', image: 'units-arch-breakfast' as ImageKey };

export const getService = (slug: string) => SERVICES.find((s) => s.slug === slug);
