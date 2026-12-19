import { Check, Lock, Pencil } from 'lucide-react';
import { PRICING } from '../../config/pricing';
import { ESTIMATOR_FLOW } from '../../config/estimatorFlow';
import { normalizeSpaces, type EstimatorInput } from '../../utils/estimator';
import { DETAILS_STEP, RESULT_STEP, type StepIndex, type UnlockedContact } from '../../hooks/useEstimator';
import { cn } from '../../utils/cn';

/** The visitor's answer for a step, shown under its checklist item once it is done. */
export function stepAnswer(step: number, input: EstimatorInput, unlocked?: UnlockedContact): string | undefined {
  switch (step) {
    case 0:
      return input.propertyType && PRICING.propertyTypes[input.propertyType].label;
    case 1:
      return input.configuration && PRICING.configurations[input.configuration].label.replace('BHK', ' BHK');
    case 2:
      return input.finish && PRICING.finishes[input.finish].label;
    case 3: {
      if (input.spaces.includes('completeHome')) return PRICING.spaces.completeHome.label;
      const s = normalizeSpaces(input.spaces, input.configuration);
      if (!s.length) return undefined;
      const names = s.map((id) => PRICING.spaces[id].label);
      return names.length > 2 ? `${names.slice(0, 2).join(', ')} +${names.length - 2}` : names.join(', ');
    }
    case 4:
      return unlocked?.name;
    default:
      return undefined;
  }
}

interface Props {
  step: StepIndex;
  input: EstimatorInput;
  unlocked?: UnlockedContact;
  canReach: (s: number) => boolean;
  onGoto: (s: StepIndex) => void;
  /** Steps whose answer is complete. */
  isDone: (s: number) => boolean;
}

/**
 * Desktop: a vertical checklist beside the question — each finished step shows a tick,
 * the visitor's answer and an Edit link. Mobile: a slim segmented progress bar plus a
 * row of answer chips that jump back to that step.
 */
export function EstimatorChecklist({ step, input, unlocked, canReach, onGoto, isDone }: Props) {
  const stages = ESTIMATOR_FLOW.stages;
  return (
    <>
      {/* Mobile */}
      <div className="lg:hidden">
        <ol className="flex gap-1" aria-label="Progress">
          {stages.map((s, i) => (
            <li key={s.checklist} className={cn('h-1.5 flex-1 rounded-full', i < step || (i === step && step === RESULT_STEP) ? 'bg-accent' : i === step ? 'bg-gold' : 'bg-sand')}>
              <span className="sr-only">
                {s.checklist}: {i < step ? 'done' : i === step ? 'current step' : 'to do'}
              </span>
            </li>
          ))}
        </ol>
        {step > 0 && step < RESULT_STEP && (
          <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Your answers">
            {stages.slice(0, Math.min(step, DETAILS_STEP)).map((s, i) => {
              const a = stepAnswer(i, input, unlocked);
              if (!a) return null;
              return (
                <li key={s.checklist}>
                  <button
                    type="button"
                    onClick={() => onGoto(i as StepIndex)}
                    className="inline-flex items-center gap-1 rounded-full bg-sand px-2.5 py-1 text-[12px] font-semibold text-accent-ink"
                    aria-label={`${s.checklist}: ${a}. ${ESTIMATOR_FLOW.buttons.edit}`}
                  >
                    <Check className="h-3 w-3" aria-hidden /> {a}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Desktop */}
      <ol className="hidden lg:block" aria-label="Estimate checklist">
        {stages.map((s, i) => {
          const current = i === step;
          const done = i < step || (i === RESULT_STEP && step === RESULT_STEP) || (i !== step && isDone(i) && i < DETAILS_STEP);
          const reachable = !current && canReach(i);
          const answer = done ? stepAnswer(i, input, unlocked) : undefined;
          const locked = i === RESULT_STEP && !unlocked;
          return (
            <li key={s.checklist} className="relative pb-5 pl-10 last:pb-0">
              {i < stages.length - 1 && <span aria-hidden className={cn('absolute left-[13px] top-7 h-[calc(100%-1.5rem)] w-0.5', done ? 'bg-accent' : 'bg-line')} />}
              <span
                aria-hidden
                className={cn(
                  'absolute left-0 top-0 flex h-7 w-7 items-center justify-center rounded-full border-2 text-[12.5px] font-bold',
                  done ? 'border-accent bg-accent text-white' : current ? 'border-gold bg-gold text-umber' : 'border-line bg-white text-muted',
                )}
              >
                {done ? <Check className="h-4 w-4" strokeWidth={3} /> : locked ? <Lock className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <div className="flex min-h-7 items-start justify-between gap-2">
                <div className="pt-0.5">
                  <p className={cn('text-[14.5px] font-semibold leading-tight', current ? 'text-ink' : done ? 'text-ink' : 'text-muted')}>
                    {s.checklist}
                    {current && <span className="sr-only"> (current step)</span>}
                  </p>
                  {answer && <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{answer}</p>}
                </div>
                {done && reachable && i < RESULT_STEP && (i < DETAILS_STEP || !unlocked) && (
                  <button
                    type="button"
                    onClick={() => onGoto(i as StepIndex)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[12.5px] font-semibold text-accent-ink hover:bg-sand"
                    aria-label={`${ESTIMATOR_FLOW.buttons.edit} ${s.checklist}`}
                  >
                    <Pencil className="h-3 w-3" aria-hidden /> {ESTIMATOR_FLOW.buttons.edit}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
