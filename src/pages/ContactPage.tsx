import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Seo } from '../components/seo/Seo';
import { PAGES } from '../data/pages';
import { SITE } from '../config/site';
import { breadcrumbSchema, businessSchema } from '../utils/seo';
import { mailUrl, telUrl, whatsappUrl } from '../services/whatsapp';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Picture } from '../components/ui/Picture';
import { Reveal } from '../components/ui/Reveal';
import { LeadForm } from '../components/forms/LeadForm';
import { WhatsAppIcon } from '../components/ui/WhatsAppIcon';

const crumbs = [{ name: 'Home', path: '/' }, { name: 'Contact', path: PAGES.contact.path }];

export default function ContactPage() {
  const meta = PAGES.contact;
  const channels = [
    { icon: <Phone className="h-5 w-5" aria-hidden />, title: 'Call us', value: SITE.phoneDisplay, href: telUrl },
    { icon: <WhatsAppIcon className="h-5 w-5" />, title: 'WhatsApp', value: 'Chat with a designer', href: whatsappUrl(), external: true },
    { icon: <Mail className="h-5 w-5" aria-hidden />, title: 'Email', value: SITE.email, href: mailUrl },
    { icon: <Clock className="h-5 w-5" aria-hidden />, title: 'Studio hours', value: SITE.hours.label },
  ];
  return (
    <>
      <Seo title={meta.title} description={meta.description} path={meta.path} schema={[businessSchema(), breadcrumbSchema(crumbs)]} />
      <section className="shell pb-[var(--section-y)] pt-12 md:pt-16">
        <Breadcrumbs items={crumbs} />
        <div className="mt-10 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="label-accent flex items-center gap-3"><span aria-hidden className="h-px w-8 bg-gold" />Contact</p>
            <h1 className="mt-5 text-display-lg">Let's talk about your home</h1>
            <p className="mt-6 max-w-prose text-[17px] leading-relaxed text-muted">Call, WhatsApp, email or visit our studio. Or send the form and we'll get right back to you.</p>

            <h2 className="sr-only">Reach Metaspaces</h2>
            <ul className="mt-10 divide-y divide-line border-y border-line">
              {channels.map((c) => (
                <li key={c.title} className="flex items-start gap-4 py-5">
                  <span className="mt-0.5 text-accent">{c.icon}</span>
                  <span>
                    <h3 className="font-sans text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">{c.title}</h3>
                    {c.href ? (
                      <a href={c.href} data-placement="contact-page" {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="mt-1 block text-[18px] font-semibold hover:text-accent-ink">{c.value}</a>
                    ) : (
                      <p className="mt-1 text-[16px] font-medium">{c.value}</p>
                    )}
                  </span>
                </li>
              ))}
              <li className="flex items-start gap-4 py-5">
                <MapPin className="mt-0.5 h-5 w-5 text-accent" aria-hidden />
                <span>
                  <h3 className="font-sans text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">Studio</h3>
                  <address className="mt-1 not-italic text-[16px] font-medium">{SITE.address.short}</address>
                  <p className="mt-2 text-[13px] text-muted">A Seasun Group company · Serving home interiors across Bangalore East and the wider city.</p>
                </span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal className="border border-line bg-white/60 p-6 md:p-10 rounded-[14px]">
              <h2 className="text-display-sm">Send us a message</h2>
              <p className="mb-8 mt-2 text-[14px] text-muted">We'll respond within one business day.</p>
              <LeadForm formType="contact" source="contact-page" submitLabel="Send message" />
            </Reveal>
            <a href={SITE.mapUrl} target="_blank" rel="noopener noreferrer" className="group relative mt-6 block overflow-hidden" aria-label="Open directions to the Metaspaces studio in Google Maps">
              <Picture image="studio-storefront" alt="Metaspaces studio storefront in Bangalore" sizes="(min-width: 1024px) 45vw, 100vw" ratio="16 / 9" imgClassName="transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute bottom-4 left-4 bg-canvas px-4 py-2 text-[14px] font-semibold rounded-[6px]">Tap for directions to our studio in Google Maps →</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
