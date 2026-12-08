import { STRENGTHS } from '../data/content';
import { SITE } from '../config/site';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal } from '../components/ui/Reveal';
import { Picture } from '../components/ui/Picture';

/** Why Metaspaces — verified strengths and the Seasun Group / Radian Ergo association. */
export function WhySection() {
  return (
    <section aria-labelledby="why-title" className="section bg-sand">
      <div className="shell grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading label="Why Metaspaces" title={<span id="why-title">Premium design, backed by real accountability</span>} />
          <Reveal delay={0.1} className="mt-10">
            <div className="flex items-center gap-5 border-t border-ink/20 pt-6">
              <Picture image="studio-storefront" alt="Metaspaces interior design studio storefront in TC Palya, Bangalore" sizes="120px" ratio="1 / 1" className="w-24 shrink-0" />
              <p className="text-[15px] leading-relaxed text-muted">
                A <strong className="font-semibold text-ink">{SITE.parent}</strong> company, with factory-backed furniture support through <strong className="font-semibold text-ink">{SITE.furniturePartner}</strong>. Visit our studio in TC Palya, KR Puram.
              </p>
            </div>
          </Reveal>
        </div>
        <ul className="grid gap-px self-start border border-line bg-line sm:grid-cols-2 lg:col-span-7 overflow-hidden rounded-[14px]">
          {STRENGTHS.map((s, i) => (
            <Reveal as="li" key={s.title} delay={(i % 2) * 0.08} className="bg-sand p-7">
              <h3 className="font-sans text-[17px] font-semibold">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
