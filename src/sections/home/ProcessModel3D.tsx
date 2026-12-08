import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { PROCESS } from '../../data/content';
import { Picture } from '../../components/ui/Picture';
import { cn } from '../../utils/cn';
import type { ApartmentScene } from '../../three/apartmentModel';

const STAGE_NOTES = ['Floor plan', 'Walls & layout', 'Modular units built', 'Handover'];

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

/**
 * "A simple, transparent process" told with a 3D scale model of a 2BHK.
 * The section pins while scrolling; progress drives the model from floor plan to
 * finished home and highlights the matching stage. Three.js loads only when the
 * section approaches the viewport, and rendering pauses whenever it is off-screen.
 * Reduced motion: no pinning, the finished model is shown still.
 * No WebGL: a photograph is shown instead.
 */
export function ProcessModel3D() {
  const outerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ApartmentScene | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'fallback'>('idle');
  const [reduced, setReduced] = useState(false);
  const [stage, setStage] = useState(0);

  const { scrollYProgress } = useScroll({ target: outerRef, offset: ['start start', 'end end'] });
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    sceneRef.current?.setProgress(p);
    setStage(Math.min(3, Math.floor(p * 4 + 0.0001)));
  });

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  // Load three.js when the section is near, then render only while visible.
  useEffect(() => {
    const el = outerRef.current;
    const host = canvasRef.current;
    if (!el || !host) return;
    let disposed = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const visibility = new IntersectionObserver(
      ([entry]) => {
        const s = sceneRef.current;
        if (!s) return;
        if (entry.isIntersecting && !reduce) s.start();
        else s.stop();
      },
      { rootMargin: '100px' },
    );

    const loader = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || sceneRef.current || disposed) return;
        loader.disconnect();
        if (!webglAvailable()) {
          setStatus('fallback');
          return;
        }
        setStatus('loading');
        try {
          const { createApartmentScene } = await import('../../three/apartmentModel');
          if (disposed) return;
          const s = createApartmentScene(host, { reducedMotion: reduce });
          sceneRef.current = s;
          s.setProgress(scrollYProgress.get());
          setStatus('ready');
          visibility.observe(el);
        } catch {
          setStatus('fallback');
        }
      },
      { rootMargin: '600px' },
    );
    loader.observe(el);

    const ro = new ResizeObserver(() => sceneRef.current?.resize());
    ro.observe(host);
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      sceneRef.current?.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    host.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      disposed = true;
      loader.disconnect();
      visibility.disconnect();
      ro.disconnect();
      host.removeEventListener('pointermove', onMove);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [scrollYProgress]);

  const pinned = !reduced;
  const active = reduced ? 3 : stage;

  return (
    <section ref={outerRef} aria-labelledby="process-title" className="relative bg-sand" style={pinned ? { height: '340vh' } : undefined}>
      <div className={cn(pinned ? 'sticky top-0 h-[100svh] overflow-hidden' : 'py-[var(--section-y)]')}>
        <div className={cn('shell flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-0', pinned ? 'h-full pb-20 pt-6 md:pb-8' : '')}>
          {/* Copy & stages */}
          <div className="relative z-10 lg:col-span-4">
            <p className="label mb-4 flex items-center gap-3"><span aria-hidden className="h-px w-8 bg-gold" />How we work · in 3D</p>
            <h2 id="process-title" className="text-display-md">A simple, transparent process</h2>
            <p className="mt-4 hidden max-w-prose text-[16px] leading-relaxed text-muted sm:block">
              Four clear stages from first conversation to handing over the keys to your finished home. Scroll to watch a 2BHK go from plan to home.
            </p>
            <ol className="mt-6 space-y-1 lg:mt-10">
              {PROCESS.map((s, i) => {
                const on = i === active;
                return (
                  <li key={s.title} className={cn('border-l-2 py-1.5 pl-4 transition-colors duration-500 lg:py-2', on ? 'border-accent' : 'hidden border-ink/10 sm:block')} aria-current={on ? 'step' : undefined}>
                    <p className={cn('font-mono text-label uppercase transition-colors', on ? 'text-accent-ink' : 'text-muted')}>Stage {i + 1}/4 · {STAGE_NOTES[i]}</p>
                    <h3 className={cn('mt-1 font-display text-[clamp(1.3rem,1rem+1vw,1.9rem)] leading-tight transition-colors duration-500', on ? 'text-ink' : 'text-ink/40')}>{s.title}</h3>
                    <motion.p
                      initial={false}
                      animate={{ height: on ? 'auto' : 0, opacity: on ? 1 : 0 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden text-[15px] leading-relaxed text-muted"
                    >
                      <span className="block pt-1">{s.text}</span>
                    </motion.p>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* 3D model */}
          <div className={cn('relative min-h-[300px] lg:col-span-8 lg:h-[78svh] lg:flex-none', pinned ? 'flex-1' : 'h-[60svh]')}>
            {status === 'fallback' ? (
              <Picture image="home-living-dining" alt="Completed living and dining interior by Metaspaces" sizes="(min-width: 1024px) 60vw, 100vw" fill className="absolute inset-0" />
            ) : (
              <div ref={canvasRef} className="absolute inset-0 cursor-grab" />
            )}
            {status !== 'ready' && status !== 'fallback' && (
              <p className="absolute inset-0 flex items-center justify-center font-mono text-label uppercase text-muted">Preparing 3D model…</p>
            )}
            <div aria-hidden className="pointer-events-none absolute bottom-2 left-0 right-0 flex items-center justify-between font-mono text-label uppercase text-muted">
              <span>Fig. — 2BHK scale model</span>
              <span className="hidden sm:inline"><span className="mr-2 inline-block h-2 w-2 bg-accent" />Metaspaces modular units</span>
            </div>
          </div>
        </div>

        {pinned && (
          <div className="absolute inset-x-0 bottom-0 h-0.5 bg-ink/10" aria-hidden>
            <motion.div className="h-full bg-accent" style={{ width: bar }} />
          </div>
        )}
      </div>
    </section>
  );
}
