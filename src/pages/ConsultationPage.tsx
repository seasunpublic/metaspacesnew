import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Phone } from 'lucide-react';
import { Seo } from '../components/seo/Seo';
import { PAGES } from '../data/pages';
import { CONSULTATION_PROMISES } from '../data/content';
import { LOCATION_OPTIONS } from '../data/locations';
import { SITE } from '../config/site';
import { breadcrumbSchema } from '../utils/seo';
import { telUrl, whatsappUrl } from '../services/whatsapp';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Reveal } from '../components/ui/Reveal';
import { LeadForm } from '../components/forms/LeadForm';
import { WhatsAppIcon } from '../components/ui/WhatsAppIcon';
import { Picture } from '../components/ui/Picture';

const crumbs = [{ name: 'Home', path: '/' }, { name: 'Free Consultation', path: PAGES.consultation.path }];

export default function ConsultationPage() {
  const meta = PAGES.consultation;
  const [params] = useSearchParams();
  // Read ?area= after hydration so the prerendered HTML and first client render match.
  const [area, setArea] = useState<string | null>(null);
  useEffect(() => {
    const a = params.get('area');
    setArea(a && LOCATION_OPTIONS.includes(a) ? a : null);
  }, [params]);
  const defaults = useMemo(() => (area ? { location: area } : undefined), [area]);
  return (
    <>
      <Seo title={meta.title} description={meta.description} path={meta.path} schema={[breadcrumbSchema(crumbs)]} />
      <section className="shell pb-[var(--section-y)] pt-12 md:pt-16">
        <Breadcrumbs items={crumbs} />
        <div className="mt-10 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="label-accent flex items-center gap-3"><span aria-hidden className="h-px w-8 bg-gold" />Free · No obligation</p>
            <h1 className="mt-5 text-display-lg">Book your free consultation</h1>
            <p className="mt-6 max-w-prose text-[17px] leading-relaxed text-muted">
              Tell us about your home and our design expert will follow up with ideas, space planning and a transparent estimate — completely free, no obligation.
            </p>
            <h2 className="mt-12 font-display text-[1.75rem]">A genuinely useful first conversation</h2>
            <ul className="mt-6 space-y-5">
              {CONSULTATION_PROMISES.map((p) => (
                <li key={p.title} className="flex gap-4">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden />
                  <span><span className="block font-semibold">{p.title}</span><span className="text-[15px] text-muted">{p.text}</span></span>
                </li>
              ))}
            </ul>
            <div className="mt-12 border-t border-line pt-8">
              <h3 className="font-sans text-[15px] font-semibold">Prefer to talk now?</h3>
              <p className="text-[15px] text-muted">Reach our design expert directly.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={telUrl} data-placement="consultation-page" className="inline-flex h-12 items-center gap-2 rounded-[8px] border border-ink px-5 text-[14px] font-semibold hover:bg-ink hover:text-canvas"><Phone className="h-4 w-4" aria-hidden />{SITE.phoneDisplay}</a>
                <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" data-placement="consultation-page" className="inline-flex h-12 items-center gap-2 rounded-[8px] border border-line px-5 text-[14px] font-semibold hover:border-ink"><WhatsAppIcon className="h-4 w-4 text-[#1f8f57]" />WhatsApp</a>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <Reveal className="border border-line bg-white/60 p-6 md:p-10 rounded-[14px]">
              <h2 className="text-display-sm">Tell us about your home</h2>
              <p className="mb-8 mt-2 text-[14px] text-muted">We'll respond within one business day.</p>
              <LeadForm formType="consultation" source={area ? `consultation:${area}` : 'consultation-page'} defaults={defaults} key={area ?? 'none'} />
            </Reveal>
            <div className="mt-6 hidden grid-cols-3 gap-4 md:grid">
              {(['kitchen-blush-island', 'living-tv-wall', 'bedroom-quilted'] as const).map((k) => (
                <Picture key={k} image={k} alt="" sizes="18vw" ratio="1 / 1" />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
