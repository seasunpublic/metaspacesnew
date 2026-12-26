import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, MessageCircle, Send, X } from 'lucide-react';
import { SITE } from '../../config/site';
import { ESTIMATOR_PATH } from '../../data/navigation';
import { LOCATION_OPTIONS } from '../../data/locations';
import { INDIAN_MOBILE } from '../../services/leadSchema';
import { LeadSubmitError, newIdempotencyKey, submitLead } from '../../services/leads';
import { track } from '../../services/analytics';
import { whatsappUrl } from '../../services/whatsapp';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { cn } from '../../utils/cn';

/**
 * Live-chat style helper (bottom-right). Greets the visitor, offers quick topics, takes a
 * call-back request through the normal lead backend (email + CRM log, Meta "Lead"), and
 * hands off to WhatsApp for a real-time conversation. A WhatsApp button sits above the chat bubble. "We're online" only shows during
 * business hours (SITE.hours, India time).
 */

const TOPICS = [
  { id: 'estimate', label: 'Get a price estimate' },
  { id: 'full-home', label: 'Full home interiors', service: 'Full Home Interiors' },
  { id: 'kitchen', label: 'Modular kitchen', service: 'Modular Kitchen' },
  { id: 'wardrobes', label: 'Wardrobes', service: 'Wardrobes' },
  { id: 'designer', label: 'Talk to a designer', service: '' },
] as const;
type Topic = (typeof TOPICS)[number];

const GREETED_KEY = 'ms-chat-greeted';

function isOpenNow(now = new Date()): boolean {
  const hm = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
  return hm >= SITE.hours.opens && hm < SITE.hours.closes;
}

const store = {
  get: (k: string) => {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      sessionStorage.setItem(k, v);
    } catch {
      /* storage blocked — greeting may show again, that's fine */
    }
  },
};

type Msg = { from: 'bot' | 'me'; text: string };

