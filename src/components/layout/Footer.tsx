import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MapPin, Phone, Clock } from 'lucide-react';
import { SITE } from '../../config/site';
import { SERVICES } from '../../data/services';
import { FOOTER_COMPANY } from '../../data/navigation';
import { ALL_LOCALITIES, localityAnchor } from '../../data/locations';
import { mailUrl, telUrl, whatsappUrl } from '../../services/whatsapp';
import { Logo } from './Logo';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-umber text-canvas/80">
      <div className="shell pb-28 pt-20 md:pb-12">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo tone="light" />
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed">
              Premium home interior designers in Bangalore. A Seasun Group company offering modular kitchens, wardrobes and complete home interiors with factory-backed furniture support.
            </p>
            <div className="mt-6 flex gap-2">
              <SocialLink href={SITE.social.facebook} label="Metaspaces on Facebook"><Facebook className="h-[18px] w-[18px]" aria-hidden /></SocialLink>
              <SocialLink href={SITE.social.instagram} label="Metaspaces on Instagram"><Instagram className="h-[18px] w-[18px]" aria-hidden /></SocialLink>
              <SocialLink href={whatsappUrl()} label="Chat with Metaspaces on WhatsApp" placement="footer"><WhatsAppIcon className="h-[18px] w-[18px]" /></SocialLink>
            </div>
          </div>

          <FooterCol title="Services" className="lg:col-span-2">
            {SERVICES.map((s) => (
              <li key={s.slug}><Link className="link-underline hover:text-canvas" to={s.path}>{s.name}</Link></li>
            ))}
          </FooterCol>

          <FooterCol title="Company" className="lg:col-span-2">
            {FOOTER_COMPANY.map((l) => (
              <li key={l.to}><Link className="link-underline hover:text-canvas" to={l.to}>{l.label}</Link></li>
            ))}
          </FooterCol>

          <FooterCol title="Contact" className="lg:col-span-4">
            <li className="flex gap-3"><Phone className="mt-1 h-4 w-4 shrink-0 text-accent-soft" aria-hidden /><a href={telUrl} data-placement="footer" className="link-underline hover:text-canvas">{SITE.phoneDisplay}</a></li>
            <li className="flex gap-3"><Mail className="mt-1 h-4 w-4 shrink-0 text-accent-soft" aria-hidden /><a href={mailUrl} className="link-underline hover:text-canvas">{SITE.email}</a></li>
            <li className="flex gap-3"><MapPin className="mt-1 h-4 w-4 shrink-0 text-accent-soft" aria-hidden />
              <span>{SITE.address.short}<br /><a href={SITE.mapUrl} target="_blank" rel="noopener noreferrer" className="link-underline text-canvas hover:text-accent-soft">View studio on Google Maps</a></span>
            </li>
            <li className="flex gap-3"><Clock className="mt-1 h-4 w-4 shrink-0 text-accent-soft" aria-hidden />{SITE.hours.short}</li>
          </FooterCol>
        </div>

        <div className="mt-16 border-t border-canvas/15 pt-10">
          <h2 className="font-mono text-label uppercase text-canvas/55">Interior designers near you in Bangalore</h2>
          <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[13px]">
            {ALL_LOCALITIES.map((l) => (
              <li key={l}><Link to={`/locations.html#${localityAnchor(l)}`} className="text-canvas/60 hover:text-canvas">{l}</Link></li>
            ))}
          </ul>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-canvas/15 pt-8 text-[13px] text-canvas/55 md:flex-row md:items-center md:justify-between md:pr-20">
          <p>© {year} Metaspaces · A Seasun Group company. All rights reserved. <span className="hidden md:inline">· Home Interior Designers in Bangalore</span></p>
          <ul className="flex gap-6">
            <li><Link to="/privacy-policy.html" className="hover:text-canvas">Privacy Policy</Link></li>
            <li><Link to="/terms-and-conditions.html" className="hover:text-canvas">Terms &amp; Conditions</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <h2 className="font-mono text-label uppercase text-canvas/55">{title}</h2>
      <ul className="mt-5 space-y-3 text-[15px]">{children}</ul>
    </div>
  );
}

function SocialLink({ href, label, children, placement }: { href: string; label: string; children: React.ReactNode; placement?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} data-placement={placement} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-canvas/20 text-canvas transition-colors hover:border-gold hover:bg-gold hover:text-umber">
      {children}
    </a>
  );
}
