import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Phone, X } from 'lucide-react';
import { CONSULTATION_PATH, ESTIMATOR_PATH, PRIMARY_NAV } from '../../data/navigation';
import { SITE } from '../../config/site';
import { telUrl, whatsappUrl } from '../../services/whatsapp';
import { useScrollLock } from '../../hooks/useScrollLock';
import { ButtonLink } from '../ui/Button';
import { cn } from '../../utils/cn';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';

/** Slide-out navigation dialog for mobile and tablet with focus trap and Escape to close. */
export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [servicesOpen, setServicesOpen] = useState(false);
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>('button, a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !panel) return;
      const focusables = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] xl:hidden">
          <motion.div className="absolute inset-0 bg-umber/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            id="mobile-nav"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-canvas"
          >
            <div className="flex h-[var(--header-h)] items-center justify-between border-b border-line px-6">
              <span className="label">Menu</span>
              <button type="button" onClick={onClose} className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-sand" aria-label="Close menu">
                <X className="h-6 w-6" aria-hidden />
              </button>
            </div>
            <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 py-6">
              <ul className="space-y-1">
                {PRIMARY_NAV.map((item, i) => (
                  <motion.li key={item.label} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.04, duration: 0.5 }}>
                    {item.children ? (
                      <>
                        <button
                          type="button"
                          aria-expanded={servicesOpen}
                          onClick={() => setServicesOpen((o) => !o)}
                          className="flex w-full items-center justify-between py-2 font-display text-[34px] leading-tight text-ink"
                        >
                          {item.label}
                          <ChevronDown aria-hidden className={cn('h-6 w-6 transition-transform', servicesOpen && 'rotate-180')} />
                        </button>
                        <AnimatePresence initial={false}>
                          {servicesOpen && (
                            <motion.ul initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden border-l border-line pl-4">
                              {item.children.map((c) => (
                                <li key={c.label}>
                                  <Link to={c.to} className="block py-2 text-[16px] font-medium text-muted hover:text-accent-ink">{c.label}</Link>
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <Link to={item.to} className="block py-2 font-display text-[34px] leading-tight text-ink hover:text-accent-ink">{item.label}</Link>
                    )}
                  </motion.li>
                ))}
              </ul>
              <Link to={ESTIMATOR_PATH} className="mt-8 flex items-center justify-between rounded-[4px] border border-line bg-sand px-5 py-4">
                <span>
                  <span className="label-accent block">Get Free Estimate</span>
                  <span className="mt-1 block font-display text-2xl leading-tight">Calculate your interior budget</span>
                </span>
                <span aria-hidden className="text-2xl text-accent">→</span>
              </Link>
            </nav>
            <div className="space-y-3 border-t border-line px-6 py-5">
              <ButtonLink to={CONSULTATION_PATH} size="lg" className="w-full">Book Free Consultation</ButtonLink>
              <div className="grid grid-cols-2 gap-3">
                <a href={telUrl} data-placement="mobile-menu" className="inline-flex h-12 items-center justify-center gap-2 rounded-[3px] border border-line text-[14px] font-semibold">
                  <Phone className="h-4 w-4" aria-hidden /> Call
                </a>
                <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" data-placement="mobile-menu" className="inline-flex h-12 items-center justify-center gap-2 rounded-[3px] border border-line text-[14px] font-semibold">
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                </a>
              </div>
              <p className="label text-center">{SITE.hours.short}</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
