import { Check } from 'lucide-react';
import { Seo } from '../components/seo/Seo';
import { PAGES, type PageKey } from '../data/pages';
import { SERVICES, getService } from '../data/services';
import { PROJECTS } from '../data/projects';
import { FAQS } from '../data/faqs';
import { breadcrumbSchema, serviceSchema } from '../utils/seo';
import { srcSet } from '../data/images';
import { serviceWhatsappMessage } from '../services/whatsapp';
import { PageHero } from '../sections/PageHero';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal } from '../components/ui/Reveal';
import { Picture } from '../components/ui/Picture';
import { ButtonLink } from '../components/ui/Button';
import { ProjectCard } from '../components/ProjectCard';
import { ProcessSection } from '../sections/ProcessSection';
import { FaqSection } from '../sections/FaqSection';
import { FinalCta } from '../sections/FinalCta';
import { CONSULTATION_PATH, ESTIMATOR_PATH } from '../data/navigation';
import { Link } from 'react-router-dom';
import { scrollToTarget } from '../services/smoothScroll';
import { cn } from '../utils/cn';

/** Relevant FAQs per service (indexes into FAQS). */
const SERVICE_FAQS: Record<string, number[]> = {
  'modular-kitchen': [3, 8, 9, 6],
  wardrobes: [8, 9, 6, 7],
  'living-room': [4, 8, 6, 7],
  bedroom: [8, 9, 6, 7],
  'full-home': [1, 2, 4, 6],
};

