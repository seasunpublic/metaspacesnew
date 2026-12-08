import { Check } from 'lucide-react';
import { Picture } from '../../components/ui/Picture';
import { Reveal, RevealImage } from '../../components/ui/Reveal';
import { ButtonLink } from '../../components/ui/Button';
import { KITCHEN_HIGHLIGHTS } from '../../data/content';
import { DimensionRule } from '../../components/ui/DimensionRule';

/** "Modular kitchens built for how Bangalore cooks" — preserved homepage section. */
export function KitchenSpotlight() {
  return (
    <section aria-labelledby="kitchen-title" className="bg-sand">
      <div className="shell grid items-center gap-12 py-[var(--section-y)] lg:grid-cols-12">
        <div className="relative lg:col-span-5">
          <RevealImage>
            <Picture image="kitchen-plum-island" alt="Premium modular kitchen with a plum island and quartz counter by Metaspaces in Bangalore" sizes="(min-width: 1024px) 38vw, 100vw" ratio="4 / 5" />
          </RevealImage>
          <DimensionRule label="Work triangle" className="mt-4" />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <Reveal>
            <p className="label mb-5 flex items-center gap-3"><span aria-hidden className="h-px w-8 bg-gold" />Modular kitchens</p>
            <h2 id="kitchen-title" className="text-display-lg">Modular kitchens built for how Bangalore cooks</h2>
            <p className="mt-6 max-w-prose text-[17px] leading-relaxed text-muted">
              From compact apartment kitchens to spacious villa layouts, we design ergonomic work triangles, tall units and clever corner solutions — with finishes that handle daily Indian cooking.
            </p>
          </Reveal>
          <ul className="mt-10 divide-y divide-line border-y border-line">
            {KITCHEN_HIGHLIGHTS.map((h, i) => (
              <Reveal as="li" key={h.title} delay={i * 0.06} className="flex gap-4 py-5">
                <Check aria-hidden className="mt-1 h-5 w-5 shrink-0 text-accent" />
                <div>
                  <p className="font-semibold">{h.title}</p>
                  <p className="text-[15px] text-muted">{h.text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
          <Reveal className="mt-10 flex flex-wrap gap-3">
            <ButtonLink to="/modular-kitchen.html" arrow>Explore modular kitchens</ButtonLink>
            <ButtonLink to="/interior-price-estimator.html" variant="outline">Get an estimate</ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
