/**
 * Email relay for static hosting (the GitHub Pages preview), where api/lead.php
 * cannot run. Sends each enquiry to Web3Forms (web3forms.com), which emails it to
 * the inbox the access key was created for. Production on Hostinger uses
 * api/lead.php instead (which also emails customers their estimate).
 *
 * The access key is public by design: it can only deliver to its own inbox.
 * The UI shows success only when Web3Forms confirms delivery.
 */
import type { FormType, LeadFields, LeadPayload } from './leadSchema';
import { getAttribution } from '../utils/attribution';

const FORM_LABELS: Record<FormType, string> = {
  consultation: 'Free consultation request',
  contact: 'Contact enquiry',
  service: 'Service enquiry',
  estimate: 'Estimator lead (estimate requested)',
};

export class RelayError extends Error {}

export async function relayLead(
  accessKey: string,
  fields: LeadFields,
  opts: { formType: FormType; source: string; honeypot: string; estimate?: LeadPayload['estimate'] },
): Promise<{ emailed: boolean }> {
  const attribution = getAttribution();
  const data: Record<string, string | boolean> = {
    access_key: accessKey,
    subject: `[Metaspaces website] ${FORM_LABELS[opts.formType]} — ${fields.name}, ${fields.location}`,
    from_name: 'Metaspaces Website',
    botcheck: opts.honeypot ? true : false,
    Name: fields.name,
    Phone: fields.phone,
    ...(fields.email ? { email: fields.email } : {}), // Web3Forms sets this as the reply-to address
    Location: fields.location,
    ...(fields.propertyType ? { Property: fields.propertyType } : {}),
    ...(fields.configuration ? { 'Home size': fields.configuration } : {}),
    ...(fields.service ? { Service: fields.service } : {}),
    ...(fields.possession ? { 'Start / property status': fields.possession } : {}),
    ...(fields.whatsapp !== undefined ? { 'WhatsApp updates': fields.whatsapp ? 'Yes' : 'No' } : {}),
    ...(fields.contactTime ? { 'Preferred contact time': fields.contactTime } : {}),
    ...(fields.message ? { Message: fields.message } : {}),
    ...(opts.estimate ? { Estimate: opts.estimate.summary } : {}),
    Form: FORM_LABELS[opts.formType],
    'Submitted from': `${opts.source} · ${typeof window !== 'undefined' ? window.location.href : ''}`,
    ...(attribution ? { Attribution: Object.entries(attribution).map(([k, v]) => `${k}=${v}`).join(', ') } : {}),
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  let res: Response;
  try {
    res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
      signal: controller.signal,
    });
  } catch {
    throw new RelayError("We couldn't send your enquiry. Check your connection and try again, or message us on WhatsApp.");
  } finally {
    clearTimeout(timer);
  }
  let body: { success?: boolean; message?: string } = {};
  try {
    body = await res.json();
  } catch {
    /* handled below */
  }
  if (!res.ok || body.success !== true) {
    throw new RelayError('Your enquiry was not sent. Please try again in a moment, or call or WhatsApp us.');
  }
  // The free relay does not email the visitor a copy of their estimate.
  return { emailed: false };
}
