import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ESTIMATOR_FLOW } from '../../config/estimatorFlow';
import { whatsappUrl } from '../../services/whatsapp';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { cn } from '../../utils/cn';

interface StepCardProps {
  /** The step checklist (desktop sidebar / mobile progress + answer chips). */
  checklist: ReactNode;
  /** The question(s) for this step. */
  children: ReactNode;
  /** The NEXT / SHOW MY ESTIMATE button under the card. */
  primary?: ReactNode;
  onBack?: () => void;
  /** Small line under the button (e.g. "Free, no obligation"). */
  footnote?: ReactNode;
}

/**
 * Estimator card: the checklist of steps on the left (ticks, answers, Edit links) and the
 * current question on the right. Same height for every step so nothing jumps or scrolls.
 */
export function StepCard({ checklist, children, primary, onBack, footnote }: StepCardProps) {
  return (
    <>
      <div className="overflow-hidden rounded-[14px] border border-line bg-white shadow-[0_1px_2px_rgba(41,37,31,0.04)] lg:grid lg:min-h-[392px] lg:grid-cols-[250px_1fr]">
        <div className="border-b border-line px-4 pb-3 pt-4 sm:px-7 lg:border-b-0 lg:border-r lg:bg-canvas/60 lg:px-6 lg:py-7">{checklist}</div>
        <div className="p-4 sm:p-7">{children}</div>
      </div>
      {(primary || onBack) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          {primary}
          {onBack && (
            <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-[14px] font-semibold text-accent-ink hover:underline">
              <ArrowLeft className="h-4 w-4" aria-hidden /> {ESTIMATOR_FLOW.buttons.back}
            </button>
          )}
          <WhatsAppNudge className="ml-auto hidden sm:inline-flex" />
        </div>
      )}
      {footnote && <p className="mt-2.5 text-[12.5px] text-muted">{footnote}</p>}
      <WhatsAppNudge className="mt-3 sm:hidden" />
    </>
  );
}

/** "Prefer to talk? WhatsApp us" — for visitors who won't fill a form. Tracked as whatsapp_click. */
export function WhatsAppNudge({ className }: { className?: string }) {
  return (
    <p className={cn('inline-flex items-center gap-1.5 text-[13.5px] text-muted', className)}>
      {ESTIMATOR_FLOW.whatsappPrompt}
      <a
        href={whatsappUrl(ESTIMATOR_FLOW.whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        data-placement="estimator-step"
        className="inline-flex items-center gap-1 font-bold text-[#187247] hover:underline"
      >
        <WhatsAppIcon className="h-4 w-4" /> {ESTIMATOR_FLOW.whatsappLabel}
      </a>
    </p>
  );
}

/** Question heading + helper line for a step, from src/config/estimatorFlow.ts. */
export function StepQuestion({ step, as = 'legend' }: { step: number; as?: 'legend' | 'h2' }) {
  const s = ESTIMATOR_FLOW.stages[step];
  const Tag = as;
  return (
    <>
      <Tag className="text-[18px] font-semibold leading-tight text-ink sm:text-[20px]">{s.question}</Tag>
      {s.hint && <p className="mb-4 mt-1 text-[13.5px] text-muted">{s.hint}</p>}
    </>
  );
}

export const primaryBtn = cn(
  'inline-flex h-12 min-w-[150px] items-center justify-center gap-2 rounded-[8px] bg-gold px-8 text-[15px] font-bold uppercase tracking-[0.06em] text-umber transition-colors hover:bg-gold-ink disabled:opacity-70',
);
