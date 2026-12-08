import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Star } from 'lucide-react';
import { Picture } from '../../components/ui/Picture';
import { ButtonLink } from '../../components/ui/Button';
import { DimensionRule } from '../../components/ui/DimensionRule';
import { CONSULTATION_PATH } from '../../data/navigation';
import { SITE } from '../../config/site';

const EASE = [0.22, 1, 0.36, 1] as const;
export const HERO_IMAGE = 'hero-living' as const;
export const HERO_SIZES = '(min-width: 1024px) 60vw, 100vw';

/**
 * Editorial hero: headline column on the left, a near-full-height photograph
 * bleeding off the right edge, annotated like a measured drawing.
 * The photo is the LCP element — it renders immediately (no fade on the image itself).
 */
export function HomeHero() {
  const ref = useRef<HTMLElement>(null);
  // Scroll depth: the photo drifts slower than the page and eases in slightly.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  return (
    <section ref={ref} aria-labelledby="hero-title" className="relative overflow-hidden">
      <div className="grid lg:min-h-[calc(100svh-var(--header-h))] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Image — first on mobile, right column on desktop */}
        <div className="relative order-1 h-[44svh] min-h-[300px] overflow-hidden md:h-[56svh] lg:order-2 lg:h-auto">
          <motion.div className="absolute inset-0 will-change-transform" style={{ y: imgY, scale: imgScale }}>
            <Picture image={HERO_IMAGE} alt="Warm, light-filled living room with a walnut and white TV unit designed by Metaspaces in Bangalore" sizes={HERO_SIZES} priority fill className="absolute inset-0" />
          </motion.div>
          <a
            href={SITE.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute right-4 top-4 z-10 flex items-center gap-2 rounded-full bg-canvas/90 px-3.5 py-2 text-[12.5px] font-semibold text-ink shadow-lift backdrop-blur transition-colors hover:bg-canvas lg:right-6 lg:top-6"
            aria-label={`Rated ${SITE.googleReviews.rating} out of 5 from ${SITE.googleReviews.count} Google reviews`}
          >
            <Star className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden />
            {SITE.googleReviews.rating}
            <span className="font-normal text-muted">· {SITE.googleReviews.count} Google reviews</span>
          </a>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-umber/40 via-transparent to-transparent lg:bg-gradient-to-r lg:from-canvas/10" />
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="absolute bottom-5 left-5 right-5 hidden items-end justify-between gap-6 text-canvas lg:flex"
          >
            <span className="font-mono text-label uppercase">Fig. 01 — Living room · Bangalore</span>
            <span className="hidden font-mono text-label uppercase xl:inline">{SITE.tagline}</span>
          </motion.div>
        </div>

        {/* Copy */}
        <div className="order-2 flex flex-col justify-between px-[var(--gutter)] pb-12 pt-10 lg:order-1 lg:py-14 lg:pl-[max(var(--gutter),calc((100vw-88rem)/2+var(--gutter)))] lg:pr-12">
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="label-accent flex items-center gap-3">
            <span aria-hidden className="h-px w-8 bg-gold" />
            Premium Home Interiors · Bangalore
          </motion.p>

          <div className="my-10 lg:my-0">
            <h1 id="hero-title" className="text-display-xl">
              {['Designing', 'Beautiful Homes', "You'll Love", 'to Live In.'].map((line, i) => (
                <span key={line} className="block overflow-hidden pb-[0.06em]">
                  <motion.span
                    data-reveal
                    className="block"
                    initial={{ y: '105%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 1, ease: EASE, delay: 0.1 + i * 0.09 }}
                  >
                    {i === 2 ? <em className="not-italic text-accent-ink">{line}</em> : line}
                  </motion.span>{' '}
                </span>
              ))}
            </h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.8, ease: EASE }} className="mt-8 max-w-[34rem] text-[17px] leading-relaxed text-muted">
              Discover thoughtfully designed home interiors that bring together aesthetics, functionality and your everyday lifestyle. From modular kitchens to complete home interiors, we create spaces that feel uniquely yours.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.8, ease: EASE }} className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink to={CONSULTATION_PATH} size="lg" arrow>Book Free Consultation</ButtonLink>
              <ButtonLink to="/projects.html" size="lg" variant="outline">Explore Our Projects</ButtonLink>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 0.8 }} className="hidden lg:block">
            <DimensionRule label="Design · Production · Installation — one team" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
