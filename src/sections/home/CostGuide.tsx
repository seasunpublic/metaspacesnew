import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, CookingPot, Home, LampCeiling, Layers, Ruler, Shirt } from 'lucide-react';
import { getService } from '../../data/services';
import { SITE } from '../../config/site';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Reveal } from '../../components/ui/Reveal';
import { EstimateStartCards } from '../../components/estimator/EstimateStartCards';
import { cn } from '../../utils/cn';

/** Published packages — read from the same data as the service pages, so prices never drift. */
const TABS = [
  { id: 'home', label: 'Full home', icon: Home, service: getService('full-home')! },
  { id: 'kitchen', label: 'Modular kitchen', icon: CookingPot, service: getService('modular-kitchen')! },
] as const;

/** What moves the number — summarised from the cost answers on metaspaces.in. */
const FACTORS = [
  { icon: Home, title: 'Scope of work', text: 'How many rooms, wardrobes and units you include.' },
  { icon: CookingPot, title: 'Kitchen size & layout', text: 'L, U, parallel or island, plus tall and corner storage.' },
  { icon: Layers, title: 'Materials & finish', text: 'Laminate, acrylic, membrane, veneer or lacquered glass.' },
  { icon: LampCeiling, title: 'Ceiling & lighting', text: 'False ceiling area, cove and layered lighting.' },
  { icon: Shirt, title: 'Wardrobe internals', text: 'Sliding or hinged, lofts and accessory fittings.' },
  { icon: Ruler, title: 'Home size', text: 'Carpet area and room dimensions after site measurement.' },
];

/**
 * Homepage interior cost guide: the indicative ranges Metaspaces already publishes,
 * what drives cost, and a route into the room-by-room estimator.
 */
export function CostGuide() {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('home');
  const current = TABS.find((t) => t.id === tab)!;
  const pricing = current.service.pricing!;

  return (
    <section aria-labelledby="cost-title" className="section">
      <div className="shell">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            label="Interior cost guide · Bangalore"
            title={<span id="cost-title">What do home interiors cost in Bangalore?</span>}
            intro="Indicative ranges Metaspaces publishes for its packages. Your final price is itemized after a free consultation and site measurement."
          />
          <Reveal>
            <div role="tablist" aria-label="Choose a cost guide" className="inline-flex rounded-full border border-line bg-white/60 p-1">
              {TABS.map((t) => {
                const on = t.id === tab;
                return (
                  <button
                    key={t.id}
                    role="tab"
                    id={`cost-tab-${t.id}`}
                    aria-selected={on}
                    aria-controls="cost-panel"
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={cn('relative inline-flex items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-[14px] font-semibold transition-colors', on ? 'text-canvas' : 'text-ink hover:text-accent-ink')}
                  >
                    {on && <motion.span layoutId="cost-tab-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                    <t.icon className="relative h-4 w-4" aria-hidden />
                    <span className="relative">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>

        <div id="cost-panel" role="tabpanel" aria-labelledby={`cost-tab-${tab}`} className="mt-12">
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={tab}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-5 md:grid-cols-3"
            >
              {pricing.packages.map((p) => (
                <li key={p.name} className={cn('relative flex flex-col rounded-[6px] border p-7', p.featured ? 'border-ink bg-ink text-canvas shadow-soft' : 'border-line bg-white/60')}>
                  {p.featured && <span className="absolute right-5 top-5 bg-accent px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white">Popular</span>}
                  <p className={cn('font-mono text-label uppercase', p.featured ? 'text-canvas/70' : 'text-muted')}>{p.name}</p>
                  <p className="mt-4 font-display text-[clamp(2.4rem,1.8rem+1.6vw,3.25rem)] leading-none">
                    {p.price}
                    {p.priceNote && <span className={cn('ml-2 font-sans text-[15px]', p.featured ? 'text-canvas/70' : 'text-muted')}>{p.priceNote}</span>}
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5 text-[14.5px]">
                    {p.items.map((it) => (
                      <li key={it} className="flex gap-2.5">
                        <Check className={cn('mt-0.5 h-4 w-4 shrink-0', p.featured ? 'text-accent-soft' : 'text-accent')} aria-hidden />
                        {it}
                      </li>
                    ))}
                  </ul>
                  <Link to={current.service.path} className={cn('mt-7 inline-flex items-center gap-1.5 text-[14px] font-semibold', p.featured ? 'text-accent-soft' : 'text-accent-ink')}>
                    What's included <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </Link>
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
          <p className="mt-5 text-[13px] text-muted">
            {pricing.text} {tab === 'home' && <>Limited-period offer: {SITE.offer.text}</>}
          </p>
        </div>

        {/* What drives cost */}
        <div className="mt-16">
          <h3 className="font-display text-display-sm">What changes your interior cost</h3>
          <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {FACTORS.map((f, i) => (
              <Reveal as="li" key={f.title} delay={(i % 3) * 0.05} className="flex gap-4">
                <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] bg-sand text-accent-ink">
                  <f.icon className="h-[22px] w-[22px]" strokeWidth={1.5} />
                </span>
                <span>
                  <span className="block font-semibold">{f.title}</span>
                  <span className="block text-[14px] leading-snug text-muted">{f.text}</span>
                </span>
              </Reveal>
            ))}
          </ul>
        </div>

        {/* Estimator entry cards (Full home / Kitchen) */}
        <Reveal className="mt-14">
          <div className="rounded-[16px] bg-sand/70 p-6 text-center md:p-10 [&_h3]:mx-auto [&_ul]:mx-auto [&_ul]:max-w-3xl [&_ul]:text-left">
            <EstimateStartCards />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
