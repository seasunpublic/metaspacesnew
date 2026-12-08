import { Link } from 'react-router-dom';
import { SERVICES } from '../../data/services';

const ITEMS = [
  ...SERVICES.map((s) => ({ label: s.name, to: s.path })),
  { label: 'False Ceilings & Lighting', to: '/services.html#finishing' },
  { label: 'Pooja & TV Units', to: '/services.html#finishing' },
  { label: 'Interior Price Estimator', to: '/interior-price-estimator.html' },
];

/**
 * Slow, continuous band of services under the hero. Pauses on hover and stops
 * entirely for reduced-motion users. The second copy is hidden from assistive tech.
 */
export function ServicesMarquee() {
  const row = (copy: number) => (
    <ul aria-hidden={copy === 1 || undefined} className="flex shrink-0 items-center">
      {ITEMS.map((it) => (
        <li key={it.label} className="flex items-center">
          <Link
            to={it.to}
            tabIndex={copy === 1 ? -1 : undefined}
            className="whitespace-nowrap px-8 font-display text-[clamp(0.75rem,0.68rem+0.3vw,0.95rem)] font-medium uppercase tracking-[0.28em] text-canvas/80 transition-colors duration-300 hover:text-accent-soft md:px-10"
          >
            {it.label}
          </Link>
          <span aria-hidden className="h-1 w-1 rotate-45 bg-gold" />
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="Our services" className="marquee overflow-hidden border-y border-canvas/10 bg-umber py-3.5 md:py-4">
      <div className="marquee-track flex w-max">
        {row(0)}
        {row(1)}
      </div>
    </section>
  );
}
