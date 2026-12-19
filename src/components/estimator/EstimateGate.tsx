import { useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactNode } from 'react';
import { AlertCircle, Loader2, Lock } from 'lucide-react';
import { ESTIMATOR_FLOW } from '../../config/estimatorFlow';
import { POSSESSION_OPTIONS, estimateGateSchema, type EstimateGateFields } from '../../services/leadSchema';
import { LeadSubmitError, newIdempotencyKey, submitLead } from '../../services/leads';
import { track } from '../../services/analytics';
import { LOCATION_OPTIONS } from '../../data/locations';
import type { EstimateResult, EstimatorInput } from '../../utils/estimator';
import { estimateDetails, estimateSummary } from '../../utils/estimateSummary';
import type { UnlockedContact } from '../../hooks/useEstimator';
import { describedBy } from '../forms/Field';
import { StepCard, StepQuestion, primaryBtn } from './StepCard';
import { cn } from '../../utils/cn';

const PROPERTY_TO_FORM = { apartment: 'Apartment', independent: 'Independent House', villa: 'Villa' } as const;
const CONFIG_TO_FORM = { '1bhk': '1BHK', '2bhk': '2BHK', '3bhk': '3BHK', '4bhk': '4BHK', '4bhk-plus': '4BHK+' } as const;

/** How the start-timeline / property-status options read on the form (stored values unchanged). */
export const START_LABELS: Record<(typeof POSSESSION_OPTIONS)[number], string> = {
  'Already in possession': 'Ready now',
  '0–3 months': 'Within 3 months',
  '3–6 months': '3–6 months',
  'More than 6 months': 'After 6 months',
};

interface Props {
  input: EstimatorInput;
  result: EstimateResult;
  onUnlocked: (contact: Omit<UnlockedContact, 'sentFor'>) => void;
  onBack: () => void;
  checklist: ReactNode;
}

const small = 'field-input min-w-0 !px-2.5 !py-2 !text-[14px] sm:!px-4';
function Label({ htmlFor, children, optional }: { htmlFor: string; children: string; optional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-[12.5px] font-semibold">
      {children}
      {optional && <span className="font-normal text-muted"> (optional)</span>}
    </label>
  );
}
function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} role="alert" className="mt-1 text-[12px] font-medium text-[#b3261e]">{message}</p> : null;
}

/**
 * Step 5 — Your details. The estimate is revealed only after the server has stored the lead.
 */
