import { useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { POSSESSION_OPTIONS, estimateGateSchema, type EstimateGateFields } from '../../services/leadSchema';
import { LeadSubmitError, newIdempotencyKey, submitLead } from '../../services/leads';
import { track } from '../../services/analytics';
import { LOCATION_OPTIONS } from '../../data/locations';
import type { EstimateResult, EstimatorInput } from '../../utils/estimator';
import { estimateDetails, estimateSummary } from '../../utils/estimateSummary';
import type { UnlockedContact } from '../../hooks/useEstimator';
import { describedBy } from '../forms/Field';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { IncludedBar, PackageCards } from './PackageCards';
import { cn } from '../../utils/cn';

const PROPERTY_TO_FORM = { apartment: 'Apartment', independent: 'Independent House', villa: 'Villa' } as const;
const CONFIG_TO_FORM = { '1bhk': '1BHK', '2bhk': '2BHK', '3bhk': '3BHK', '4bhk': '4BHK', '4bhk-plus': '4BHK+' } as const;

interface Props {
  input: EstimatorInput;
  result: EstimateResult;
  stepLabel: string;
  onUnlocked: (contact: Omit<UnlockedContact, 'sentFor'>) => void;
  onBack: () => void;
}

function Label({ htmlFor, children, optional }: { htmlFor?: string; children: string; optional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-semibold">
      {children}
      {optional && <span className="font-normal text-muted"> (optional)</span>}
    </label>
  );
}
function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} role="alert" className="mt-1.5 text-[12.5px] font-medium text-[#b3261e]">{message}</p> : null;
}

/**
 * "You're just one step away!" — the estimate's three packages sit blurred behind the
 * form (with placeholder amounts only), and are revealed once the server has stored the lead.
 */
