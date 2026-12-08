import { Sparkles } from 'lucide-react';
import { PRICING } from '../../config/pricing';
import type { ImageKey } from '../../data/images';
import type { EstimatorInput } from '../../utils/estimator';
import { Picture } from '../ui/Picture';

const VISUALS: { image: ImageKey; alt: string }[] = [
  { image: 'home-living-dining', alt: 'Open living and dining interior designed by Metaspaces' },
  { image: 'hero-living', alt: 'Living room interior by Metaspaces' },
  { image: 'kitchen-sage-lshape', alt: 'Sage green L-shaped modular kitchen by Metaspaces' },
  { image: 'bedroom-quilted', alt: 'Bedroom with quilted headboard wall by Metaspaces' },
  { image: 'living-feature-wall', alt: 'Living room feature wall with lighting by Metaspaces' },
];

/**
 * Right-hand panel of the estimator card: a project photo for the current step and the
 * visitor's choices so far (HomeLane shows an illustration here; we show real work).
 */
export function StepVisual({ step, input }: { step: number; input: EstimatorInput }) {
  const v = VISUALS[Math.min(step, VISUALS.length - 1)];
  const chips = [
    input.propertyType && PRICING.propertyTypes[input.propertyType].label,
    input.configuration && PRICING.configurations[input.configuration].label + (input.carpetArea ? ` · ${input.carpetArea.toLocaleString('en-IN')} sq ft` : ''),
    input.finish && `${PRICING.finishes[input.finish].label} finish`,
    ...input.spaces.map((s) => PRICING.spaces[s].label),
    ...input.features.map((f) => PRICING.features[f].label),
  ].filter(Boolean) as string[];

  return (
    <div className="flex h-full flex-col gap-5 bg-sand/70 p-6 lg:p-7">
      <Picture image={v.image} alt={v.alt} sizes="(min-width: 1024px) 380px, 0px" className="rounded-[10px]" ratio="4 / 3" />
      <div className="flex-1">
        <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">Your home so far</p>
        {chips.length ? (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Your selections">
            {chips.map((c) => (
              <li key={c} className="rounded-full border border-accent/30 bg-white px-3 py-1 text-[12.5px] font-semibold text-accent-ink">{c}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[13.5px] text-muted">Your choices will appear here as you go.</p>
        )}
      </div>
      <p className="flex items-center justify-center gap-2 border-t border-ink/10 pt-4 text-[13px] font-semibold tracking-[0.04em] text-muted">
        <Sparkles className="h-4 w-4 text-accent" aria-hidden /> Your Vision. Your Home. Metaspaces.
      </p>
    </div>
  );
}
