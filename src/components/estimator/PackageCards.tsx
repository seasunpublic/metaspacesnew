import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Crown, Pencil } from 'lucide-react';
import { Picture } from '../ui/Picture';
import { whatsappUrl } from '../../services/whatsapp';
import { track } from '../../services/analytics';
import { PRICING, type FinishId } from '../../config/pricing';
import type { EstimatorInput, PackageSplit } from '../../utils/estimator';
import { formatLakh } from '../../utils/format';
import { cn } from '../../utils/cn';
import { FINISH_ICONS } from './EstimatorIcons';

/** One-line positioning per finish tier, drawn from the finish descriptions in pricing.ts. */
export const TIER_TAGLINE: Record<FinishId, string> = {
  essential: 'Smart and budget-conscious',
  premium: 'Richer finishes, branded hardware',
  luxury: 'Designer finishes, fine detailing',
};

const MASK = '₹ ••.• L';

interface PackageCardsProps {
  input: EstimatorInput;
  /** null while locked: the cards render with placeholder amounts and no real numbers in the DOM. */
  splits: PackageSplit[] | null;
  onChoose?: (finish: FinishId) => void;
}

/**
 * Three finish packages side by side (HomeLane-style "Your estimate for 3 lifestyle
 * options"), each split into Kitchen / Wardrobes / Other interiors.
 */
