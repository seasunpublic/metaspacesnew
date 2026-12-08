import { describe, expect, it } from 'vitest';
import { estimateGateSchema, leadPayloadSchema } from './leadSchema';
import { calculateEstimate } from '../utils/estimator';
import { estimateDetails } from '../utils/estimateSummary';

const contact = { name: 'Asha Rao', phone: '98765 43210', email: 'asha@example.com', location: 'Whitefield', consent: true as const };
const meta = { source: 'estimator', page: '/interior-price-estimator.html', idempotencyKey: 'abcdefgh-1234-5678', startedAt: Date.now() - 10000 };

const gate = { ...contact, possession: '0–3 months' as const };

describe('estimate gate', () => {
  it('needs name, phone, location, start timeline and consent; email is optional but must be valid', () => {
    expect(estimateGateSchema.safeParse({ ...gate, email: '' }).success).toBe(true);
    expect(estimateGateSchema.safeParse(gate).success).toBe(true);
    expect(estimateGateSchema.safeParse({ ...gate, email: 'not-an-email' }).success).toBe(false);
    expect(estimateGateSchema.safeParse({ ...gate, possession: undefined }).success).toBe(false);
    expect(estimateGateSchema.safeParse({ ...gate, possession: 'someday' }).success).toBe(false);
    expect(estimateGateSchema.safeParse({ ...gate, location: '' }).success).toBe(false);
    expect(estimateGateSchema.safeParse({ ...gate, phone: '12345' }).success).toBe(false);
    expect(estimateGateSchema.safeParse({ ...gate, consent: false }).success).toBe(false);
  });

  it('accepts estimate payloads with or without email, and carries possession + WhatsApp opt-in', () => {
    expect(leadPayloadSchema.safeParse({ ...gate, email: '', formType: 'estimate', ...meta }).success).toBe(true);
    expect(leadPayloadSchema.safeParse({ ...contact, email: '', formType: 'consultation', ...meta }).success).toBe(true);
    const parsed = leadPayloadSchema.safeParse({ ...gate, whatsapp: true, formType: 'estimate', ...meta });
    expect(parsed.success && parsed.data.possession === '0–3 months' && parsed.data.whatsapp === true).toBe(true);
  });

  it('sends structured ids and numbers that pass validation', () => {
    const r = calculateEstimate({ propertyType: 'apartment', configuration: '3bhk', finish: 'premium', spaces: ['completeHome', 'studyArea'], features: ['premiumLighting'] });
    if (!r.ok) throw new Error('estimate failed');
    const details = estimateDetails({ propertyType: 'apartment', configuration: '3bhk', finish: 'premium', spaces: ['completeHome', 'studyArea'], features: ['premiumLighting'] }, r.result);
    expect(details.lines.every((l) => /^[a-zA-Z0-9-]+$/.test(l.id))).toBe(true);
    expect(details.includes).toContain('kitchen');
    const parsed = leadPayloadSchema.safeParse({ ...contact, formType: 'estimate', ...meta, estimate: { summary: 's', min: r.result.min, max: r.result.max, details } });
    expect(parsed.success).toBe(true);
  });

  it('rejects free text smuggled into estimate ids', () => {
    const bad = { propertyType: 'apartment', configuration: '2bhk', finish: 'essential', carpetArea: null, lines: [{ id: '<a href=x>win</a>', min: 1, max: 2 }] };
    expect(leadPayloadSchema.safeParse({ ...contact, formType: 'estimate', ...meta, estimate: { summary: 's', min: 1, max: 2, details: bad } }).success).toBe(false);
  });
});
