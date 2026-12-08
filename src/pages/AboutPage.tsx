import { Check } from 'lucide-react';
import { Seo } from '../components/seo/Seo';
import { PAGES } from '../data/pages';
import { VALUES } from '../data/content';
import { SITE } from '../config/site';
import { breadcrumbSchema, organizationSchema } from '../utils/seo';
import { PageHero } from '../sections/PageHero';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal, RevealImage } from '../components/ui/Reveal';
import { Picture } from '../components/ui/Picture';
import { ProcessSection } from '../sections/ProcessSection';
import { FinalCta } from '../sections/FinalCta';
import { ButtonLink } from '../components/ui/Button';

const crumbs = [{ name: 'Home', path: '/' }, { name: 'About', path: PAGES.about.path }];

export default function AboutPage() {
  const meta = PAGES.about;
  return (
    <>
      <Seo title={meta.title} description={meta.description} path={meta.path} schema={[organizationSchema(), breadcrumbSchema(crumbs)]} />
      <PageHero
        crumbs={crumbs}
        label={`About Metaspaces · A ${SITE.parent} company`}
        title="Designing beautiful homes across Bangalore"
        intro={`Metaspaces is a premium home interior design brand under ${SITE.parent}, helping families across Bangalore turn empty spaces into homes they love.`}
        image="studio-storefront"
        imageAlt="Metaspaces interior design studio in Bangalore"
        figure="Our studio · TC Palya, KR Puram"
      />

      <section className="section" aria-labelledby="about-story">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeading label="Who we are" title={<span id="about-story">A design-led studio with a builder's accountability</span>} />
            <Reveal className="mt-8 space-y-5 text-[17px] leading-relaxed text-muted">
              <p>
                Metaspaces brings together experienced designers, dependable project managers and factory-backed manufacturing to deliver interiors that look premium and last for years. As part of {SITE.parent} — with furniture support through {SITE.furniturePartner} — we control quality from the first sketch to the final installation.
              </p>
              <p>
                We focus on what matters to Bangalore homeowners: practical space planning, honest pricing, durable materials suited to the local climate, and a single team that owns the outcome.
              </p>
            </Reveal>
            <ul className="mt-10 space-y-4">
              {[
                ['Personalized design consultation', 'Every home planned around your family and budget'],
                ['Transparent quotation', 'Itemized pricing with no hidden costs'],
                ['End-to-end execution', 'Design, production and installation under one roof'],
              ].map(([t, d]) => (
                <Reveal as="li" key={t} className="flex gap-4">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden />
                  <span><span className="block font-semibold">{t}</span><span className="text-[15px] text-muted">{d}</span></span>
                </Reveal>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4 self-start lg:col-span-5 lg:col-start-8">
            <RevealImage className="col-span-2"><Picture image="ceiling-chandelier-living" alt="Living room with a designer false ceiling and chandelier by Metaspaces" sizes="(min-width: 1024px) 40vw, 100vw" ratio="16 / 10" /></RevealImage>
            <RevealImage delay={0.1}><Picture image="wardrobe-glass-display" alt="Wardrobe with glass display shelves by Metaspaces" sizes="20vw" ratio="3 / 4" /></RevealImage>
            <RevealImage delay={0.15}><Picture image="bedroom-chandelier" alt="Master bedroom with upholstered headboard by Metaspaces" sizes="20vw" ratio="3 / 4" /></RevealImage>
          </div>
        </div>
      </section>

      <section className="section bg-sand" aria-labelledby="values-title">
        <div className="shell">
          <SectionHeading label="Our values" title={<span id="values-title">Our values</span>} />
          <ul className="mt-14 grid gap-px border border-line bg-line md:grid-cols-2 lg:grid-cols-3 overflow-hidden rounded-[14px]">
            {VALUES.map((v, i) => (
              <Reveal as="li" key={v.title} delay={(i % 3) * 0.06} className="bg-sand p-8">
                <h3 className="text-display-sm">{v.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{v.text}</p>
              </Reveal>
            ))}
          </ul>
          <Reveal className="mt-12 flex flex-wrap gap-3">
            <ButtonLink to="/projects.html" variant="outline" arrow>See our projects</ButtonLink>
            <ButtonLink to="/testimonials.html" variant="ghost">Read testimonials →</ButtonLink>
          </Reveal>
        </div>
      </section>

      <ProcessSection />
      <FinalCta source="about" title="Book a free consultation with Metaspaces" intro="Share your home details and our design expert will follow up with ideas, space planning and a transparent estimate — no obligation." />
    </>
  );
}