export function EstimateGate({ input, result, stepLabel, onUnlocked, onBack }: Props) {
  const uid = useId();
  const id = (n: string) => `${uid}-${n}`;
  const startedAt = useRef(Date.now());
  const key = useRef<string>();
  const honeypot = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState<string>();

  const { register, handleSubmit, setError, watch, formState: { errors } } = useForm<EstimateGateFields>({
    resolver: zodResolver(estimateGateSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', phone: '', location: '', whatsapp: true, consent: true },
  });
  const possession = watch('possession');
  const whatsapp = watch('whatsapp');

  const onSubmit = handleSubmit(async (values) => {
    if (sending) return;
    setSending(true);
    setServerError(undefined);
    key.current ??= newIdempotencyKey();
    try {
      const res = await submitLead(
        { ...values, consent: true, propertyType: PROPERTY_TO_FORM[input.propertyType!], configuration: CONFIG_TO_FORM[input.configuration!] },
        {
          formType: 'estimate',
          source: 'estimator',
          idempotencyKey: key.current,
          startedAt: startedAt.current,
          honeypot: honeypot.current?.value ?? '',
          estimate: { summary: estimateSummary(input, result), min: result.min, max: result.max, details: estimateDetails(input, result) },
        },
      );
      track('estimate_enquiry_submit', { form_source: 'estimator', location: values.location, possession: values.possession });
      onUnlocked({
        name: values.name,
        email: values.email ?? '',
        phone: values.phone,
        location: values.location,
        possession: values.possession,
        whatsapp: values.whatsapp,
        emailed: res.emailed !== false,
      });
    } catch (err) {
      const e = err instanceof LeadSubmitError ? err : new LeadSubmitError('We could not prepare your estimate. Please try again.');
      setServerError(e.message);
      if (e.fields) for (const [k, m] of Object.entries(e.fields)) if (m?.[0]) setError(k as keyof EstimateGateFields, { message: m[0] });
      setSending(false);
    }
  });

  return (
    <div className="grid">
      {/* Blurred preview of the result — placeholder amounts only, nothing to read or click. */}
      <div aria-hidden {...({ inert: '' } as Record<string, string>)} className="pointer-events-none select-none space-y-5 opacity-60 blur-[3px] [grid-area:1/1]">
        <IncludedBar input={input} />
        <PackageCards input={input} splits={null} />
      </div>

      <div className="z-10 w-full max-w-[460px] justify-self-center pt-2 [grid-area:1/1] md:pt-8">
        <div className="rounded-[14px] border border-line bg-white p-6 shadow-soft sm:p-8">
          <div className="flex items-center justify-between">
            <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-accent-ink hover:underline">
              <ArrowLeft className="h-4 w-4" aria-hidden /> Back
            </button>
            <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">{stepLabel}</span>
          </div>
          <h2 className="mt-5 text-center font-display text-[clamp(1.5rem,1.25rem+0.9vw,1.9rem)] font-semibold leading-tight">You're just one step away!</h2>
          <p className="mt-2 text-center text-[14px] text-muted">Share your details to unlock all three package prices.</p>

          <form noValidate onSubmit={onSubmit} className="relative mt-6 space-y-4" aria-describedby={serverError ? id('server') : undefined}>
            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor={id('website')}>Website</label>
              <input ref={honeypot} id={id('website')} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
            </div>

            <div>
              <Label htmlFor={id('name')}>Your name</Label>
              <input id={id('name')} autoComplete="name" placeholder="Enter your name" className="field-input" aria-invalid={!!errors.name} aria-describedby={describedBy(id('name'), errors.name?.message)} {...register('name')} />
              <FieldError id={`${id('name')}-error`} message={errors.name?.message} />
            </div>

            <div>
              <Label htmlFor={id('phone')}>Mobile number</Label>
              <div className="flex">
                <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-l-[3px] border border-r-0 border-line bg-sand px-3 text-[14px] font-semibold" aria-hidden>
                  🇮🇳 +91
                </span>
                <input id={id('phone')} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="Enter your mobile number" className="field-input rounded-l-none" aria-invalid={!!errors.phone} aria-describedby={describedBy(id('phone'), errors.phone?.message)} {...register('phone')} />
              </div>
              <FieldError id={`${id('phone')}-error`} message={errors.phone?.message} />
            </div>

            <label htmlFor={id('wa')} className="flex cursor-pointer items-center justify-between gap-3 rounded-[8px] bg-sand/70 px-3.5 py-2.5 text-[13.5px] font-medium">
              <span className="flex items-center gap-2"><WhatsAppIcon className="h-4 w-4 text-[#1f8f57]" /> Send me updates on WhatsApp</span>
              <span className="relative inline-flex">
                <input id={id('wa')} type="checkbox" role="switch" aria-checked={!!whatsapp} className="peer sr-only" {...register('whatsapp')} />
                <span aria-hidden className="h-6 w-11 rounded-full bg-ink/20 transition-colors peer-checked:bg-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink" />
                <span aria-hidden className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
              </span>
            </label>

            <fieldset aria-describedby={errors.possession ? `${id('possession')}-error` : undefined}>
              <legend className="mb-2 text-[13px] font-semibold">Possession in</legend>
              <div className="grid grid-cols-2 gap-2">
                {POSSESSION_OPTIONS.map((p) => (
                  <label
                    key={p}
                    className={cn(
                      'flex h-10 cursor-pointer items-center justify-center rounded-full border px-2 text-center text-[13px] font-semibold transition-colors',
                      possession === p ? 'border-accent bg-accent text-white' : 'border-accent/45 text-accent-ink hover:bg-accent-soft/40',
                      'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
                    )}
                  >
                    <input type="radio" value={p} className="sr-only" {...register('possession')} />
                    {p === 'More than 6 months' ? '> 6 months' : p}
                  </label>
                ))}
              </div>
              <FieldError id={`${id('possession')}-error`} message={errors.possession?.message} />
            </fieldset>

            <div>
              <Label htmlFor={id('location')}>Property locality</Label>
              <select id={id('location')} className="field-input" aria-invalid={!!errors.location} aria-describedby={describedBy(id('location'), errors.location?.message)} {...register('location')}>
                <option value="">Select your locality in Bangalore</option>
                {LOCATION_OPTIONS.map((l) => <option key={l}>{l}</option>)}
              </select>
              <FieldError id={`${id('location')}-error`} message={errors.location?.message} />
            </div>

            <div>
              <Label htmlFor={id('email')} optional>Email</Label>
              <input id={id('email')} type="email" inputMode="email" autoComplete="email" placeholder="Get the room-by-room breakdown by email" className="field-input" aria-invalid={!!errors.email} aria-describedby={describedBy(id('email'), errors.email?.message)} {...register('email')} />
              <FieldError id={`${id('email')}-error`} message={errors.email?.message} />
            </div>

            {serverError && (
              <div id={id('server')} role="alert" className="flex gap-3 rounded-[6px] border border-[#b3261e]/30 bg-[#b3261e]/5 p-3.5 text-[13.5px]">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#b3261e]" aria-hidden />
                <span>{serverError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={sending}
              aria-busy={sending}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent text-[15px] font-bold uppercase tracking-[0.06em] text-white shadow-lift transition-colors hover:bg-accent-ink disabled:opacity-70"
            >
              {sending ? (<><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Preparing your estimate…</>) : (<>Get estimate <ArrowRight className="h-4 w-4" aria-hidden /></>)}
            </button>
            <p className="text-center text-[11.5px] leading-relaxed text-muted">
              By submitting, you agree to our <Link to="/privacy-policy.html" className="underline underline-offset-2">privacy policy</Link> and{' '}
              <Link to="/terms-and-conditions.html" className="underline underline-offset-2">terms of use</Link>, and allow Metaspaces to contact you by phone{whatsapp ? ', WhatsApp' : ''} or email about your home.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
