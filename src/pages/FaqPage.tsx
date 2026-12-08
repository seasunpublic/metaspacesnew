import { Seo } from '../components/seo/Seo';
import { PAGES } from '../data/pages';
import { ESTIMATOR_FAQS, FAQS } from '../data/faqs';
import { breadcrumbSchema, faqSchema } from '../utils/seo';
import { PageHero } from '../sections/PageHero';
import { Accordion } from '../components/ui/Accordion';
import { Reveal } from '../components/ui/Reveal';
import { FinalCta } from '../sections/FinalCta';
import { ButtonLink } from '../components/ui/Button';
import { ESTIMATOR_PATH } from '../data/navigation';

const crumbs = [{ name: 'Home', path: '/' }, { name: 'FAQ', path: PAGES.faq.path }];

export default function FaqPage() {
  const meta = PAGES.faq;
  const all = [...FAQS, ...ESTIMATOR_FAQS];
  return (
    <>
      <Seo title={meta.title} description={meta.description} path={meta.path} schema={[faqSchema(all), breadcrumbSchema(crumbs)]} />
      <PageHero
        crumbs={crumbs}
        label="FAQ"
        title="Frequently asked questions"
        intro="Clear, direct answers to the questions Bangalore homeowners ask us most — written for quick reading and voice search."
      />
      <section className="section" aria-label="Questions and answers">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-8">
            <Accordion items={all} />
          </Reveal>
          <aside className="lg:col-span-3 lg:col-start-10">
            <div className="sticky top-[calc(var(--header-h)+2rem)] border border-line bg-sand p-7 rounded-[14px]">
              <p className="label-accent">Still deciding?</p>
              <p className="mt-3 font-display text-[1.75rem] leading-tight">Get an indicative budget for your home in two minutes.</p>
              <ButtonLink to={ESTIMATOR_PATH} className="mt-6 w-full" arrow>Calculate My Interior Cost</ButtonLink>
            </div>
          </aside>
        </div>
      </section>
      <FinalCta source="faq" title="Book a free consultation with Metaspaces" intro="Share your home details and our design expert will follow up with ideas, space planning and a transparent estimate — no obligation." />
    </>
  );
}
