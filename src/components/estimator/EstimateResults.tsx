import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Loader2, MailCheck, Phone, RotateCcw } from 'lucide-react';
import { PRICING, type FinishId } from '../../config/pricing';
import { packageSplits, type EstimateResult, type EstimatorInput } from '../../utils/estimator';
import { IncludedBar, PackageCards, SignatureStrip } from './PackageCards';
import { POSSESSION_OPTIONS } from '../../services/leadSchema';
import { estimateDetails, estimateSummary, estimateWhatsappMessage } from '../../utils/estimateSummary';
import { telUrl, whatsappUrl } from '../../services/whatsapp';
import { newIdempotencyKey, submitLead } from '../../services/leads';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { CONSULTATION_PATH } from '../../data/navigation';
import { inputKey, type StepIndex, type UnlockedContact } from '../../hooks/useEstimator';
import { ENV } from '../../config/env';

const CONFIG_TO_FORM: Record<string, '1BHK' | '2BHK' | '3BHK' | '4BHK' | '4BHK+'> = { '1bhk': '1BHK', '2bhk': '2BHK', '3bhk': '3BHK', '4bhk': '4BHK', '4bhk-plus': '4BHK+' };
const PROPERTY_TO_FORM = { apartment: 'Apartment', independent: 'Independent House', villa: 'Villa' } as const;

interface ResultsProps {
  input: EstimatorInput;
  result: EstimateResult;
  contact: UnlockedContact;
  onEdit: (s: StepIndex) => void;
  /** Switch the highlighted package (finish) from the results screen. */
  onChooseFinish: (f: FinishId) => void;
  onReset: () => void;
  /** Called after an updated estimate has been emailed. */
  onResent: (emailed: boolean) => void;
}

const cta = 'inline-flex h-11 items-center justify-center gap-2 rounded-[6px] px-5 text-[14px] font-semibold transition-colors';

/** Step 6 — Estimate: three finish packages side by side, compact enough for one screen. */
export function EstimateResults({ input, result, contact, onEdit, onChooseFinish, onReset, onResent }: ResultsProps) {
  const [resendState, setResendState] = useState<'idle' | 'sending' | 'error'>('idle');
  const openedAt = useRef(Date.now() - 5000);
  const isStale = contact.sentFor !== inputKey(input);
  const summary = useMemo(() => estimateSummary(input, result), [input, result]);
  const waMessage = useMemo(() => estimateWhatsappMessage(input, result), [input, result]);
  const splits = useMemo(() => packageSplits(input), [input]);
  const first = contact.name.split(' ')[0];
  const possession = (POSSESSION_OPTIONS as readonly string[]).includes(contact.possession ?? '') ? (contact.possession as (typeof POSSESSION_OPTIONS)[number]) : undefined;

  const resend = async () => {
    if (resendState === 'sending') return;
    setResendState('sending');
    try {
      const res = await submitLead(
        {
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          location: contact.location,
          possession,
          consent: true,
          propertyType: PROPERTY_TO_FORM[input.propertyType!],
          configuration: CONFIG_TO_FORM[input.configuration!],
        },
        {
          formType: 'estimate',
          source: 'estimator-update',
          idempotencyKey: newIdempotencyKey(),
          startedAt: openedAt.current,
          honeypot: '',
          estimate: { summary, min: result.min, max: result.max, details: estimateDetails(input, result) },
        },
      );
      setResendState('idle');
      onResent(res.emailed !== false);
    } catch {
      setResendState('error');
    }
  };

  const status = !ENV.formsLive
    ? 'Preview site: your details were not sent and no email went out.'
    : !contact.email
      ? `Thanks, ${first}. Our designer will call you on ${contact.phone}.`
      : isStale
        ? `Your selections changed — the estimate emailed to ${contact.email} is the earlier version.`
        : !contact.emailed
          ? `Thanks, ${first}. Our team has your details; a designer will share this estimate when they call.`
          : `Thanks, ${first}. We've also emailed this estimate to ${contact.email}.`;

  return (
    <div className="flex flex-col gap-3">
      <div role="status" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[8px] bg-sand/70 px-4 py-2 text-[13.5px]">
        <p className="flex items-center gap-2"><MailCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden />{status}</p>
        {isStale && ENV.formsLive && !!contact.email && (
          <button type="button" onClick={resend} disabled={resendState === 'sending'} className="inline-flex items-center gap-1.5 text-[13px] font-bold text-accent-ink hover:underline">
            {resendState === 'sending' ? <><Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> Sending…</> : 'Email me the updated estimate'}
          </button>
        )}
        {resendState === 'error' && <p role="alert" className="text-[13px] font-medium text-[#b3261e]">Couldn't send it just now — please try again.</p>}
      </div>

      <IncludedBar input={input} onEdit={() => onEdit(0)} />

      {splits && (
        <section aria-label="Your estimate for 3 finish options">
          <PackageCards input={input} splits={splits} onChoose={onChooseFinish} />
        </section>
      )}

      <div className="order-last md:order-none">
        <SignatureStrip input={input} />
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:justify-center">
        <a href={telUrl} data-placement="estimator-results" className={`${cta} col-span-2 bg-accent text-white hover:bg-accent-ink`}>
          <Phone className="h-4 w-4" aria-hidden /> Talk to a designer
        </a>
        <a href={whatsappUrl(waMessage)} target="_blank" rel="noopener noreferrer" data-placement="estimator-results" className={`${cta} bg-[#1f8f57] text-white hover:bg-[#187247]`}>
          <WhatsAppIcon className="h-4 w-4" /> <span className="sm:hidden">WhatsApp</span><span className="hidden sm:inline">Discuss on WhatsApp</span>
        </a>
        <Link to={CONSULTATION_PATH} className={`${cta} border border-accent text-accent-ink hover:bg-accent hover:text-white`}>
          <CalendarCheck className="h-4 w-4" aria-hidden /> Book a site visit
        </Link>
        <button type="button" onClick={onReset} className="inline-flex items-center gap-1.5 px-2 text-[13.5px] font-semibold text-muted hover:text-ink">
          <RotateCcw className="h-4 w-4" aria-hidden /> New estimate
        </button>
      </div>
      <p className="text-center text-[12px] text-muted">
        {result.isSample ? 'Indicative sample estimates, not an official quotation.' : 'Indicative estimates.'} Your final price is itemized after a free consultation and site measurement.
      </p>

      <span className="sr-only">{PRICING.finishes[input.finish!].label} is your selected finish.</span>
    </div>
  );
}
