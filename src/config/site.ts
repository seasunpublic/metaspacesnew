/** Verified business information from https://metaspaces.in (audit 29 Nov 2026). */
export const SITE = {
  name: 'Metaspaces',
  legalName: 'Metaspaces Interiors',
  tagline: 'Innovative Interior for Inspired Lives',
  parent: 'Seasun Group',
  furniturePartner: 'Radian Ergo',
  url: (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') || 'https://metaspaces.in',
  phoneDisplay: '+91 86180 08947',
  phoneShort: '86180 08947',
  phoneE164: '+918618008947',
  whatsappNumber: '918618008947',
  email: 'info@metaspaces.in',
  address: {
    street: 'Adorno Arcade, Adorno Bhavan Road, TC Palya, Krishnarajapuram, Kithiganur',
    short: 'Adorno Arcade, Adorno Bhavan Road, TC Palya, Krishnarajapuram, Bengaluru 560036',
    locality: 'Bengaluru',
    region: 'Karnataka',
    postalCode: '560036',
    country: 'IN',
  },
  mapUrl: 'https://share.google/rLnMjYx36X8hQ5R77',
  hours: { label: 'Monday – Sunday · 10:00 AM – 7:00 PM', short: 'Mon–Sun · 10:00 AM – 7:00 PM', opens: '10:00', closes: '19:00' },
  social: {
    facebook: 'https://www.facebook.com/Metaspacesinterior',
    instagram: 'https://www.instagram.com/metaspaces_interiors/',
  },
  googleReviews: { rating: '4.7', count: 37 },
  happyHomes: '500+',
  timeline: '6 to 10 weeks',
  /** Limited-period offer shown on the old homepage hero. TODO(client): confirm it is still running. */
  offer: { label: 'Limited-period offer', text: 'Full Home Interiors Starting ₹3.99 Lakh*', footnote: '*Starting price for a defined essential scope; your final quote depends on layout, materials and finishes.' },
} as const;

export const DEFAULT_WHATSAPP_MESSAGE = "Hi Metaspaces, I'd like a free interior consultation.";
