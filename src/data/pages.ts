/**
 * Page-level SEO. Titles and descriptions for existing URLs are copied verbatim from
 * metaspaces.in so search snippets and rankings are preserved. New pages are marked NEW.
 */
export interface PageMeta { path: string; title: string; description: string; priority: number; changefreq?: 'weekly' | 'monthly' | 'yearly' }

export const PAGES = {
  home: {
    path: '/',
    title: 'Metaspaces | Best Home Interior Designers in Bangalore',
    description:
      'Metaspaces offers premium home interiors, modular kitchens, wardrobes, and complete interior design services across Bangalore including KR Puram, Whitefield, Hennur, Sarjapur Road, Marathahalli, HSR Layout, JP Nagar, and Electronic City. Book a free consultation today.',
    priority: 1.0,
  },
  about: {
    path: '/about.html',
    title: 'About Metaspaces | Home Interior Designers in Bangalore',
    description: 'Metaspaces is a premium Bangalore home interior design company under Seasun Group — personalized design, transparent pricing, quality materials and end-to-end execution.',
    priority: 0.8,
  },
  services: {
    path: '/services.html',
    title: 'Interior Design Services in Bangalore | Metaspaces',
    description: "Explore Metaspaces' home interior services in Bangalore — modular kitchens, wardrobes, living room, bedroom, full home interiors, false ceiling, lighting and complete execution.",
    priority: 0.8,
  },
  'modular-kitchen': {
    path: '/modular-kitchen.html',
    title: 'Modular Kitchen Designers in Bangalore | Metaspaces',
    description: 'Premium modular kitchen design in Bangalore by Metaspaces — L-shape, U-shape, parallel and island layouts with moisture-resistant ply, premium hardware and smart storage.',
    priority: 0.8,
  },
  wardrobes: {
    path: '/wardrobes.html',
    title: 'Wardrobe Design in Bangalore | Metaspaces',
    description: 'Custom wardrobe design in Bangalore by Metaspaces — sliding, hinged and walk-in wardrobes with smart internal storage, premium finishes and durable materials.',
    priority: 0.8,
  },
  'living-room': {
    path: '/living-room.html',
    title: 'Living Room Interior Design in Bangalore | Metaspaces',
    description: 'Living room interior design in Bangalore by Metaspaces — TV units, false ceilings, accent walls, lighting and furniture that make a warm, premium first impression.',
    priority: 0.8,
  },
  bedroom: {
    path: '/bedroom.html',
    title: 'Bedroom Interior Design in Bangalore | Metaspaces',
    description: "Bedroom interior design in Bangalore by Metaspaces — restful master, kids' and guest bedrooms with cohesive wardrobes, study units, headboards and ambient lighting.",
    priority: 0.8,
  },
  'full-home': {
    path: '/full-home.html',
    title: 'Full Home Interiors in Bangalore | 2BHK & 3BHK | Metaspaces',
    description: 'Complete home interiors in Bangalore by Metaspaces for 2BHK, 3BHK, apartments and villas — modular kitchen, wardrobes, living, bedrooms, ceiling, lighting and execution.',
    priority: 0.8,
  },
  projects: {
    path: '/projects.html',
    title: 'Our Interior Projects in Bangalore | Metaspaces Gallery',
    description: "Browse Metaspaces' home interior projects across Bangalore — modular kitchens, wardrobes, living rooms, bedrooms and full home transformations.",
    priority: 0.8,
  },
  testimonials: {
    path: '/testimonials.html',
    title: 'Customer Testimonials | Metaspaces — Home Interiors Bangalore',
    description: 'Read reviews from Bangalore homeowners about Metaspaces — modular kitchens, wardrobes and full home interiors delivered with transparent pricing and end-to-end execution.',
    priority: 0.8,
  },
  locations: {
    path: '/locations.html',
    title: 'Interior Designers in Bangalore by Location | Metaspaces',
    description: 'Metaspaces provides home interior design across Bangalore — KR Puram, Whitefield, Hennur, Sarjapur Road, Marathahalli, Electronic City, HSR Layout, JP Nagar, Indiranagar, Koramangala and more.',
    priority: 0.8,
  },
  estimator: {
    // NEW
    path: '/interior-price-estimator.html',
    title: 'Interior Price Estimator | Interior Design Cost in Bangalore | Metaspaces',
    description: 'Estimate your home interior design cost in Bangalore in under two minutes. Choose your home, rooms and finish for an indicative 1BHK–4BHK, villa or apartment interior budget.',
    priority: 0.9,
  },
  faq: {
    path: '/faq.html',
    title: 'FAQ — Home Interior Design in Bangalore | Metaspaces',
    description: 'Answers to common questions about home interiors in Bangalore — 2BHK and 3BHK costs, modular kitchens, complete interiors, areas served, timelines and free consultation.',
    priority: 0.8,
  },
  contact: {
    path: '/contact.html',
    title: 'Contact Metaspaces | Home Interior Designers in Bangalore',
    description: 'Contact Metaspaces for premium home interiors in Bangalore. Call +91 86180 08947, email info@metaspaces.in, or visit our studio. Book a free consultation today.',
    priority: 0.8,
  },
  consultation: {
    path: '/consultation.html',
    title: 'Book a Free Interior Consultation in Bangalore | Metaspaces',
    description: 'Book a free home interior consultation with Metaspaces in Bangalore. Get personalized design ideas, space planning and a transparent estimate — no obligation.',
    priority: 0.8,
  },
  privacy: {
    // NEW
    path: '/privacy-policy.html',
    title: 'Privacy Policy | Metaspaces',
    description: 'How Metaspaces collects, uses and protects the information you share through our website, enquiry forms, price estimator and WhatsApp.',
    priority: 0.3,
    changefreq: 'yearly',
  },
  terms: {
    // NEW
    path: '/terms-and-conditions.html',
    title: 'Terms and Conditions | Metaspaces',
    description: 'Terms for using the Metaspaces website, including the indicative nature of published prices and the interior price estimator.',
    priority: 0.3,
    changefreq: 'yearly',
  },
} satisfies Record<string, PageMeta>;

export type PageKey = keyof typeof PAGES;

export const HOME_KEYWORDS =
  'home interiors Bangalore, interior designers in Bangalore, best interior designers in Bangalore, modular kitchen Bangalore, home interior designers near me, 2BHK interior design Bangalore, 3BHK interior design Bangalore, villa interiors Bangalore, apartment interiors Bangalore, full home interiors Bangalore';
