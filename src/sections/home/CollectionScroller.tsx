import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, PROJECT_CATEGORIES, projectPath, type ProjectCategory } from '../../data/projects';
import { Picture } from '../../components/ui/Picture';
import { Tilt3D } from '../../components/ui/Tilt3D';
import { cn } from '../../utils/cn';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * "The Collection" — on desktop the section pins in place and vertical scrolling
 * moves the projects sideways, like walking past a gallery wall. Room filters
 * re-measure the track. On tablets and phones (and before hydration) it is a plain
 * swipeable row, so it never depends on JavaScript to be usable.
 */
export function CollectionScroller() {
  const [filter, setFilter] = useState<ProjectCategory | 'all'>('all');
  const [pinned, setPinned] = useState(false);
  const [distance, setDistance] = useState(0);
  const outerRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  const items = useMemo(() => (filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter)), [filter]);
  const categories = PROJECT_CATEGORIES.filter((c) => c.id === 'all' || PROJECTS.some((p) => p.category === c.id));

  // Pin only on large screens with motion allowed.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    const update = () => setPinned(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // How far the track must travel sideways = its overflow beyond the viewport.
  useIsoLayoutEffect(() => {
    if (!pinned || !trackRef.current) return;
    const track = trackRef.current;
    const measure = () => setDistance(Math.max(0, track.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [pinned, items]);

  const { scrollYProgress } = useScroll({ target: outerRef, offset: ['start start', 'end end'] });
  const rawX = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const x = useSpring(rawX, { stiffness: 120, damping: 30, mass: 0.4 });
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <section
      ref={outerRef}
      aria-labelledby="collection-title"
      className="relative bg-canvas"
      style={pinned ? { height: `calc(100vh + ${distance}px)` } : undefined}
    >
      <div className={cn(pinned ? 'sticky top-0 flex h-screen flex-col justify-center overflow-hidden' : 'py-[var(--section-y)]')}>
        <div className="shell flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="label mb-4 flex items-center gap-3"><span aria-hidden className="h-px w-8 bg-gold" />Featured portfolio · The collection</p>
            <h2 id="collection-title" className="text-display-lg">Every room, thoughtfully designed</h2>
          </div>
          <div role="group" aria-label="Filter projects by room" className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:px-0">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={filter === c.id}
                onClick={() => setFilter(c.id)}
                className={cn('shrink-0 rounded-full border px-4 py-2 text-[14px] font-medium transition-colors', filter === c.id ? 'border-ink bg-ink text-canvas' : 'border-line hover:border-ink')}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <motion.ul
          ref={trackRef}
          style={pinned ? { x } : undefined}
          className={cn(
            'mt-10 flex items-end gap-6 px-[var(--gutter)] lg:mt-12 lg:gap-10',
            pinned ? 'w-max pr-[max(var(--gutter),8vw)]' : 'no-scrollbar snap-x snap-mandatory overflow-x-auto pb-2',
          )}
          aria-live="polite"
        >
          {items.map((p, i) => {
            const tall = i % 2 === 0;
            return (
              <li key={p.slug} className={cn('shrink-0 snap-start', pinned ? (tall ? 'w-[34vw] max-w-[560px]' : 'w-[26vw] max-w-[430px]') : 'w-[78vw] sm:w-[46vw]')}>
                <Link to={projectPath(p.slug)} className="group block" data-cursor="view">
                  <Tilt3D>
                  <div className="overflow-hidden">
                    <div className="transition-transform duration-[1.2s] ease-studio group-hover:scale-[1.05]">
                      <Picture
                        image={p.image}
                        alt={`${p.title} — interior by Metaspaces in ${p.location}`}
                        sizes={pinned ? '34vw' : '(min-width: 640px) 46vw, 78vw'}
                        ratio={pinned ? (tall ? '4 / 5' : '3 / 4') : '4 / 5'}
                        className={pinned ? (tall ? 'max-h-[58vh]' : 'max-h-[46vh]') : ''}
                      />
                    </div>
                  </div>
                  </Tilt3D>
                  <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-line pb-3">
                    <h3 className="font-display text-[clamp(1.3rem,1rem+0.8vw,1.75rem)] leading-tight transition-colors group-hover:text-accent-ink">{p.title}</h3>
                    <span className="font-mono text-label text-muted">{String(PROJECTS.indexOf(p) + 1).padStart(2, '0')}</span>
                  </div>
                  <p className="mt-2 font-mono text-label uppercase text-muted">
                    {PROJECT_CATEGORIES.find((c) => c.id === p.category)?.label} · {p.location}
                  </p>
                </Link>
              </li>
            );
          })}
          <li className={cn('shrink-0 snap-start self-stretch', pinned ? 'w-[24vw] max-w-[380px]' : 'w-[70vw] sm:w-[40vw]')}>
            <Link to="/projects.html" className="group flex h-full min-h-[280px] flex-col justify-between bg-umber p-8 text-canvas rounded-[14px]">
              <span className="font-mono text-label uppercase text-accent-soft">{PROJECTS.length} projects · Bangalore</span>
              <span>
                <span className="block font-display text-[clamp(1.8rem,1.3rem+1.2vw,2.6rem)] leading-tight">See the full gallery</span>
                <span className="mt-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-canvas/30 transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-umber">
                  <ArrowUpRight className="h-5 w-5" aria-hidden />
                </span>
              </span>
            </Link>
          </li>
        </motion.ul>

        {pinned && (
          <div className="shell mt-10 flex items-center gap-4" aria-hidden>
            <span className="font-mono text-label uppercase text-muted">Scroll</span>
            <span className="relative h-px flex-1 bg-line">
              <motion.span className="absolute inset-y-0 left-0 bg-ink" style={{ width: bar }} />
            </span>
            <span className="font-mono text-label uppercase text-muted">{items.length} of {PROJECTS.length}</span>
          </div>
        )}
      </div>
    </section>
  );
}
