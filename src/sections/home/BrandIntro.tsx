import { Link } from 'react-router-dom';
import { Picture } from '../../components/ui/Picture';
import { Reveal, RevealImage } from '../../components/ui/Reveal';
import { SITE } from '../../config/site';
import { ESTIMATOR_PATH } from '../../data/navigation';

/** "Premium Home Interiors, Tailored to You" — brand introduction with the existing positioning copy. */
export function BrandIntro() {
  return (
    <section aria-labelledby="intro-title" className="section">
      <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6 lg:pr-8">
          <Reveal>
            <p className="label mb-5 flex items-center gap-3"><span aria-hidden className="h-px w-8 bg-gold" />Designed around your lifestyle</p>
            <h2 id="intro-title" className="text-display-lg">Premium Home Interiors, <em className="not-italic text-accent-ink">Tailored to You.</em></h2>
          </Reveal>
          <Reveal delay={0.1} className="mt-8 space-y-5 text-[17px] leading-relaxed text-muted">
            <p>
              Metaspaces is a premium home interior design brand under {SITE.parent}, helping families across Bangalore turn empty spaces into homes they love.
            </p>
            <p>
              Design consultation, space planning, modular kitchen, wardrobes, living and bedroom interiors, pooja units, TV units, false ceiling, lighting and furniture — designed and executed by one accountable team.
            </p>
          </Reveal>
          <Reveal delay={0.15} className="mt-10 grid grid-cols-3 border-y border-line">
            {[
              ['Free', 'design consultation'],
              [SITE.timeline.replace(' to ', '–'), 'typical delivery after sign-off'],
              ['1 team', 'from design to handover'],
            ].map(([k, v]) => (
              <div key={v} className="border-r border-line py-6 pr-4 last:border-r-0 [&:not(:first-child)]:pl-4">
                <p className="font-display text-[clamp(1.5rem,1rem+1.5vw,2.25rem)] leading-none">{k}</p>
                <p className="mt-2 text-[13px] leading-snug text-muted">{v}</p>
              </div>
            ))}
          </Reveal>
        </div>

        <div className="relative lg:col-span-6">
          <RevealImage className="crop-marks ml-auto w-[88%]">
            <Picture image="hero-kitchen" alt="Grey and oak modular kitchen with an island cooktop and open shelving by Metaspaces" sizes="(min-width: 1024px) 44vw, 88vw" ratio="4 / 5" />
          </RevealImage>
          <Reveal delay={0.2} className="absolute -bottom-8 left-0 w-[52%] rounded-[20px] border-[10px] border-canvas bg-canvas shadow-soft md:w-[44%] [&_picture]:rounded-[10px] [&>div]:rounded-[10px]">
            <Picture image="kitchen-sage-lshape" alt="Sage green L-shaped modular kitchen with black countertop" sizes="(min-width: 1024px) 22vw, 50vw" ratio="1 / 1" />
          </Reveal>
        </div>
      </div>

      <div className="shell mt-24">
        <Reveal className="flex flex-col items-start justify-between gap-6 border border-line bg-sand px-6 py-7 md:flex-row md:items-center md:px-10 rounded-[14px]">
          <div>
            <p className="label-accent">{SITE.offer.label}</p>
            <p className="mt-2 font-display text-[clamp(1.6rem,1.2rem+1.4vw,2.4rem)] leading-tight">{SITE.offer.text}</p>
            <p className="mt-2 text-[13px] text-muted">{SITE.offer.footnote}</p>
          </div>
          <Link to={ESTIMATOR_PATH} className="link-underline shrink-0 text-[15px] font-semibold text-accent-ink">
            Get Interior Estimate →
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
