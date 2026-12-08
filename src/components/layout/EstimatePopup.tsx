import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { PRICING, type ConfigurationId } from '../../config/pricing';
import { CONSULTATION_PATH, ESTIMATOR_PATH } from '../../data/navigation';
import { IsoHome } from '../estimator/IsoHome';
import { track } from '../../services/analytics';

const SEEN_KEY = 'ms_estimate_popup_seen';
const DELAY_MS = 4000;
/** Pages where the popup would interrupt (already estimating, booking, or reading legal text). */
const SKIP = [ESTIMATOR_PATH, CONSULTATION_PATH, '/contact.html', '/privacy-policy.html', '/terms-and-conditions.html'];

/**
 * "Get your free estimate in 30 seconds!" popup, shown once per visit a few seconds after
 * the first page opens. Picking a home size opens the estimator with it pre-selected.
 */
export function EstimatePopup() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (SKIP.includes(pathname)) return;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
    } catch {
      return;
    }
    const t = window.setTimeout(() => {
      try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* ignore */ }
      lastFocus.current = document.activeElement as HTMLElement | null;
      setOpen(true);
      track('estimate_popup_view', { page: pathname });
    }, DELAY_MS);
    return () => window.clearTimeout(t);
  }, [pathname]);

  // Escape to close, keep focus inside while open, restore focus afterwards.
  useEffect(() => {
    if (!open) return;
    const dlg = dialogRef.current;
    dlg?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'Tab' && dlg) {
        const f = Array.from(dlg.querySelectorAll<HTMLElement>('a[href],button:not([disabled])'));
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      lastFocus.current?.focus?.();
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <div className="absolute inset-0 bg-umber/55 backdrop-blur-[2px]" onClick={close} aria-hidden />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="estimate-popup-title"
            className="relative w-full max-w-[440px] overflow-hidden rounded-[18px] bg-white shadow-soft"
            initial={{ y: 24, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-ink transition-colors hover:bg-sand">
              <X className="h-5 w-5" aria-hidden />
            </button>
            <div className="bg-sand px-8 pb-2 pt-6">
              <IsoHome highlight={['kitchen', 'living', 'bedrooms']} className="mx-auto h-[150px] w-full max-w-[300px]" />
            </div>
            <div className="px-6 pb-6 pt-5 text-center sm:px-8">
              <h2 id="estimate-popup-title" className="font-display text-[clamp(1.35rem,1.2rem+0.8vw,1.6rem)] font-semibold leading-tight">
                Get your free estimate in{' '}
                <span className="whitespace-nowrap bg-[linear-gradient(transparent_60%,rgb(var(--rgb-gold))_60%)] px-0.5">30 seconds!</span>
              </h2>
              <p className="mt-2 text-[14.5px] text-muted">Pick your home size to start — it's free and takes a few taps.</p>
              <ul className="mt-5 grid grid-cols-5 gap-2">
                {(Object.keys(PRICING.configurations) as ConfigurationId[]).map((id) => (
                  <li key={id}>
                    <Link
                      to={`${ESTIMATOR_PATH}?bhk=${id}`}
                      onClick={() => { track('estimate_popup_click', { bhk: id }); close(); }}
                      className="flex h-11 items-center justify-center rounded-[8px] border border-accent/70 text-[13px] font-semibold leading-tight text-accent-ink transition-colors hover:bg-accent hover:text-white"
                    >
                      {PRICING.configurations[id].label}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                to={ESTIMATOR_PATH}
                data-autofocus
                onClick={() => { track('estimate_popup_click', { bhk: 'none' }); close(); }}
                className="mt-4 flex h-12 items-center justify-center gap-2 rounded-[8px] bg-gold text-[15px] font-bold text-umber shadow-lift transition-colors hover:bg-gold-ink"
              >
                Get Free Estimate <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <button type="button" onClick={close} className="mt-3 text-[13.5px] font-semibold text-muted hover:text-ink">
                Maybe later
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
