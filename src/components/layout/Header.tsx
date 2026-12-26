import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ChevronDown, Menu, Phone } from 'lucide-react';
import { CONSULTATION_PATH, ESTIMATOR_PATH, PRIMARY_NAV } from '../../data/navigation';
import { SITE } from '../../config/site';
import { telUrl } from '../../services/whatsapp';
import { cn } from '../../utils/cn';
import { ButtonLink } from '../ui/Button';
import { Logo } from './Logo';
import { MobileNav } from './MobileNav';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  // Smart header: slides away while reading downwards, returns as soon as you scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      if (y < 160) setHidden(false);
      else if (y > last + 6) setHidden(true);
      else if (y < last - 6) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setHidden(false);
  }, [pathname]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-ink focus:px-4 focus:py-3 focus:text-canvas">
        Skip to content
      </a>
      <header
        className={cn(
          'sticky top-0 z-50 transition-[background-color,box-shadow,border-color,transform] duration-500 ease-studio focus-within:translate-y-0',
          scrolled ? 'border-b border-line bg-canvas/90 shadow-[0_8px_30px_-24px_rgba(41,37,31,0.5)] backdrop-blur-md' : 'border-b border-transparent bg-canvas',
          hidden && !menuOpen && '-translate-y-full',
        )}
      >
        <motion.span aria-hidden className="absolute inset-x-0 bottom-[-1px] h-px origin-left bg-accent" style={{ scaleX: progress }} />
        <div className="shell flex h-[var(--header-h)] items-center justify-between gap-6">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-1 xl:flex" onMouseEnter={() => setHidden(false)}>
            {PRIMARY_NAV.map((item) => (item.children ? <ServicesMenu key={item.to} item={item} /> : <TopLink key={item.to} to={item.to} label={item.label} />))}
          </nav>
          <div className="flex items-center gap-2 md:gap-3">
            <Link
              to={ESTIMATOR_PATH}
              className="hidden h-12 items-center gap-2.5 rounded-[8px] bg-gold px-4 text-umber shadow-lift transition-colors hover:bg-gold-ink lg:inline-flex"
            >
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-40 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-[14px] font-bold">Get Free Estimate</span>
                <span className="text-[11.5px] font-semibold opacity-80">in 60 Seconds</span>
              </span>
            </Link>
            <a href={telUrl} data-placement="header" className="hidden items-center gap-2 px-2 text-[14px] font-semibold text-ink hover:text-accent-ink md:inline-flex xl:hidden 2xl:inline-flex" aria-label={`Call ${SITE.phoneDisplay}`}>
              <Phone className="h-4 w-4" aria-hidden />
              <span className="hidden 2xl:inline">{SITE.phoneShort}</span>
            </a>
            <ButtonLink to={CONSULTATION_PATH} size="sm" variant="outline" className="hidden border-ink/20 bg-white sm:inline-flex">
              Book Free Consultation
            </ButtonLink>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-sand xl:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
            >
              <Menu className="h-6 w-6" aria-hidden />
            </button>
          </div>
        </div>
      </header>
      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}

function TopLink({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        cn('relative px-3 py-2 text-[14px] font-medium transition-colors hover:text-accent-ink', isActive ? 'text-accent-ink' : 'text-ink')
      }
    >
      {({ isActive }) => (
        <>
          {label}
          {isActive && <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-0.5 h-px bg-accent" />}
        </>
      )}
    </NavLink>
  );
}

function ServicesMenu({ item }: { item: (typeof PRIMARY_NAV)[number] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number>();
  const { pathname } = useLocation();
  const active = item.children!.some((c) => c.to === pathname);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        ref.current?.querySelector<HTMLButtonElement>('button')?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  const enter = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const leave = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 160);
  };

  return (
    <div ref={ref} className="relative" onMouseEnter={enter} onMouseLeave={leave} onBlur={(e) => !ref.current?.contains(e.relatedTarget as Node) && setOpen(false)}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls="services-menu"
        onClick={() => setOpen((o) => !o)}
        className={cn('inline-flex items-center gap-1 px-3 py-2 text-[14px] font-medium transition-colors hover:text-accent-ink', active ? 'text-accent-ink' : 'text-ink')}
      >
        {item.label}
        <ChevronDown aria-hidden className={cn('h-4 w-4 transition-transform duration-300', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id="services-menu"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-1/2 top-full z-50 w-[560px] -translate-x-1/2 pt-3"
          >
            <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[8px] border border-line bg-line shadow-soft">
              {item.children!.map((c) => (
                <li key={c.label} className="bg-canvas">
                  <Link to={c.to} className="group block h-full rounded-[10px] p-5 transition-colors hover:bg-white focus-visible:bg-white">
                    <span className="flex items-center justify-between font-display text-[22px] leading-tight text-ink group-hover:text-accent-ink">{c.label}</span>
                    {c.text && <span className="mt-1.5 block text-[13px] leading-snug text-muted">{c.text}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
