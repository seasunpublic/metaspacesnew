import { useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import {
  CONFIG_OPTIONS,
  CONTACT_TIMES,
  PROPERTY_OPTIONS,
  SERVICE_OPTIONS,
  leadFieldsSchema,
  type FormType,
  type LeadFields,
} from '../../services/leadSchema';
import { LeadSubmitError, newIdempotencyKey, submitLead } from '../../services/leads';
import { track, type AnalyticsEvent } from '../../services/analytics';
import { whatsappUrl } from '../../services/whatsapp';
import { LOCATION_OPTIONS } from '../../data/locations';
import { Button } from '../ui/Button';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { Field, describedBy } from './Field';
import { cn } from '../../utils/cn';
import { ENV } from '../../config/env';

type FieldName = 'email' | 'propertyType' | 'configuration' | 'service' | 'contactTime' | 'message';

const LAYOUTS: Record<FormType, FieldName[]> = {
  consultation: ['email', 'propertyType', 'configuration', 'service', 'contactTime', 'message'],
  contact: ['email', 'propertyType', 'service', 'message'],
  service: ['email', 'propertyType', 'configuration', 'message'],
  estimate: ['email', 'contactTime', 'message'],
};

const SUCCESS_EVENT: Record<FormType, AnalyticsEvent> = {
  consultation: 'consultation_submit',
  contact: 'contact_submit',
  service: 'service_enquiry_submit',
  estimate: 'estimate_enquiry_submit',
};

export interface LeadFormProps {
  formType: FormType;
  /** Where on the site this form lives, e.g. "home-final-cta", "service:modular-kitchen". */
  source: string;
  defaults?: Partial<LeadFields>;
  estimate?: { summary: string; min: number; max: number };
  /** WhatsApp text offered alongside the form and after success. */
  whatsappMessage?: string;
  submitLabel?: string;
  tone?: 'light' | 'dark';
  messageLabel?: string;
  onSubmitted?: () => void;
}

export function LeadForm({
  formType,
  source,
  defaults,
  estimate,
  whatsappMessage,
  submitLabel = 'Book Free Consultation',
  tone = 'light',
  messageLabel = 'Message',
  onSubmitted,
}: LeadFormProps) {
  const uid = useId();
  const id = (n: string) => `${uid}-${n}`;
  const startedAt = useRef(Date.now());
  const idempotencyKey = useRef<string>();
  const honeypot = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverError, setServerError] = useState<string>();
  const fields = LAYOUTS[formType];
  const dark = tone === 'dark';

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LeadFields>({
    resolver: zodResolver(leadFieldsSchema),
    mode: 'onTouched',
    defaultValues: { name: '', phone: '', email: '', location: '', propertyType: '', configuration: '', service: '', contactTime: '', message: '', ...defaults, consent: false as unknown as true },
  });

  const onSubmit = handleSubmit(async (values) => {
    if (status === 'submitting') return; // duplicate-submission guard
    setStatus('submitting');
    setServerError(undefined);
    idempotencyKey.current ??= newIdempotencyKey();
    try {
      await submitLead(values, {
        formType,
        source,
        estimate,
        idempotencyKey: idempotencyKey.current,
        startedAt: startedAt.current,
        honeypot: honeypot.current?.value ?? '',
      });
      setStatus('success');
      track(SUCCESS_EVENT[formType], { form_source: source, service: values.service || undefined, location: values.location });
      onSubmitted?.();
    } catch (err) {
      setStatus('error');
      const e = err instanceof LeadSubmitError ? err : new LeadSubmitError('Your enquiry was not sent. Please try again.');
      setServerError(e.message);
      if (e.fields) {
        for (const [k, msgs] of Object.entries(e.fields)) if (msgs?.[0]) setError(k as keyof LeadFields, { message: msgs[0] });
      }
    }
  });

  const waLink = whatsappUrl(whatsappMessage);

  return (
    <div className={cn(dark && 'on-dark text-canvas')}>
      <AnimatePresence mode="wait" initial={false}>
        {status === 'success' ? (
          <motion.div
            key="success"
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn('rounded-[8px] border p-8', dark ? 'border-canvas/20 bg-canvas/5' : 'border-line bg-white/70')}
          >
            <CheckCircle2 className="h-9 w-9 text-accent" aria-hidden />
            {!ENV.formsLive ? (
              <>
                <h3 className={cn('mt-4 text-display-sm', dark && 'text-canvas')}>Preview site — this enquiry was not sent.</h3>
                <p className={cn('mt-3 text-[15px] leading-relaxed', dark ? 'text-canvas/75' : 'text-muted')}>
                  This copy of the website has no server, so forms don't submit here. On metaspaces.in this enquiry goes straight to the design team.
                </p>
              </>
            ) : (
              <>
                <h3 className={cn('mt-4 text-display-sm', dark && 'text-canvas')}>Thank you — your enquiry is with our design team.</h3>
                <p className={cn('mt-3 text-[15px] leading-relaxed', dark ? 'text-canvas/75' : 'text-muted')}>
                  We'll respond within one business day. If you'd like to talk sooner, message us on WhatsApp.
                </p>
              </>
            )}
            <a href={waLink} target="_blank" rel="noopener noreferrer" data-placement={`${source}-success`} className="mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-accent-ink underline-offset-4 hover:underline [.on-dark_&]:text-accent-soft">
              <WhatsAppIcon className="h-4 w-4" /> Continue on WhatsApp
            </a>
          </motion.div>
        ) : (
          <motion.form key="form" noValidate onSubmit={onSubmit} aria-describedby={serverError ? id('server-error') : undefined} className="relative grid gap-5 sm:grid-cols-2" exit={{ opacity: 0 }}>
            {/* Honeypot: invisible to people, tempting to bots. */}
            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor={id('website')}>Website</label>
              <input ref={honeypot} id={id('website')} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
            </div>

            <Field id={id('name')} label="Full name" required error={errors.name?.message}>
              <input id={id('name')} autoComplete="name" className="field-input" aria-invalid={!!errors.name} aria-describedby={describedBy(id('name'), errors.name?.message)} {...register('name')} />
            </Field>
            <Field id={id('phone')} label="Phone number" required error={errors.phone?.message}>
              <input id={id('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" className="field-input" aria-invalid={!!errors.phone} aria-describedby={describedBy(id('phone'), errors.phone?.message)} {...register('phone')} />
            </Field>
            {fields.includes('email') && (
              <Field id={id('email')} label="Email" error={errors.email?.message}>
                <input id={id('email')} type="email" autoComplete="email" className="field-input" aria-invalid={!!errors.email} aria-describedby={describedBy(id('email'), errors.email?.message)} {...register('email')} />
              </Field>
            )}
            <Field id={id('location')} label={formType === 'estimate' ? 'Project location' : 'Location'} required error={errors.location?.message}>
              <select id={id('location')} className="field-input" aria-invalid={!!errors.location} aria-describedby={describedBy(id('location'), errors.location?.message)} {...register('location')}>
                <option value="">Select area</option>
                {LOCATION_OPTIONS.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </Field>
            {fields.includes('propertyType') && (
              <Field id={id('propertyType')} label="Property" error={errors.propertyType?.message}>
                <select id={id('propertyType')} className="field-input" {...register('propertyType')}>
                  <option value="">Select type</option>
                  {PROPERTY_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
              </Field>
            )}
            {fields.includes('configuration') && (
              <Field id={id('configuration')} label="Home size" error={errors.configuration?.message}>
                <select id={id('configuration')} className="field-input" {...register('configuration')}>
                  <option value="">Select BHK</option>
                  {CONFIG_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
              </Field>
            )}
            {fields.includes('service') && (
              <Field id={id('service')} label="What do you need?" error={errors.service?.message}>
                <select id={id('service')} className="field-input" {...register('service')}>
                  <option value="">Select service</option>
                  {SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
              </Field>
            )}
            {fields.includes('contactTime') && (
              <Field id={id('contactTime')} label="Preferred contact time" error={errors.contactTime?.message}>
                <select id={id('contactTime')} className="field-input" {...register('contactTime')}>
                  <option value="">Select a time</option>
                  {CONTACT_TIMES.map((o) => <option key={o}>{o}</option>)}
                </select>
              </Field>
            )}
            {fields.includes('message') && (
              <Field id={id('message')} label={formType === 'estimate' ? 'Additional requirements' : messageLabel} error={errors.message?.message} className="sm:col-span-2">
                <textarea id={id('message')} rows={4} className="field-input resize-y" {...register('message')} />
              </Field>
            )}

            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed">
                <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--c-accent)]" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? id('consent-error') : undefined} {...register('consent')} />
                <span className={dark ? 'text-canvas/80' : 'text-muted'}>
                  I agree to be contacted by Metaspaces by phone, WhatsApp or email about my enquiry. See our{' '}
                  <Link to="/privacy-policy.html" className="underline underline-offset-2">privacy policy</Link>.
                </span>
              </label>
              {errors.consent && <p id={id('consent-error')} role="alert" className="mt-2 text-[13px] font-medium text-[#b3261e] [.on-dark_&]:text-[#ffb4a8]">{errors.consent.message}</p>}
            </div>

            {status === 'error' && serverError && (
              <div id={id('server-error')} role="alert" className="flex gap-3 rounded-[8px] border border-[#b3261e]/30 bg-[#b3261e]/5 p-4 text-[14px] sm:col-span-2 [.on-dark_&]:border-[#ffb4a8]/40 [.on-dark_&]:bg-[#ffb4a8]/10">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#b3261e] [.on-dark_&]:text-[#ffb4a8]" aria-hidden />
                <span>{serverError}</span>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
              <Button type="submit" size="lg" disabled={status === 'submitting'} aria-busy={status === 'submitting'} className="sm:min-w-[240px]">
                {status === 'submitting' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Sending…
                  </>
                ) : (
                  submitLabel
                )}
              </Button>
              <a href={waLink} target="_blank" rel="noopener noreferrer" data-placement={`${source}-form`} className={cn('inline-flex h-14 items-center justify-center gap-2 rounded-[8px] border px-6 text-[14px] font-semibold transition-colors', dark ? 'border-canvas/30 hover:bg-canvas/10' : 'border-line hover:border-ink')}>
                <WhatsAppIcon className="h-4 w-4 text-[#1f8f57]" /> Or WhatsApp us
              </a>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
