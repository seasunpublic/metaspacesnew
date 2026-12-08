import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { PRICING, type SpaceId } from '../../config/pricing';
import type { EstimatorInput } from '../../utils/estimator';
import { IsoHome, type IsoRoom } from './IsoHome';
import { cn } from '../../utils/cn';

const ROOM_OF: Partial<Record<SpaceId, IsoRoom[]>> = {
  completeHome: ['kitchen', 'living', 'bedrooms'],
  kitchen: ['kitchen'],
  living: ['living'],
  tvUnit: ['living'],
  dining: ['living'],
  poojaUnit: ['living'],
  falseCeiling: ['living'],
  masterBedroom: ['bedrooms'],
  kidsBedroom: ['bedrooms'],
  additionalBedroom: ['bedrooms'],
  wardrobes: ['bedrooms'],
  studyArea: ['bedrooms'],
};

interface StepCardProps {
  input: EstimatorInput;
  /** Left side: the question(s) for this step. */
  children: ReactNode;
  /** The NEXT / GET ESTIMATE button under the card. */
  primary: ReactNode;
  onBack?: () => void;
}

/**
 * HomeLane-style estimator card: options on the left, an illustration on the right,
 * the main button underneath. Same size for every step so nothing jumps or scrolls.
 */
export function StepCard({ input, children, primary, onBack }: StepCardProps) {
  const highlight = Array.from(new Set(input.spaces.flatMap((s) => ROOM_OF[s] ?? [])));
  const chips = [
    input.propertyType && PRICING.propertyTypes[input.propertyType].label,
    input.configuration && PRICING.configurations[input.configuration].label,
    input.finish && PRICING.finishes[input.finish].label,
  ].filter(Boolean) as string[];

  return (
    <>
      <div className="overflow-hidden rounded-[10px] border border-line bg-white shadow-[0_1px_2px_rgba(41,37,31,0.04)] lg:grid lg:min-h-[372px] lg:grid-cols-2">
        <div className="p-4 sm:p-7">{children}</div>
        <div className="relative hidden flex-col items-center justify-between border-l border-line px-6 pb-5 pt-4 lg:flex">
          <IsoHome highlight={highlight} className="h-[250px] w-full max-w-[400px]" />
          {chips.length > 0 && (
            <ul className="absolute left-5 top-4 flex gap-1.5" aria-label="Your selections">
              {chips.map((c) => <li key={c} className="rounded-full bg-sand px-2.5 py-0.5 text-[11.5px] font-semibold text-accent-ink">{c}</li>)}
            </ul>
          )}
          <p className="text-[15px] tracking-[0.06em] text-muted/60">Your Vision. Your Home. Metaspaces.</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-5">
        {primary}
        {onBack && (
          <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-[14px] font-semibold text-accent-ink hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Back
          </button>
        )}
      </div>
    </>
  );
}

export const primaryBtn = cn(
  'inline-flex h-12 min-w-[150px] items-center justify-center gap-2 rounded-[6px] bg-accent px-8 text-[15px] font-bold uppercase tracking-[0.06em] text-white transition-colors hover:bg-accent-ink disabled:opacity-70',
);
