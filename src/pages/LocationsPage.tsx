import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { Seo } from '../components/seo/Seo';
import { PAGES } from '../data/pages';
import { FEATURED_LOCALITIES, MORE_LOCALITIES, localityAnchor } from '../data/locations';
import { SERVICES } from '../data/services';
import { SITE } from '../config/site';
import { breadcrumbSchema, businessSchema } from '../utils/seo';
import { PageHero } from '../sections/PageHero';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal } from '../components/ui/Reveal';
import { FinalCta } from '../sections/FinalCta';
import { CONSULTATION_PATH } from '../data/navigation';

const crumbs = [{ name: 'Home', path: '/' }, { name: 'Locations', path: PAGES.locations.path }];

/**
 * One substantial location page (as on the live site) instead of dozens of thin
 * near-duplicate locality pages. Every locality has an anchor for deep links.
 */
export default function LocationsPage() {
  const meta = PAGES.locations;
  return (
    <>
      <Seo title={meta.title} description={meta.description} path={meta.path} schema={[businessSchema(), breadcrumbSchema(crumbs)]} />
      <PageHero
        crumbs={crumbs}
        label="Bangalore locations"
        title="Interior designers across Bangalore"
        intro="Wherever you are in Bangalore, Metaspaces designs and delivers premium home interiors with local know-how and a single accountable team."
        image="hero-bedroom-walnut"
        imageAlt="Walnut-panelled master bedroom designed by Metaspaces in Bangalore"
        figure={`${FEATURED_LOCALITIES.length + MORE_LOCALITIES.length} localities served`}
      />

      <section className="section" aria-labelledby="neighbourhoods-title">
        <div className="shell">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading size="md" label="20+ localities served city-wide" title={<span id="neighbourhoods-title">Home interiors, tailored to your neighbourhood</span>} intro="Tap your area to book a free consultation with a Metaspaces design expert." />
              <Reveal className="mt-8 flex gap-3 border-t border-line pt-6 text-[15px] text-muted">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <span>
                  Our studio: {SITE.address.short}.{' '}
                  <a href={SITE.mapUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent-ink underline-offset-2 hover:underline">Directions</a>
                </span>
              </Reveal>
            </div>
            <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:col-span-8 overflow-hidden rounded-[14px]">
              {FEATURED_LOCALITIES.map((l) => (
                <li key={l.name} id={localityAnchor(l.name)} className="scroll-mt-[calc(var(--header-h)+1rem)] bg-canvas target:bg-accent-soft/40">
                  <Link to={`${CONSULTATION_PATH}?area=${encodeURIComponent(l.name)}`} className="group block h-full p-6 transition-colors hover:bg-white">
                    <h3 className="flex items-center justify-between font-display text-[26px] leading-tight group-hover:text-accent-ink">
                      {l.name}
                      <span aria-hidden className="font-sans text-base text-muted transition-transform group-hover:translate-x-1">→</span>
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-muted">{l.note}</p>
                    <span className="sr-only">Book a free consultation in {l.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section bg-sand" aria-labelledby="more-areas-title">
        <div className="shell grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading size="md" label="More areas" title={<span id="more-areas-title">Also serving</span>} intro="Home interiors in each of these Bangalore areas — design consultation, modular kitchens, wardrobes and full execution." />
          </div>
          <Reveal className="lg:col-span-8">
            <ul className="grid grid-cols-2 border-t border-line sm:grid-cols-3 md:grid-cols-4">
              {MORE_LOCALITIES.map((name) => (
                <li key={name} id={localityAnchor(name)} className="scroll-mt-[calc(var(--header-h)+1rem)] border-b border-line target:bg-accent-soft/40">
                  <Link to={`${CONSULTATION_PATH}?area=${encodeURIComponent(name)}`} className="block py-3.5 pr-3 text-[15px] font-medium hover:text-accent-ink">{name}</Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section" aria-labelledby="loc-services-title">
        <div className="shell">
          <SectionHeading size="md" label="Services in every locality" title={<span id="loc-services-title">What we deliver across Bangalore</span>} />
          <ul className="mt-12 grid gap-x-10 border-t border-line md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <li key={s.slug} className="border-b border-line">
                <Link to={s.path} className="group block py-6">
                  <span className="block font-display text-[26px] group-hover:text-accent-ink">{s.name} in Bangalore</span>
                  <span className="mt-1 block text-[14px] text-muted">{s.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta source="locations" title="Book a free consultation with Metaspaces" intro="Share your home details and our design expert will follow up with ideas, space planning and a transparent estimate — no obligation." />
    </>
  );
}
