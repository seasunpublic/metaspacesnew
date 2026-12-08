import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { DECOR_SERVICE, SERVICES } from '../data/services';
import type { ImageKey } from '../data/images';
import { Picture } from '../components/ui/Picture';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal } from '../components/ui/Reveal';
import { cn } from '../utils/cn';

const ITEMS: { name: string; summary: string; image: ImageKey; path: string }[] = [
  ...SERVICES.map((s) => ({ name: s.name, summary: s.summary, image: s.image, path: s.path })),
  DECOR_SERVICE,
];

/**
 * Services as an editorial index rather than a card grid: a typographic list on the
 * left and one large photograph that changes with the hovered/focused service.
 * On mobile it becomes a horizontal photo carousel.
 */
export function ServicesShowcase({ headingAs = 'h2' }: { headingAs?: 'h2' | 'h1' }) {
  const [active, setActive] = useState(0);
  return (
    <section aria-labelledby="services-title" className="section border-t border-line">
      <div className="shell">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading as={headingAs} label="What we design" title={<span id="services-title">Complete home interior solutions, under one roof</span>} />
          <Reveal>
            <Link to="/services.html" className="link-underline text-[15px] font-semibold text-accent-ink">View all services →</Link>
          </Reveal>
        </div>

        {/* Desktop: index + image */}
        <div className="mt-16 hidden gap-12 lg:grid lg:grid-cols-12">
          <ol className="lg:col-span-6">
            {ITEMS.map((s, i) => (
              <li key={s.name} className="border-t border-line last:border-b">
                <Link
                  to={s.path}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-7"
                >
                  <span className={cn('font-mono text-label transition-colors', active === i ? 'text-accent-ink' : 'text-muted')}>{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    <span className={cn('block font-display text-[clamp(1.9rem,1.2rem+1.4vw,2.75rem)] leading-tight transition-colors duration-300', active === i ? 'text-ink' : 'text-ink/55')}>{s.name}</span>
                    <span className={cn('mt-2 block max-w-md text-[15px] leading-relaxed text-muted transition-[opacity,max-height] duration-500', active === i ? 'max-h-24 opacity-100' : 'max-h-0 overflow-hidden opacity-0')}>{s.summary}</span>
                  </span>
                  <ArrowUpRight aria-hidden className={cn('h-6 w-6 transition-all duration-300', active === i ? 'translate-x-0 text-accent opacity-100' : '-translate-x-2 opacity-0')} />
                </Link>
              </li>
            ))}
          </ol>
          <div className="relative lg:col-span-6">
            <div className="sticky top-[calc(var(--header-h)+2rem)] aspect-[4/5] overflow-hidden rounded-[14px]">
              <AnimatePresence initial={false}>
                <motion.div key={ITEMS[active].image} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
                  <Picture image={ITEMS[active].image} alt={`${ITEMS[active].name} by Metaspaces in Bangalore`} sizes="45vw" fill />
                </motion.div>
              </AnimatePresence>
              <p className="absolute bottom-4 left-4 z-10 bg-canvas/90 px-3 py-1.5 font-mono text-label uppercase text-ink rounded-[6px]">Fig. {String(active + 2).padStart(2, '0')} — {ITEMS[active].name}</p>
            </div>
          </div>
        </div>

        {/* Mobile / tablet: horizontal gallery */}
        <ul className="no-scrollbar -mx-[var(--gutter)] mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-2 lg:hidden">
          {ITEMS.map((s) => (
            <li key={s.name} className="w-[78%] shrink-0 snap-start sm:w-[46%]">
              <Link to={s.path} className="group block">
                <Picture image={s.image} alt={`${s.name} by Metaspaces in Bangalore`} sizes="(min-width: 640px) 46vw, 78vw" ratio="4 / 5" />
                <h3 className="mt-4 font-display text-[26px] leading-tight">{s.name}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-muted">{s.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
