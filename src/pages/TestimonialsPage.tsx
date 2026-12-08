import { Star } from 'lucide-react';
import { Seo } from '../components/seo/Seo';
import { PAGES } from '../data/pages';
import { TESTIMONIALS, VIDEO_TESTIMONIALS } from '../data/content';
import { SITE } from '../config/site';
import { breadcrumbSchema } from '../utils/seo';
import { bestUrl } from '../data/images';
import { asset } from '../utils/paths';
import { PageHero } from '../sections/PageHero';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal } from '../components/ui/Reveal';
import { FinalCta } from '../sections/FinalCta';

const crumbs = [{ name: 'Home', path: '/' }, { name: 'Testimonials', path: PAGES.testimonials.path }];
const GOOGLE_REVIEWS_URL = SITE.mapUrl;

export default function TestimonialsPage() {
  const meta = PAGES.testimonials;
  return (
    <>
      <Seo title={meta.title} description={meta.description} path={meta.path} schema={[breadcrumbSchema(crumbs)]} />
      <PageHero
        crumbs={crumbs}
        label="Testimonials"
        title="What Bangalore families say about Metaspaces"
        intro="Real words from homeowners across Bangalore whose homes we designed, built and handed over — kitchens, wardrobes and complete interiors."
      />

      <section className="section" aria-labelledby="reviews-title">
        <div className="shell">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading size="md" label="Google reviews" title={<span id="reviews-title">Reviews from across Bangalore</span>} />
            <Reveal className="flex items-center gap-4">
              <span className="font-display text-[3.5rem] leading-none">{SITE.googleReviews.rating}</span>
              <span>
                <span className="flex text-accent" aria-hidden>{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</span>
                <span className="mt-1 block text-[14px] text-muted">
                  A few of the families who trusted Metaspaces with their homes — rated {SITE.googleReviews.rating}★ across {SITE.googleReviews.count} Google reviews.{' '}
                  <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent-ink underline-offset-2 hover:underline">Read all on Google →</a>
                </span>
              </span>
            </Reveal>
          </div>
          <ul className="mt-16 grid gap-px border border-line bg-line lg:grid-cols-3 overflow-hidden rounded-[14px]">
            {TESTIMONIALS.map((t, i) => (
              <Reveal as="li" key={t.name} delay={i * 0.08} className="flex flex-col bg-canvas p-8 md:p-10">
                <figure className="m-0 flex flex-1 flex-col">
                  <span aria-hidden className="font-display text-[5rem] leading-[0.6] text-accent/40">“</span>
                  <blockquote className="mt-4 flex-1 font-display text-[1.5rem] leading-snug">{t.quote}</blockquote>
                  <figcaption className="mt-8 flex items-center gap-4 border-t border-line pt-6">
                    <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-full bg-accent font-semibold text-white">{t.name[0]}</span>
                    <span><span className="block font-semibold">{t.name}</span><span className="block text-[14px] text-muted">{t.context}</span></span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-umber text-canvas" aria-labelledby="video-title">
        <div className="shell">
          <SectionHeading tone="dark" label="Video testimonials" title={<span id="video-title">Video testimonials</span>} intro="Hear directly from Bangalore homeowners about their experience with Metaspaces." />
          <ul className="mt-14 grid gap-6 md:grid-cols-3">
            {VIDEO_TESTIMONIALS.map((v) => (
              <Reveal as="li" key={v.src}>
                <video
                  controls
                  preload="none"
                  playsInline
                  poster={bestUrl(v.poster, 768)}
                  className="aspect-[9/16] w-full bg-black object-cover"
                  aria-label={v.title}
                >
                  <source src={asset(v.src)} type="video/mp4" />
                  Your browser does not support embedded video. <a href={asset(v.src)}>Download the video</a>.
                </video>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta source="testimonials" title={`Join ${SITE.happyHomes} happy Bangalore homeowners`} intro="Book a free consultation and let's design interiors you'll love coming home to — with transparent pricing and end-to-end execution." />
    </>
  );
}
