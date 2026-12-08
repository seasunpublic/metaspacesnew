import { Link } from 'react-router-dom';
import { Seo } from '../components/seo/Seo';
import { PAGES } from '../data/pages';
import { FINISHING_SERVICES, SERVICES, UNITS_DECOR } from '../data/services';
import { breadcrumbSchema, serviceSchema } from '../utils/seo';
import { PageHero } from '../sections/PageHero';
import { Picture } from '../components/ui/Picture';
import { Reveal, RevealImage } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { FinalCta } from '../sections/FinalCta';
import { EstimatorTeaser } from '../sections/EstimatorTeaser';
import { cn } from '../utils/cn';

const crumbs = [{ name: 'Home', path: '/' }, { name: 'Services', path: PAGES.services.path }];

export default function ServicesPage() {
  const meta = PAGES.services;
  const rows = [...SERVICES.map((s) => ({ ...s, to: s.path })), { name: UNITS_DECOR.title, summary: UNITS_DECOR.text, image: UNITS_DECOR.image, to: '#finishing', slug: 'units' }];
  return (
    <>
      <Seo
        title={meta.title}
        description={meta.description}
        path={meta.path}
        schema={[breadcrumbSchema(crumbs), ...SERVICES.map((s) => serviceSchema({ name: `${s.name} in Bangalore`, serviceType: s.schemaName, description: s.summary, path: s.path }))]}
      />
      <PageHero
        crumbs={crumbs}
        label="Interior design services"
        title="Complete home interior services in Bangalore"
        intro="From a single modular kitchen to a fully finished home, Metaspaces designs and executes every part of your interiors under one accountable team."
      />

      <section className="section" aria-label="Our services">
        <div className="shell space-y-24 md:space-y-32">
          {rows.map((s, i) => (
            <article key={s.slug} className="grid items-center gap-10 lg:grid-cols-12">
              <RevealImage className={cn('lg:col-span-7', i % 2 === 1 && 'lg:order-2 lg:col-start-6')}>
                <Picture image={s.image} alt={`${s.name} design in Bangalore`} sizes="(min-width: 1024px) 58vw, 100vw" ratio="16 / 10" />
              </RevealImage>
              <Reveal className={cn('lg:col-span-4', i % 2 === 1 ? 'lg:order-1 lg:col-start-1' : 'lg:col-start-9')}>
                <p className="font-mono text-label text-accent-ink">{String(i + 1).padStart(2, '0')} / {String(rows.length).padStart(2, '0')}</p>
                <h2 className="mt-4 text-display-md">{s.name}</h2>
                <p className="mt-4 text-[16px] leading-relaxed text-muted">{s.summary}</p>
                {s.to.startsWith('/') ? (
                  <Link to={s.to} className="link-underline mt-6 inline-block text-[15px] font-semibold text-accent-ink">Explore {s.name.toLowerCase()} →</Link>
                ) : (
                  <a href={s.to} className="link-underline mt-6 inline-block text-[15px] font-semibold text-accent-ink">See finishing services →</a>
                )}
              </Reveal>
            </article>
          ))}
        </div>
      </section>

      <section id="finishing" className="section bg-sand" aria-labelledby="finishing-title">
        <div className="shell">
          <SectionHeading label="Ceiling, lighting & decor" title={<span id="finishing-title">Everything a finished home needs</span>} intro="Beyond the headline services, we handle the details that make a home feel complete." />
          <ul className="mt-14 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-[14px]">
            {FINISHING_SERVICES.map((f, i) => (
              <Reveal as="li" key={f.title} delay={(i % 4) * 0.05} className="bg-sand p-7">
                <h3 className="font-sans text-[17px] font-semibold">{f.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{f.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <EstimatorTeaser />
      <FinalCta source="services" title="Book a free consultation with Metaspaces" intro="Share your home details and our design expert will follow up with ideas, space planning and a transparent estimate — no obligation." />
    </>
  );
}