export function ChatWidget({ raised }: { raised?: boolean }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [greeting, setGreeting] = useState(false);
  const [online, setOnline] = useState(true);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [done, setDone] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => setOnline(isOpenNow()), [open]);

  // Greeting bubble once per visit, ~15 s in, and never while another popup (the estimate
  // popup) is on screen — it waits until that is closed.
  useEffect(() => {
    if (store.get(GREETED_KEY) || pathname === ESTIMATOR_PATH) return;
    const started = Date.now();
    const t = setInterval(() => {
      if (Date.now() - started < 15000 || document.querySelector('[aria-modal="true"]')) return;
      clearInterval(t);
      setOnline(isOpenNow());
      setGreeting(true);
      store.set(GREETED_KEY, '1');
    }, 1000);
    return () => clearInterval(t);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    setGreeting(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    panelRef.current?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, topic, done]);

  const openChat = (from: string) => {
    setOpen(true);
    track('chat_open', { from });
  };

  const pick = (t: Topic) => {
    track('chat_topic', { topic: t.id });
    if (t.id === 'estimate') return;
    setTopic(t);
    setMsgs((m) => [
      ...m,
      { from: 'me', text: t.label },
      { from: 'bot', text: `Sure! Share your details and a Metaspaces designer will call you back${online ? ' shortly' : ` when we open (${SITE.hours.short})`}.` },
    ]);
  };

  const waText = `Hi Metaspaces, I'd like help with ${topic ? topic.label.toLowerCase() : 'my home interiors'}.`;

  return (
    <div className={cn('fixed right-4 z-40 flex flex-col items-end gap-3 transition-[bottom] duration-500 md:right-6', raised ? 'bottom-[84px] md:bottom-6' : 'bottom-4 md:bottom-6')}>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-label="Chat with Metaspaces"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="flex max-h-[min(560px,calc(100dvh-150px))] w-[calc(100vw-2rem)] max-w-[360px] flex-col overflow-hidden rounded-[16px] border border-line bg-white shadow-[0_20px_60px_-20px_rgba(20,30,60,0.45)] outline-none"
          >
            <div className="flex items-center gap-3 bg-accent px-4 py-3.5 text-white">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold font-display text-[17px] font-bold text-umber">M</span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[16px] font-semibold leading-tight">Metaspaces Interiors</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-white/80">
                  <span className={cn('h-2 w-2 rounded-full', online ? 'bg-[#3ddc84]' : 'bg-white/50')} aria-hidden />
                  {online ? "We're online" : `Away · ${SITE.hours.short}`}
                </p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-white/10" aria-label="Close chat">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div ref={bodyRef} className="flex-1 space-y-2.5 overflow-y-auto bg-canvas px-4 py-4" aria-live="polite">
              <Bubble from="bot">Hi there! 👋 {online ? 'How may I help you today?' : "We're away right now, but leave a message and we'll call you back."}</Bubble>
              {msgs.map((m, i) => (
                <Bubble key={i} from={m.from}>{m.text}</Bubble>
              ))}

              {!topic && (
                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  {TOPICS.map((t) =>
                    t.id === 'estimate' ? (
                      <Link key={t.id} to={ESTIMATOR_PATH} onClick={() => { pick(t); setOpen(false); }} className={chip}>
                        {t.label}
                      </Link>
                    ) : (
                      <button key={t.id} type="button" onClick={() => pick(t)} className={chip}>
                        {t.label}
                      </button>
                    ),
                  )}
                </div>
              )}

              {topic && !done && (
                <CallbackForm
                  topic={topic}
                  onSent={(name) => {
                    setDone(true);
                    setMsgs((m) => [...m, { from: 'bot', text: `Thanks ${name.split(' ')[0]}! We've received your request and a designer will call you${online ? ' shortly' : ' when we open'}.` }]);
                  }}
                />
              )}
            </div>

            <a
              href={whatsappUrl(waText)}
              target="_blank"
              rel="noopener noreferrer"
              data-placement="chat-widget"
              className="flex items-center justify-center gap-2 border-t border-line bg-white py-3 text-[14px] font-bold text-[#187247] hover:bg-[#f2fbf6]"
            >
              <WhatsAppIcon className="h-5 w-5" /> Chat live on WhatsApp
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-end gap-3">
        <AnimatePresence>
          {greeting && !open && (
            <motion.div
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              className="relative mb-1 max-w-[230px] rounded-[12px] border border-line bg-white px-4 py-3 shadow-soft"
            >
              <button type="button" onClick={() => openChat('greeting')} className="text-left">
                <p className="text-[15px] font-semibold text-ink">{online ? "We're online!" : 'Hi there!'}</p>
                <p className="mt-0.5 text-[13.5px] leading-snug text-muted">{online ? 'How may I help you today?' : 'Leave a message, we’ll call you back.'}</p>
              </button>
              <button type="button" onClick={() => setGreeting(false)} className="absolute -left-2 -top-2 rounded-full border border-line bg-white p-0.5 text-muted shadow-sm" aria-label="Dismiss">
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex flex-col items-center gap-3">
        {!open && (
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            data-placement="floating"
            aria-label="Chat with Metaspaces on WhatsApp"
            className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1f8f57] text-white shadow-[0_10px_30px_-8px_rgba(20,80,50,0.6)] transition-transform hover:scale-105"
          >
            <WhatsAppIcon className="h-7 w-7" />
          </a>
        )}
        <button
          type="button"
          onClick={() => (open ? setOpen(false) : openChat('button'))}
          aria-expanded={open}
          aria-label={open ? 'Close chat' : 'Chat with Metaspaces'}
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-accent text-white shadow-[0_10px_30px_-8px_rgba(20,30,60,0.6)] transition-transform hover:scale-105"
        >
          {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-7 w-7" />}
          {!open && online && <span aria-hidden className="absolute right-0.5 top-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#3ddc84]" />}
        </button>
        </div>
      </div>
    </div>
  );
}

const chip = 'rounded-full border border-accent/60 bg-white px-3.5 py-2 text-[13px] font-semibold text-accent-ink transition-colors hover:bg-accent hover:text-white';

function Bubble({ from, children }: { from: 'bot' | 'me'; children: React.ReactNode }) {
  return (
    <div className={cn('flex', from === 'me' && 'justify-end')}>
      <p className={cn('max-w-[85%] rounded-[14px] px-3.5 py-2.5 text-[14px] leading-snug', from === 'bot' ? 'rounded-tl-[4px] bg-white text-ink shadow-sm' : 'rounded-tr-[4px] bg-accent text-white')}>{children}</p>
    </div>
  );
}

function CallbackForm({ topic, onSent }: { topic: Topic; onSent: (name: string) => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  const key = useRef(newIdempotencyKey());
  const startedAt = useRef(Date.now());
  const honeypot = useRef<HTMLInputElement>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (name.trim().length < 2) return setError('Please enter your name');
    if (!INDIAN_MOBILE.test(phone.trim())) return setError('Please enter a valid 10-digit mobile number');
    if (!location) return setError('Please choose your area');
    if (!consent) return setError('Please agree so we can call you');
    setError(undefined);
    setSending(true);
    try {
      await submitLead(
        {
          name: name.trim(),
          phone: phone.trim(),
          email: '',
          location,
          service: 'service' in topic ? (topic.service as never) : '',
          message: [`Live chat: ${topic.label}`, message.trim()].filter(Boolean).join(' — '),
          consent: true,
        },
        { formType: 'contact', source: 'live-chat', idempotencyKey: key.current, startedAt: startedAt.current, honeypot: honeypot.current?.value ?? '' },
      );
      track('contact_submit', { form_source: 'live-chat', topic: topic.id, location, event_id: key.current });
      onSent(name.trim());
    } catch (err) {
      setError(err instanceof LeadSubmitError ? err.message : 'Your message was not sent. Please try again or use WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  const field = 'h-10 w-full rounded-[8px] border border-line bg-white px-3 text-[14px] text-ink outline-none focus:border-accent';
  return (
    <form onSubmit={submit} className="space-y-2 rounded-[12px] border border-line bg-white p-3 shadow-sm" noValidate>
      <input className={field} placeholder="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-label="Your name" />
      <input className={field} placeholder="Mobile number" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Mobile number" />
      <select className={field} value={location} onChange={(e) => setLocation(e.target.value)} aria-label="Your area">
        <option value="">Your area in Bangalore</option>
        {LOCATION_OPTIONS.map((l) => (
          <option key={l}>{l}</option>
        ))}
      </select>
      <textarea className={cn(field, 'h-16 resize-none py-2')} placeholder="Anything to add? (optional)" value={message} onChange={(e) => setMessage(e.target.value)} aria-label="Message" maxLength={500} />
      <input ref={honeypot} name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="flex items-start gap-2 text-[12px] leading-snug text-muted">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-accent" />
        I agree to be contacted by Metaspaces by call or WhatsApp.
      </label>
      {error && <p className="text-[12.5px] font-semibold text-[#b42318]" role="alert">{error}</p>}
      <button type="submit" disabled={sending} className="flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-gold text-[14px] font-bold text-umber hover:bg-gold-ink disabled:opacity-70">
        {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
        {sending ? 'Sending…' : 'Request a call back'}
      </button>
    </form>
  );
}