export function EstimateGate({ input, result, onUnlocked, onBack, checklist }: Props) {
  const uid = useId();
  const id = (n: string) => `${uid}-${n}`;
  const formId = id('form');
  const startedAt = useRef(Date.now());
  const key = useRef<string>();
  const honeypot = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState<string>();

  const { register, handleSubmit, setError, watch, formState: { errors } } = useForm<EstimateGateFields>({
    resolver: zodResolver(estimateGateSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', phone: '', location: '', consent: false as unknown as true },
  });
  const possession = watch('possession');

  const onSubmit = handleSubmit(async (values) => {
    if (sending) return;
    setSending(true);
    setServerError(undefined);
    key.current ??= newIdempotencyKey();
    try {
      const res = await submitLead(
        { ...values, propertyType: PROPERTY_TO_FORM[input.propertyType!], configuration: CONFIG_TO_FORM[input.configuration!] },
        {
          formType: 'estimate',
          source: 'estimator',
          idempotencyKey: key.current,
          startedAt: startedAt.current,
          honeypot: honeypot.current?.value ?? '',
          estimate: { summary: estimateSummary(input, result), min: result.min, max: result.max, details: estimateDetails(input, result) },
        },
      );
      track('estimate_enquiry_submit', { form_source: 'estimator', location: values.location, possession: values.possession, event_id: key.current });
      onUnlocked({ name: values.name, email: values.email ?? '', phone: values.phone, location: values.location, possession: values.possession, emailed: res.emailed !== false });
    } catch (err) {
      const e = err instanceof LeadSubmitError ? err : new LeadSubmitError('We could not prepare your estimate. Please try again.');
      setServerError(e.message);
      if (e.fields) for (const [k, m] of Object.entries(e.fields)) if (m?.[0]) setError(k as keyof EstimateGateFields, { message: m[0] });
      setSending(false);
    }
  }, (invalid) => {
    // Which fields stop people — visible in GA4 / Meta as estimator_form_error.
    track('estimator_form_error', { fields: Object.keys(invalid).sort().join(',') });
  });

  return (
    <StepCard
      checklist={checklist}
      onBack={onBack}
      footnote={ESTIMATOR_FLOW.reassurance}
      primary={
        <button type="submit" form={formId} disabled={sending} aria-busy={sending} className={primaryBtn}>
          {sending ? (<><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Please wait…</>) : ESTIMATOR_FLOW.buttons.submit}
        </button>
      }
    >
      <form id={formId} noValidate onSubmit={onSubmit} className="relative" aria-describedby={serverError ? id('server') : undefined}>
        <StepQuestion step={4} as="h2" />
        <div aria-hidden className="mb-3.5 flex items-center gap-2.5 rounded-[10px] border border-dashed border-accent/30 bg-accent-soft/40 px-3.5 py-2.5">
          <Lock className="h-4 w-4 shrink-0 text-accent" />
          <span className="whitespace-nowrap text-[13px] font-semibold text-accent-ink">Your range</span>
          <span className="select-none whitespace-nowrap font-display text-[15px] font-bold tracking-wide text-accent blur-[3px] sm:text-[17px]">₹ ●●.● L – ●●.● L</span>
        </div>
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={id('website')}>Website</label>
          <input ref={honeypot} id={id('website')} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>

        <div className="grid grid-cols-2 gap-x-2.5 gap-y-2.5 sm:gap-x-3">
          <div>
            <Label htmlFor={id('name')}>Full name</Label>
            <input id={id('name')} autoComplete="name" className={small} aria-invalid={!!errors.name} aria-describedby={describedBy(id('name'), errors.name?.message)} {...register('name')} />
            <FieldError id={`${id('name')}-error`} message={errors.name?.message} />
          </div>
          <div>
            <Label htmlFor={id('phone')}>Phone number</Label>
            <div className="flex">
              <span aria-hidden className="flex shrink-0 items-center whitespace-nowrap rounded-l-[8px] border border-r-0 border-line bg-sand px-1.5 text-[12.5px] font-semibold sm:px-2.5 sm:text-[13px]">+91</span>
              <input id={id('phone')} type="tel" inputMode="tel" autoComplete="tel-national" className={cn(small, 'rounded-l-none')} aria-invalid={!!errors.phone} aria-describedby={describedBy(id('phone'), errors.phone?.message)} {...register('phone')} />
            </div>
            <FieldError id={`${id('phone')}-error`} message={errors.phone?.message} />
          </div>
          <div>
            <Label htmlFor={id('email')} optional>Email</Label>
            <input id={id('email')} type="email" inputMode="email" autoComplete="email" className={small} aria-invalid={!!errors.email} aria-describedby={describedBy(id('email'), errors.email?.message)} {...register('email')} />
            <FieldError id={`${id('email')}-error`} message={errors.email?.message} />
          </div>
          <div>
            <Label htmlFor={id('location')}>Property location</Label>
            <select id={id('location')} className={small} aria-invalid={!!errors.location} aria-describedby={describedBy(id('location'), errors.location?.message)} {...register('location')}>
              <option value="">Select area</option>
              {LOCATION_OPTIONS.map((l) => <option key={l}>{l}</option>)}
            </select>
            <FieldError id={`${id('location')}-error`} message={errors.location?.message} />
          </div>
        </div>

        <fieldset className="mt-3" aria-describedby={errors.possession ? `${id('possession')}-error` : undefined}>
          <legend className="mb-1 text-[12.5px] font-semibold">How soon do you need to start?</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {POSSESSION_OPTIONS.map((p) => (
              <label
                key={p}
                className={cn(
                  'flex h-9 cursor-pointer items-center justify-center rounded-[8px] border px-1 text-center text-[12.5px] font-semibold transition-colors',
                  possession === p ? 'border-accent bg-accent text-white' : 'border-accent/70 text-accent-ink hover:bg-accent-soft/40',
                  'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
                )}
                title={p}
              >
                <input type="radio" value={p} className="sr-only" {...register('possession')} />
                {START_LABELS[p]}
              </label>
            ))}
          </div>
          <FieldError id={`${id('possession')}-error`} message={errors.possession?.message} />
        </fieldset>

        <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-[12px] leading-snug text-muted">
          <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--c-accent)]" aria-invalid={!!errors.consent} {...register('consent')} />
          <span>
            I agree to be contacted by Metaspaces by phone, WhatsApp or email about my home. See our{' '}
            <Link to="/privacy-policy.html" className="underline underline-offset-2">privacy policy</Link>.
          </span>
        </label>
        <FieldError id={id('consent-error')} message={errors.consent?.message} />

        {serverError && (
          <div id={id('server')} role="alert" className="mt-3 flex gap-2 rounded-[8px] border border-[#b3261e]/30 bg-[#b3261e]/5 p-2.5 text-[13px]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#b3261e]" aria-hidden />
            <span>{serverError}</span>
          </div>
        )}
      </form>
    </StepCard>
  );
}
