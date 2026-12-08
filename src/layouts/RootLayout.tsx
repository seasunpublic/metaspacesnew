import { Suspense, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { ContactDock } from '../components/layout/ContactDock';
import { EstimatePopup } from '../components/layout/EstimatePopup';
import { CursorFollower } from '../components/CursorFollower';
import { trackPageView } from '../services/analytics';
import { destroySmoothScroll, initSmoothScroll, scrollToTarget } from '../services/smoothScroll';
import { ENV } from '../config/env';

const EASE = [0.76, 0, 0.24, 1] as const;

export function RootLayout() {
  const { pathname, hash } = useLocation();
  const first = useRef(true);
  // Counts client-side navigations; the transition panel only plays after the first page.
  const [navCount, setNavCount] = useState(0);

  useEffect(() => {
    initSmoothScroll();
    return () => destroySmoothScroll();
  }, []);

  // Scroll restoration for client-side navigation + virtual page views.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (hash) {
        const el = document.getElementById(hash.slice(1));
        if (el) setTimeout(() => scrollToTarget(el, { immediate: true }), 50);
      }
      return;
    }
    setNavCount((n) => n + 1);
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) scrollToTarget(el);
    } else {
      scrollToTarget(0, { immediate: true });
    }
    // Wait a tick so Helmet has updated document.title.
    const t = setTimeout(() => trackPageView(pathname), 50);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  return (
    <MotionConfig reducedMotion="user">
      {ENV.previewMode && (
        <p className="bg-ink px-4 py-2 text-center text-[12.5px] text-canvas">
          {ENV.formsLive
            ? 'Preview of the new Metaspaces website.'
            : "Preview of the new Metaspaces website. Forms don't send from this copy — visit metaspaces.in to contact us."}
        </p>
      )}
      <Header />
      <motion.main
        id="main"
        key={pathname}
        initial={first.current ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        tabIndex={-1}
        className="outline-none"
      >
        <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </motion.main>
      <Footer />
      <ContactDock />
      <EstimatePopup />
      <CursorFollower />

      {/* Page transition: a dark panel lifts away to reveal the new page. */}
      {navCount > 0 && (
        <motion.div
          key={navCount}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[90] flex items-end bg-umber"
          initial={{ y: '0%' }}
          animate={{ y: '-100%' }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.12 }}
        >
          <span className="h-px w-full bg-accent" />
        </motion.div>
      )}
    </MotionConfig>
  );
}
