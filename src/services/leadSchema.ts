import { z } from 'zod';

/**
 * Single source of truth for enquiry validation on the client (React Hook Form)
 * and in the local dev API. public/api/lead.php mirrors these rules server-side.
 */

export const INDIAN_MOBILE = /^(?:\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}$/;

export const CONTACT_TIMES = ['Morning (10 AM – 1 PM)', 'Afternoon (1 PM – 4 PM)', 'Evening (4 PM – 7 PM)', 'Any time'] as const;
export const PROPERTY_OPTIONS = ['Apartment', 'Independent House', 'Villa'] as const;
export const CONFIG_OPTIONS = ['1BHK', '2BHK', '3BHK', '4BHK', '4BHK+'] as const;
export const SERVICE_OPTIONS = ['Full Home Interiors', 'Modular Kitchen', 'Wardrobes', 'Living Room', 'Bedroom', 'Other'] as const;
export const POSSESSION_OPTIONS = ['Already in possession', '0–3 months', '3–6 months', 'More than 6 months'] as const;

const trimmed = (max: number) => z.string().trim().max(max);

export const leadFieldsSchema = z.object({
  name: trimmed(80).min(2, 'Enter your full name'),
  phone: z
    .string()
    .trim()
    .regex(INDIAN_MOBILE, 'Enter a valid 10-digit Indian mobile number'),
  email: z.union([z.literal(''), z.string().trim().email('Enter a valid email address').max(120)]).optional(),
  location: trimmed(80).min(2, 'Choose your project location'),
  propertyType: z.union([z.literal(''), z.enum(PROPERTY_OPTIONS)]).optional(),
  configuration: z.union([z.literal(''), z.enum(CONFIG_OPTIONS)]).optional(),
  service: z.union([z.literal(''), z.enum(SERVICE_OPTIONS)]).optional(),
  contactTime: z.union([z.literal(''), z.enum(CONTACT_TIMES)]).optional(),
  message: trimmed(1000).optional(),
  possession: z.union([z.literal(''), z.enum(POSSESSION_OPTIONS)]).optional(),
  /** Visitor's WhatsApp updates opt-in (estimator form). */
  whatsapp: z.boolean().optional(),
  consent: z.literal(true, { errorMap: () => ({ message: 'Please agree so we can contact you' }) }),
});

export type LeadFields = z.infer<typeof leadFieldsSchema>;

export const FORM_TYPES = ['consultation', 'contact', 'service', 'estimate'] as const;
export type FormType = (typeof FORM_TYPES)[number];

/**
 * "Your details" step shown before the estimate is revealed: full name, phone, property
 * location, how soon they need to start (property status) and consent are required;
 * email is optional (when given, the room-by-room estimate is emailed too).
 */
export const estimateGateSchema = leadFieldsSchema.extend({
  location: trimmed(80).min(2, 'Choose your property location'),
  possession: z.enum(POSSESSION_OPTIONS, { errorMap: () => ({ message: 'Tell us how soon you need to start' }) }),
});
export type EstimateGateFields = z.infer<typeof estimateGateSchema>;

/**
 * Structured estimate sent to the server. Only ids and numbers — the server maps ids to
 * its own labels when it writes the customer email, so the endpoint can't be used to
 * email arbitrary text to arbitrary addresses.
 */
const ID = z.string().regex(/^[a-zA-Z0-9-]{1,40}$/);
export const estimateDetailsSchema = z.object({
  propertyType: ID,
  configuration: ID,
  finish: ID,
  carpetArea: z.number().int().positive().max(100000).nullable(),
  lines: z
    .array(z.object({ id: ID, quantity: z.number().int().positive().max(20).optional(), min: z.number().nonnegative().max(1e9), max: z.number().nonnegative().max(1e9) }))
    .min(1)
    .max(30),
  includes: z.array(ID).max(20).optional(),
});
export type EstimateDetails = z.infer<typeof estimateDetailsSchema>;

export const leadPayloadSchema = leadFieldsSchema.extend({
  formType: z.enum(FORM_TYPES),
  source: trimmed(80).min(1),
  page: trimmed(200),
  idempotencyKey: z.string().regex(/^[a-zA-Z0-9-]{16,64}$/),
  startedAt: z.number().int().positive(),
  website: z.string().max(0).optional(), // honeypot — must stay empty
  estimate: z
    .object({
      summary: trimmed(3000),
      min: z.number().nonnegative(),
      max: z.number().nonnegative(),
      details: estimateDetailsSchema.optional(),
    })
    .optional(),
  utm: z.record(z.string().max(120)).optional(),
});

export type LeadPayload = z.infer<typeof leadPayloadSchema>;
