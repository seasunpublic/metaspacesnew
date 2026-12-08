import { Check, Phone } from 'lucide-react';
import { CTA_PROMISES } from '../data/content';
import { LeadForm, type LeadFormProps } from '../components/forms/LeadForm';
import { Reveal } from '../components/ui/Reveal';
import { SITE } from '../config/site';
import { telUrl } from '../services/whatsapp';

interface FinalCtaProps {
  source: string;
  title?: string;
  intro?: string;
  formType?: LeadFormProps['formType'];
  defaults?: LeadFormProps['defaults'];
  whatsappMessage?: string;
}

/** "Let's design a home you'll love" — closing enquiry section with the consultation form. */
export function FinalCta({
  source,
  title = "Let's Design a Home You'll Love.",
  intro = 'Tell us a little about your home. Our design expert will reach out with ideas, space planning and a transparent estimate — no obligation.',
  formType = 'consultation',
  defaults,
  whatsappMessage,
}: FinalCtaProps) {
  return (
    <section aria-labelledby={`cta-${source}`} className="bg-umber text-canvas">
      <div className="shell grid gap-14 py-[var(--section-y)] lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="flex items-center gap-3 font-mono text-label uppercase text-accent-soft"><span aria-hidden className="h-px w-8 bg-gold" />Free consultation</p>
            <h2 id={`cta-${source}`} className="mt-5 text-display-lg text-canvas">{title}</h2>
            <p className="mt-6 max-w-prose text-[17px] leading-relaxed text-canvas/75">{intro}</p>
          </Reveal>
          <ul className="mt-10 space-y-5">
            {CTA_PROMISES.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 0.06} className="flex gap-4">
                <Check className="mt-1 h-5 w-5 shrink-0 text-accent-soft" aria-hidden />
                <span>
                  <span className="block font-semibold text-canvas">{p.title}</span>
                  <span className="block text-[15px] text-canvas/70">{p.text}</span>
                </span>
              </Reveal>
            ))}
          </ul>
          <Reveal className="mt-10">
            <a href={telUrl} data-placement={`${source}-cta`} className="inline-flex items-center gap-3 text-[18px] font-semibold text-canvas hover:text-accent-soft">
              <Phone className="h-5 w-5" aria-hidden /> Call {SITE.phoneDisplay}
            </a>
            <p className="mt-1 text-[13px] text-canvas/60">{SITE.hours.label}</p>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="lg:col-span-7">
          <div className="border border-canvas/15 bg-canvas/[0.04] p-6 md:p-10 rounded-[14px]">
            <h3 className="mb-2 text-display-sm text-canvas">Book your free consultation</h3>
            <p className="mb-8 text-[14px] text-canvas/65">We'll respond within one business day.</p>
            <LeadForm formType={formType} source={source} tone="dark" defaults={defaults} whatsappMessage={whatsappMessage} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