export default function ServicePage({ slug }: { slug: string }) {
  const s = getService(slug)!;
  const meta = PAGES[slug as PageKey];
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: PAGES.services.path },
    { name: s.name, path: s.path },
  ];
  const related = PROJECTS.filter((p) => p.category === s.relatedProjectCategory).slice(0, 3);
  const projects = related.length >= 2 ? related : PROJECTS.slice(0, 3);
  const faqs = (SERVICE_FAQS[slug] ?? [0, 6, 7]).map((i) => FAQS[i]);
  const others = SERVICES.filter((x) => x.slug !== slug);
  const heroSizes = '(min-width: 1024px) 50vw, 100vw';

  return (
    <>
      <Seo
        title={meta.title}
        description={meta.description}
        path={meta.path}
        preloadImage={{ srcSet: srcSet(s.heroImage), sizes: heroSizes }}
        schema={[serviceSchema({ name: `${s.name} in Bangalore`, serviceType: s.schemaName, description: meta.description, path: s.path }), breadcrumbSchema(crumbs)]}
      />
      <PageHero
        crumbs={crumbs}
        label={s.name}
        title={s.h1}
        intro={s.intro}
        image={s.heroImage}
        imageAlt={`${s.name} by Metaspaces in Bangalore`}
        figure={`${s.shortName} · Bangalore`}
        actions={
          <>
            <ButtonLink to="#enquire" size="lg" arrow onClick={(e) => { e.preventDefault(); const el = document.getElementById('enquire'); if (el) scrollToTarget(el, { offset: 0 }); }}>
              Get a free {s.shortName.toLowerCase().replace(/s$/, '')} quote
            </ButtonLink>
            <ButtonLink to={ESTIMATOR_PATH} size="lg" variant="outline">Estimate the cost</ButtonLink>
          </>
        }
      />

      <section className="section" aria-labelledby="detail-title">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading label={`Why our ${s.shortName.toLowerCase()}`} title={<span id="detail-title">{s.detailHeading}</span>} intro={s.detailText} />
          </div>
          <ul className="grid gap-px self-start border border-line bg-line sm:grid-cols-2 lg:col-span-7 overflow-hidden rounded-[14px]">
            {s.features.map((f, i) => (
              <Reveal as="li" key={f.title} delay={(i % 2) * 0.06} className="flex gap-4 bg-canvas p-7">
                <Check className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden />
                <span>
                  <span className="block font-semibold">{f.title}</span>
                  <span className="mt-1 block text-[15px] leading-relaxed text-muted">{f.text}</span>
                </span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-sand" aria-labelledby="variants-title">
        <div className="shell">
          <SectionHeading label="Options" title={<span id="variants-title">{s.variantsHeading}</span>} />
          <ul className={cn('mt-14 grid gap-8', s.variants.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3')}>
            {s.variants.map((v, i) => (
              <Reveal as="li" key={v.title} delay={i * 0.06}>
                {v.image && <Picture image={v.image} alt={`${v.title} — ${s.name.toLowerCase()} by Metaspaces`} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" ratio="4 / 5" />}
                <h3 className="mt-5 text-display-sm">{v.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{v.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {s.pricing && (
        <section className="section" aria-labelledby="pricing-title">
          <div className="shell">
            <SectionHeading align="center" label={s.pricing.eyebrow} title={<span id="pricing-title">{s.pricing.heading}</span>} intro={s.pricing.text} />
            <ul className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-3">
              {s.pricing.packages.map((p, i) => (
                <Reveal as="li" key={p.name} delay={i * 0.08} className={cn('flex flex-col border p-8', p.featured ? 'border-ink bg-ink text-canvas' : 'border-line bg-white/50')}>
                  <h3 className={cn('font-sans text-[15px] font-semibold uppercase tracking-[0.08em]', p.featured && 'text-canvas')}>{p.name}</h3>
                  <p className="mt-5 font-display text-[3rem] leading-none">
                    {p.price}
                    {p.priceNote && <span className={cn('ml-2 font-sans text-[15px]', p.featured ? 'text-canvas/70' : 'text-muted')}>{p.priceNote}</span>}
                  </p>
                  <ul className="mt-7 flex-1 space-y-3 text-[15px]">
                    {p.items.map((it) => (
                      <li key={it} className="flex gap-3"><Check className={cn('mt-1 h-4 w-4 shrink-0', p.featured ? 'text-accent-soft' : 'text-accent')} aria-hidden />{it}</li>
                    ))}
                  </ul>
                  <ButtonLink to={ESTIMATOR_PATH} variant={p.featured ? 'primary' : 'outline'} className="mt-8 w-full">Get estimate</ButtonLink>
                </Reveal>
              ))}
            </ul>
            <p className="mt-8 text-center text-[13px] text-muted">Indicative ranges published by Metaspaces. Your final quote is itemized after a free consultation and site measurement.</p>
          </div>
        </section>
      )}

      <section className={cn('section', !s.pricing ? '' : 'border-t border-line')} aria-labelledby="related-title">
        <div className="shell">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading size="md" label="Recent work" title={<span id="related-title">{s.name} projects in Bangalore</span>} />
            <ButtonLink to="/projects.html" variant="outline" arrow className="self-start">All projects</ButtonLink>
          </div>
          <ul className="grid gap-8 md:grid-cols-3">
            {projects.map((p) => (
              <li key={p.slug}><ProjectCard project={p} sizes="(min-width: 768px) 33vw, 100vw" /></li>
            ))}
          </ul>
        </div>
      </section>

      <ProcessSection />
      <FaqSection faqs={faqs} title={`${s.name}: common questions`} />

      <div id="enquire" className="scroll-mt-[var(--header-h)]">
        <FinalCta
          source={`service:${s.slug}`}
          formType="service"
          defaults={{ service: s.enquiryService }}
          whatsappMessage={serviceWhatsappMessage(s.name)}
          title={`Planning ${s.name.toLowerCase()}? Let's talk.`}
          intro="Share your home details and our design expert will follow up with ideas, space planning and a transparent estimate — no obligation."
        />
      </div>

      <nav aria-label="Other services" className="border-t border-line bg-canvas">
        <div className="shell flex flex-wrap items-center gap-x-8 gap-y-3 py-8 text-[15px]">
          <span className="label">Other services</span>
          {others.map((o) => (
            <Link key={o.slug} to={o.path} className="link-underline font-medium hover:text-accent-ink">{o.name}</Link>
          ))}
          <Link to={CONSULTATION_PATH} className="link-underline font-medium text-accent-ink">Free consultation</Link>
        </div>
      </nav>
    </>
  );
}
