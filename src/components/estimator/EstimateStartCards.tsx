import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, CookingPot, Sofa } from 'lucide-react';
import { ESTIMATOR_PATH } from '../../data/navigation';
import { cn } from '../../utils/cn';

const CARDS = [
  { id: 'full-home', icon: Sofa, title: 'Full Home Interiors', text: 'Get the estimated price for your full home interiors.' },
  { id: 'kitchen', icon: CookingPot, title: 'Modular Kitchen', text: 'Get costing for your kitchen interiors.' },
] as const;

/**
 * "Get an estimate for your home" — two entry cards into the estimator (HomeLane-style).
 * Each opens the estimator with that space pre-selected (?for=full-home / ?for=kitchen).
 */
export function EstimateStartCards({ className, tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark';
  return (
    <div className={className}>
      <h3 className={cn('font-display text-[clamp(1.5rem,1.2rem+1vw,2rem)] font-semibold leading-tight', dark && 'text-canvas')}>
        Get an estimate for your <span className={dark ? 'text-accent-soft' : 'text-accent'}>home.</span>
      </h3>
      <p className={cn('mt-2 text-[15px]', dark ? 'text-canvas/75' : 'text-muted')}>Calculate the cost of doing up your home interiors now.</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {CARDS.map((c) => (
          <li key={c.id} className="relative flex flex-col overflow-hidden rounded-[12px] border border-line bg-white p-6 text-ink shadow-soft transition-transform duration-300 hover:-translate-y-1">
            <Calculator aria-hidden className="absolute right-5 top-5 h-12 w-12 text-ink/[0.07]" strokeWidth={1.2} />
            <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full bg-sand text-accent-ink">
              <c.icon className="h-6 w-6" strokeWidth={1.5} />
            </span>
            <p className="mt-4 text-[17px] font-bold">{c.title}</p>
            <p className="mt-1 flex-1 text-[14px] leading-snug text-muted">{c.text}</p>
            <Link
              to={`${ESTIMATOR_PATH}?for=${c.id}`}
              data-placement={`estimate-card-${c.id}`}
              className="mt-5 inline-flex h-11 items-center justify-center gap-2 self-start rounded-full bg-accent px-6 text-[14px] font-bold text-white shadow-lift transition-colors after:absolute after:inset-0 hover:bg-accent-ink"
            >
              Get Free Estimate <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