export function PackageCards({ input, splits, onChoose }: PackageCardsProps) {
  const [open, setOpen] = useState<FinishId | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  // On phones the packages swipe sideways: start on the visitor's pick.
  useEffect(() => {
    const list = listRef.current;
    const card = list?.querySelector<HTMLElement>('[data-chosen="true"]');
    if (list && card && list.scrollWidth > list.clientWidth) list.scrollLeft = card.offsetLeft - (list.clientWidth - card.clientWidth) / 2;
  }, [input.finish]);
  const tiers = (Object.keys(PRICING.finishes) as FinishId[]);
  // Row labels for the locked preview, matching what the real split will show.
  const hasKitchen = input.spaces.includes('kitchen') || input.spaces.includes('completeHome');
  const hasWardrobes = input.spaces.includes('wardrobes') || input.spaces.includes('completeHome');
  const lockedRows = [hasKitchen && 'Kitchen', hasWardrobes && 'Wardrobes', hasKitchen || hasWardrobes ? 'Other interiors' : 'Interiors'].filter(Boolean) as string[];

  return (
    <ul ref={listRef} className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 pt-3 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
      {tiers.map((id) => {
        const f = PRICING.finishes[id];
        const split = splits?.find((s) => s.finish === id);
        const chosen = input.finish === id;
        const Icon = FINISH_ICONS[id];
        const expanded = open === id;
        return (
          <li
            key={id}
            data-chosen={chosen}
            className={cn(
              'relative flex w-[82%] shrink-0 snap-center flex-col rounded-[10px] border bg-white p-4 transition-shadow sm:p-5 md:w-auto',
              chosen ? 'border-accent shadow-soft ring-1 ring-accent' : 'border-line',
            )}
          >
            {chosen && <span className="absolute -top-3 left-5 rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-white">Your pick</span>}
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-sans text-[16.5px] font-bold leading-tight">{f.label} Interiors</h3>
                <p className="mt-1 text-[13px] leading-snug text-muted">{TIER_TAGLINE[id]}</p>
              </div>
              <span aria-hidden className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', chosen ? 'bg-accent text-white' : 'bg-sand text-accent-ink')}>
                <Icon className="h-5 w-5" strokeWidth={1.6} />
              </span>
            </div>

            <p className="mt-3 font-display text-[clamp(1.3rem,1.1rem+0.8vw,1.6rem)] font-semibold leading-tight tabular-nums">
              {split ? <>{formatLakh(split.result.min)} <span className="text-muted">–</span> {formatLakh(split.result.max)}</> : MASK}
            </p>

            <dl className="mt-3 divide-y divide-line rounded-[6px] bg-sand/70 px-3 text-[13px]">
              {(split ? split.parts.map((p) => ({ k: p.label, v: `${formatLakh(p.min)} – ${formatLakh(p.max)}` })) : lockedRows.map((k) => ({ k, v: MASK }))).map((row) => (
                <div key={row.k} className="flex items-center justify-between gap-3 py-1.5">
                  <dt className="text-muted">{row.k}</dt>
                  <dd className="font-semibold tabular-nums">{row.v}</dd>
                </div>
              ))}
            </dl>

            {split && (
              <>
                {expanded && (
                  <ul id={`pkg-${id}-details`} className="mt-3 space-y-1.5 border-t border-line pt-3 text-[13px]">
                    {split.result.lines.filter((l) => l.max > 0).map((l) => (
                      <li key={l.id} className="flex justify-between gap-3">
                        <span className="text-muted">{l.label}{l.quantity ? ` ×${l.quantity}` : ''}</span>
                        <span className="whitespace-nowrap tabular-nums">{formatLakh(l.min)} – {formatLakh(l.max)}</span>
                      </li>
                    ))}
                    <li className="pt-1 text-[12px] text-muted">{f.description}</li>
                  </ul>
                )}
                <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setOpen(expanded ? null : id)}
                    aria-expanded={expanded}
                    aria-controls={`pkg-${id}-details`}
                    className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-accent-ink hover:underline"
                  >
                    {expanded ? 'Hide details' : 'View details'} <ChevronDown className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')} aria-hidden />
                  </button>
                  {chosen ? (
                    <p className="flex h-9 items-center rounded-[6px] bg-accent-soft/50 px-3 text-[13px] font-semibold text-accent-ink">Selected</p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onChoose?.(id)}
                      className="flex h-9 items-center justify-center rounded-[6px] border border-accent px-3.5 text-[13px] font-semibold text-accent-ink transition-colors hover:bg-accent hover:text-white"
                    >
                      Choose {f.label}
                    </button>
                  )}
                </div>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** "What's included: … EDIT" bar above the packages. */
export function IncludedBar({ input, onEdit }: { input: EstimatorInput; onEdit?: () => void }) {
  const cfg = input.configuration ? PRICING.configurations[input.configuration].label : '';
  const home = `${input.propertyType ? PRICING.propertyTypes[input.propertyType].label : ''} · ${cfg}`;
  const rooms = input.spaces.map((s) => PRICING.spaces[s].label);
  const extras = input.features.map((f) => PRICING.features[f].label);
  return (
    <div className="flex flex-col gap-2 rounded-[8px] border border-line bg-white px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-[13.5px] leading-snug">
        <strong className="text-accent-ink">What's included:</strong> {home}
        {rooms.length > 0 && <> · {rooms.join(', ')}</>}
        {extras.length > 0 && <> · Extras: {extras.join(', ')}</>}
        
      </p>
      {onEdit && (
        <button type="button" onClick={onEdit} className="inline-flex shrink-0 items-center gap-1.5 self-start text-[13px] font-bold uppercase tracking-[0.08em] text-accent-ink hover:underline sm:self-center">
          <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit
        </button>
      )}
    </div>
  );
}

/** Highlights drawn from the Signature description in pricing.ts. */
const SIGNATURE_POINTS = ['Designer-led', 'Fully bespoke', 'Priced on your design'];

/** "Metaspaces Signature" feature banner under the three packages: the top tier, shown as a starting price. */
export function SignatureStrip({ input }: { input: EstimatorInput }) {
  const sig = PRICING.signature;
  const home = [input.configuration && PRICING.configurations[input.configuration].label, input.propertyType && PRICING.propertyTypes[input.propertyType].label.toLowerCase()].filter(Boolean).join(' ');
  const message = `Hi Metaspaces, I used the Interior Price Estimator and I'm interested in Metaspaces ${sig.label} (${formatLakh(sig.from)} onwards)${home ? ` for my ${home}` : ''}. Could we discuss?`;
  return (
    <section aria-labelledby="signature-title" className="relative overflow-hidden rounded-[12px] bg-umber text-canvas">
      <div className="absolute inset-y-0 right-0 hidden w-[42%] md:block">
        <Picture image="ceiling-chandelier-living" alt="" sizes="(min-width: 768px) 420px, 0px" fill />
        <div className="absolute inset-0 bg-gradient-to-r from-umber via-umber/55 to-transparent" />
      </div>
      <div className="relative flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between md:gap-8 md:px-8 md:py-6">
        <div className="min-w-0 md:max-w-[600px]">
          <p className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.16em] text-accent-soft">
            <Crown className="h-4 w-4" aria-hidden /> Looking for more?
          </p>
          <h3 id="signature-title" className="mt-1.5 font-display text-[clamp(1.35rem,1.1rem+1vw,1.75rem)] font-semibold leading-tight text-canvas">
            Metaspaces {sig.label} <span className="block whitespace-nowrap text-accent-soft md:inline"><span className="hidden md:inline">· </span>{formatLakh(sig.from)} onwards</span>
          </h3>
          <p className="mt-1 text-[14px] leading-snug text-canvas/75">{sig.description}</p>
          <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-semibold text-canvas/90">
            {SIGNATURE_POINTS.map((t) => (
              <li key={t} className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-accent-soft" aria-hidden />{t}</li>
            ))}
          </ul>
        </div>
        <a
          href={whatsappUrl(message)}
          target="_blank"
          rel="noopener noreferrer"
          data-placement="estimator-signature"
          onClick={() => track('signature_enquiry_click', { configuration: input.configuration, property: input.propertyType })}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[6px] bg-accent px-6 md:mr-4 text-[14.5px] font-bold text-white shadow-lift transition-colors hover:bg-accent-ink"
        >
          Enquire about {sig.label} <ArrowRight className="h-4 w-4" aria-hidden />
        </a>
      </div>
    </section>
  );
}
