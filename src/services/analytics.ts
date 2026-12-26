/**
 * Analytics: Google Tag Manager, GA4 and Meta Pixel — each loaded only when its ID
 * is configured, and only after the page is idle or the visitor interacts, so the
 * scripts never compete with the hero image for bandwidth (LCP) or the main thread (INP).
 *
 * Every event is pushed to window.dataLayer (for GTM) and, when present, sent to
 * gtag and fbq directly. Conversion events fire only after a successful submission.
 */
import { ENV } from '../config/env';

export type AnalyticsEvent =
  | 'consultation_submit'
  | 'contact_submit'
  | 'service_enquiry_submit'
  | 'estimate_enquiry_submit'
  | 'estimator_start'
  | 'estimator_step'
  | 'estimator_complete'
  | 'estimator_view'
  | 'estimator_form_error'
  | 'elite_enquiry_click'
  | 'estimate_popup_view'
  | 'estimate_popup_click'
  | 'whatsapp_click'
  | 'phone_click'
  | 'email_click'
  | 'chat_open'
  | 'chat_topic';

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; callMethod?: (...a: unknown[]) => void; push?: unknown; disablePushState?: boolean };
    _fbq?: unknown;
    /** ChatGPT Ads pixel, installed in index.html on the live domain only. */
    oaiq?: (...args: unknown[]) => void;
  }
}

const META_EVENTS: Partial<Record<AnalyticsEvent, string>> = {
  consultation_submit: 'Lead',
  contact_submit: 'Lead',
  service_enquiry_submit: 'Lead',
  estimate_enquiry_submit: 'Lead',
  whatsapp_click: 'Contact',
  phone_click: 'Contact',
  estimator_complete: 'CustomizeProduct',
};

/**
 * Funnel events sent to Meta as custom events, so Events Manager / Ads Manager can show
 * how many visitors reach each estimator step (create Custom Conversions from them).
 */
const META_CUSTOM: Partial<Record<AnalyticsEvent, string>> = {
  estimator_view: 'EstimatorView',
  estimator_start: 'EstimatorStart',
  estimator_step: 'EstimatorStep',
  estimator_form_error: 'EstimatorFormError',
  chat_open: 'ChatOpen',
};

/**
 * Vendor scripts load only after idle/first interaction, so events fired earlier (e.g.
 * the estimator page view) are held here and replayed once gtag / fbq exist.
 */
let pending: Array<() => void> = [];
const vendorsReady = () => loaded;

export function track(event: AnalyticsEvent, params: Params = {}) {
  if (typeof window === 'undefined') return;
  const payload = { ...params, page_path: window.location.pathname };
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...payload });
  const send = () => {
    if (ENV.ga4Id && window.gtag) window.gtag('event', event, payload);
    if (!ENV.metaPixelId || !window.fbq) return;
    // event_id lets Meta de-duplicate against a future Conversions API (server) event.
    const { event_id, ...rest } = params;
    const opts = event_id ? { eventID: String(event_id) } : undefined;
    const metaEvent = META_EVENTS[event];
    if (metaEvent) window.fbq('track', metaEvent, { content_name: event, ...rest }, opts);
    const custom = META_CUSTOM[event];
    if (custom) window.fbq('trackCustom', custom, rest, opts);
  };
  if (import.meta.env.DEV) console.info('[analytics]', event, payload);
  // ChatGPT Ads pixel (index.html, live domain only) counts leads straight away.
  if (window.oaiq && META_EVENTS[event] === 'Lead') window.oaiq('measure', 'lead_created', { type: 'customer_action' });
  if (!ENV.ga4Id && !ENV.metaPixelId) return;
  if (vendorsReady()) send();
  else pending.push(send);
}

export function trackPageView(path: string) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: 'virtual_page_view', page_path: path, page_title: document.title });
  if (ENV.ga4Id && window.gtag) window.gtag('event', 'page_view', { page_path: path, page_title: document.title, page_location: window.location.href });
  if (ENV.metaPixelId && window.fbq) window.fbq('track', 'PageView');
}

function inject(src: string) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

let loaded = false;
function loadVendors() {
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];

  if (ENV.gtmId) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    inject(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(ENV.gtmId)}`);
  }
  if (ENV.ga4Id) {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', ENV.ga4Id, { anonymize_ip: true });
    inject(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ENV.ga4Id)}`);
  }
  if (ENV.metaPixelId) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue!.push(args);
    } as NonNullable<Window['fbq']>;
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.push = fbq;
    // Page changes are sent by trackPageView; stop Meta's script from sending them a second time.
    fbq.disablePushState = true;
    window.fbq = fbq;
    window._fbq = fbq;
    inject('https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', ENV.metaPixelId);
    window.fbq('track', 'PageView');
  }
  const queued = pending;
  pending = [];
  queued.forEach((f) => f());
}

/** Defer vendor scripts until idle or first interaction (whichever comes first). */
export function initAnalytics() {
  if (typeof window === 'undefined' || (!ENV.gtmId && !ENV.ga4Id && !ENV.metaPixelId)) return;
  const start = () => {
    ['pointerdown', 'keydown', 'scroll'].forEach((e) => window.removeEventListener(e, start));
    loadVendors();
  };
  ['pointerdown', 'keydown', 'scroll'].forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
  if (idle) idle(start, { timeout: 4000 });
  else setTimeout(start, 3500);
}

/** One delegated listener tracks every tel:, mailto: and WhatsApp link on the site. */
export function initLinkTracking() {
  if (typeof document === 'undefined') return;
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      const placement = a.getAttribute('data-placement') || undefined;
      if (href.startsWith('tel:')) track('phone_click', { placement });
      else if (href.startsWith('mailto:')) track('email_click', { placement });
      else if (href.includes('wa.me/') || href.includes('api.whatsapp.com')) track('whatsapp_click', { placement });
    },
    { capture: true },
  );
}
