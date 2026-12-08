import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Breadcrumbs, type Crumb } from '../components/ui/Breadcrumbs';
import { Picture } from '../components/ui/Picture';
import type { ImageKey } from '../data/images';

interface PageHeroProps {
  crumbs: Crumb[];
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  image?: ImageKey;
  imageAlt?: string;
  actions?: ReactNode;
  figure?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/** Inner-page hero: breadcrumb, drawing label, H1, intro; optional tall image on the right. */
export function PageHero({ crumbs, label, title, intro, image, imageAlt = '', actions, figure }: PageHeroProps) {
  return (
    <section className="border-b border-line">
      <div className={image ? 'grid lg:grid-cols-12' : ''}>
        <div className={image ? 'shell relative z-10 py-14 lg:col-span-6 lg:max-w-none lg:py-20 lg:pl-[max(var(--gutter),calc((100vw-88rem)/2+var(--gutter)))] lg:pr-14' : 'shell py-16 md:py-24'}>
          <Breadcrumbs items={crumbs} />
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="label-accent mt-10 flex items-center gap-3">
            <span aria-hidden className="h-px w-8 bg-gold" />
            {label}
          </motion.p>
          <motion.h1 data-reveal initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }} className={image ? 'mt-5 text-[clamp(2.4rem,1.5rem+2.6vw,4.25rem)] leading-[1.02] tracking-[-0.015em] [overflow-wrap:anywhere]' : 'mt-5 max-w-4xl text-display-lg'}>
            {title}
          </motion.h1>
          {intro && (
            <motion.div data-reveal initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.12, ease: EASE }} className="mt-7 max-w-prose text-[17px] leading-relaxed text-muted">
              {intro}
            </motion.div>
          )}
          {actions && (
            <motion.div data-reveal initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease: EASE }} className="mt-10 flex flex-col gap-3 sm:flex-row">
              {actions}
            </motion.div>
          )}
        </div>
        {image && (
          <div className="relative h-[46svh] min-h-[300px] lg:col-span-6 lg:h-auto lg:min-h-[560px]">
            <Picture image={image} alt={imageAlt} sizes="(min-width: 1024px) 50vw, 100vw" priority fill className="absolute inset-0" />
            {figure && <p aria-hidden className="absolute bottom-4 left-4 bg-canvas/90 px-3 py-1.5 font-mono text-label uppercase rounded-[6px]">{figure}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
