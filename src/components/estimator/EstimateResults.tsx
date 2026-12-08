import { useMemo, useRef, useState } from 'react';
import { Info, Loader2, MailCheck, Pencil, Phone, RotateCcw } from 'lucide-react';
import { PRICING, type FinishId } from '../../config/pricing';
import { packageSplits, type EstimateResult, type EstimatorInput } from '../../utils/estimator';
import { IncludedBar, PackageCards } from './PackageCards';
import { POSSESSION_OPTIONS } from '../../services/leadSchema';
import { formatLakh } from '../../utils/format';
import { estimateDetails, estimateSummary, estimateWhatsappMessage } from '../../utils/estimateSummary';
import { telUrl, whatsappUrl } from '../../services/whatsapp';
import { newIdempotencyKey, submitLead } from '../../services/leads';
import { CountUp } from './CountUp';
import { BudgetBars } from './BudgetBars';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { DimensionRule } from '../ui/DimensionRule';
import { Button, ButtonLink } from '../ui/Button';
import { CONSULTATION_PATH } from '../../data/navigation';
import { inputKey, type StepIndex, type UnlockedContact } from '../../hooks/useEstimator';
import { cn } from '../../utils/cn';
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

export function EstimateResults({ input, result, contact, onEdit, onChooseFinish, onReset, onResent }: ResultsProps) {
  const [resendState, setResendState] = useState<'idle' | 'sending' | 'error'>('idle');
  const openedAt = useRef(Date.now() - 5000);
  const isStale = contact.sentFor !== inputKey(input);
  const summary = useMemo(() => estimateSummary(input, result), [input, result]);
  const waMessage = useMemo(() => estimateWhatsappMessage(input, result), [input, result]);
  const cfg = PRICING.configurations[input.configuration!];
  const rooms = result.lines.filter((l) => l.group === 'space');
  const splits = useMemo(() => packageSplits(input), [input]);
  const first = contact.name.split(' ')[0];
  const possession = (POSSESSION_OPTIONS as readonly string[]).includes(contact.possession ?? '') ? (contact.possession as (typeof POSSESSION_OPTIONS)[number]) : undefined;

  const details: [string, string, StepIndex][] = [
    ['Property', PRICING.propertyTypes[input.propertyType!].label, 0],
    ['Home', `${cfg.label}${input.carpetArea ? ` · ${input.carpetArea.toLocaleString('en-IN')} sq ft` : ''}`, 1],
    ['Finish', PRICING.finishes[input.finish!].label, 2],
    ['Spaces', rooms.map((r) => r.label).join(', '), 3],
  ];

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
          whatsapp: contact.whatsapp,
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

  return (
    <div className="space-y-10">
      {/* Email confirmation */}
      <div role="status" className="flex flex-col gap-4 border border-line bg-sand p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-3 text-[14px]">
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
          {!ENV.formsLive ? (
            <span><strong>Preview site:</strong> your details were not sent and no email went out. On metaspaces.in the lead reaches the design team (and the estimate is emailed when an email is given).</span>
          ) : !contact.email ? (
            <span>Thanks, {first}. A Metaspaces designer will call you on <strong>{contact.phone}</strong> to walk you through these prices{contact.whatsapp ? ' and share updates on WhatsApp' : ''}.</span>
          ) : isStale ? (
            <span>You changed your selections. The estimate below is updated — the one sent to <strong>{contact.email}</strong> is your earlier version.</span>
          ) : !contact.emailed ? (
            <span>Thanks, {first}. Your details reached our team, but we couldn't email the estimate to <strong>{contact.email}</strong> just now — a designer will share it with you when they call.</span>
          ) : (
            <span>Thanks, {first}. We've emailed this estimate to <strong>{contact.email}</strong>. Check your spam folder if it doesn't arrive in a few minutes.</span>
          )}
        </p>
        {isStale && ENV.formsLive && !!contact.email && (
          <Button size="sm" variant="dark" onClick={resend} disabled={resendState === 'sending'} className="shrink-0">
            {resendState === 'sending' ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Sending…</> : 'Email me this updated estimate'}
          </Button>
        )}
        {resendState === 'error' && <p role="alert" className="text-[13px] font-medium text-[#b3261e]">Couldn't send it just now — please try again.</p>}
      </div>

      {/* Three packages side by side */}
      {splits && (
        <section aria-labelledby="packages-heading" className="space-y-5">
          <div className="text-center">
            <h2 id="packages-heading" className="font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.1rem)] font-semibold">
              Your estimate for <span className="text-accent">3 finish options</span>
            </h2>
            <p className="mt-2 text-[14px] text-muted">{result.isSample ? 'Indicative sample estimates' : 'Indicative estimates'} for a {cfg.label} {PRICING.propertyTypes[input.propertyType!].label.toLowerCase()} — book a free consultation for your itemized quote.</p>
          </div>
          <IncludedBar input={input} onEdit={() => onEdit(3)} />
          <div className="pt-3">
            <PackageCards input={input} splits={splits} onChoose={onChooseFinish} />
          </div>
        </section>
      )}

      {/* Headline range for the chosen package */}
      <section aria-labelledby="estimate-heading" className="relative overflow-hidden bg-umber p-7 text-canvas md:p-10">
        <p id="estimate-heading" className="flex items-center gap-3 font-mono text-label uppercase text-accent-soft">
          <span aria-hidden className="h-px w-8 bg-accent" />
          Your pick · {PRICING.finishes[input.finish!].label} Interiors · {result.isSample ? 'indicative sample estimate' : 'indicative estimate'}
        </p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2" aria-live="polite">
          <div>
            <p className="text-[13px] text-canvas/65">Estimated minimum</p>
            <p className="mt-1 font-display text-[clamp(2.6rem,1.8rem+3vw,4.5rem)] leading-none tabular-nums"><CountUp value={result.min} /></p>
          </div>
          <div>
            <p className="text-[13px] text-canvas/65">Estimated maximum</p>
            <p className="mt-1 font-display text-[clamp(2.6rem,1.8rem+3vw,4.5rem)] leading-none tabular-nums"><CountUp value={result.max} /></p>
          </div>
        </div>
        <DimensionRule label={`${cfg.label} · ${PRICING.finishes[input.finish!].label} finish`} tone="light" className="mt-8" />
        <p className="mt-6 flex gap-2 text-[13px] leading-relaxed text-canvas/70">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {result.isSample
            ? 'Calculated from sample rates, not an official Metaspaces quotation. Your actual price depends on layout, measurements, materials and site conditions, and is itemized after a free consultation.'
            : 'Indicative estimate only. Your final, itemized quote follows a free consultation and site measurement.'}
        </p>
      </section>

      {/* Selected details */}
      <section aria-label="Your selections">
        <dl className="grid border-t border-line sm:grid-cols-2">
          {details.map(([k, v, step]) => (
            <div key={k} className="flex items-start justify-between gap-4 border-b border-line py-4 sm:odd:pr-6 sm:even:pl-6">
              <div>
                <dt className="font-mono text-label uppercase text-muted">{k}</dt>
                <dd className="mt-1 text-[15px] font-medium">{v}</dd>
              </div>
              <button type="button" onClick={() => onEdit(step)} className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-accent-ink hover:underline" aria-label={`Edit ${k.toLowerCase()}`}>
                <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit
              </button>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Itemized breakdown */}
        <section aria-labelledby="breakdown-heading">
          <h3 id="breakdown-heading" className="mb-5 font-sans text-[15px] font-semibold">Room-wise cost breakdown</h3>
          <table className="w-full text-left text-[14px]">
            <caption className="sr-only">Itemized indicative cost range by item</caption>
            <thead>
              <tr className="border-b border-ink/70 font-mono text-label uppercase text-muted">
                <th scope="col" className="py-2 font-normal">Item</th>
                <th scope="col" className="py-2 text-right font-normal">Range</th>
              </tr>
            </thead>
            <tbody>
              {result.lines.map((l) => (
                <tr key={l.id} className="border-b border-line align-top">
                  <th scope="row" className="py-3 pr-4 font-medium">
                    {l.label}
                    {l.quantity ? <span className="text-muted"> × {l.quantity}</span> : null}
                    {l.includes && <span className="mt-1 block text-[12.5px] font-normal leading-snug text-muted">{l.includes.map((x) => (x.quantity > 1 ? `${x.label} ×${x.quantity}` : x.label)).join(' · ')}</span>}
                    {l.note && <span className="mt-1 block text-[12.5px] font-normal text-muted">{l.note}</span>}
                  </th>
                  <td className={cn('whitespace-nowrap py-3 text-right tabular-nums', l.max === 0 && 'text-muted')}>
                    {l.max === 0 ? 'Included' : `${formatLakh(l.min)} – ${formatLakh(l.max)}`}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-semibold">
                <th scope="row" className="pt-4">Total (rounded)</th>
                <td className="whitespace-nowrap pt-4 text-right tabular-nums">{formatLakh(result.min)} – {formatLakh(result.max)}</td>
              </tr>
            </tfoot>
          </table>
        </section>

        <section aria-label="Budget distribution" className="lg:border-l lg:border-line lg:pl-10">
          <BudgetBars result={result} />
          <p className="mt-6 text-[12.5px] text-muted">Hover or focus a row to see its range. Shares use the midpoint of each range.</p>
        </section>
      </div>

      {/* Next steps — the lead was captured before the estimate was shown */}
      <section aria-labelledby="quote-heading" className="border border-line bg-white/60 p-6 md:p-10">
        <p className="label-accent">Next step · free</p>
        <h3 id="quote-heading" className="mt-3 text-display-sm">Turn this estimate into a detailed quote</h3>
        <p className="mt-2 max-w-prose text-[15px] text-muted">
          A Metaspaces designer will call you to review this estimate, measure your home and send an itemized quotation — no obligation.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href={telUrl} data-placement="estimator-results" className="inline-flex h-12 items-center justify-center gap-2 rounded-[3px] bg-accent px-6 text-[14px] font-semibold text-white hover:bg-accent-ink">
            <Phone className="h-4 w-4" aria-hidden /> Talk to a designer now
          </a>
          <a href={whatsappUrl(waMessage)} target="_blank" rel="noopener noreferrer" data-placement="estimator-results" className="inline-flex h-12 items-center justify-center gap-2 rounded-[3px] bg-[#1f8f57] px-6 text-[14px] font-semibold text-white hover:bg-[#187247]">
            <WhatsAppIcon className="h-4 w-4" /> Discuss on WhatsApp
          </a>
          <ButtonLink to={CONSULTATION_PATH} variant="outline">Book a site visit</ButtonLink>
        </div>
      </section>

      <div className="flex justify-center">
        <button type="button" onClick={onReset} className="inline-flex items-center gap-2 text-[14px] font-semibold text-muted hover:text-ink">
          <RotateCcw className="h-4 w-4" aria-hidden /> Start a new estimate
        </button>
      </div>
    </div>
  );
}
