import { Link } from 'react-router-dom';
import { Seo } from '../components/seo/Seo';
import { PAGES } from '../data/pages';
import { SITE } from '../config/site';
import { breadcrumbSchema } from '../utils/seo';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';

/**
 * Draft legal pages written to match what this website actually does.
 * TODO(client): have these reviewed by your legal adviser before launch.
 */
const UPDATED = '29 November 2026';

const PRIVACY: { h: string; p: (string | JSX.Element)[] }[] = [
  {
    h: 'Who we are',
    p: [`This website is operated by ${SITE.name}, a ${SITE.parent} company, with its studio at ${SITE.address.short}. For any privacy question, email ${SITE.email} or call ${SITE.phoneDisplay}.`],
  },
  {
    h: 'What we collect',
    p: [
      'When you send an enquiry, book a consultation or request a quote from the Interior Price Estimator, we collect the details you type in: your name, phone number, email (optional), project location, property details, preferred contact time and any message.',
      'If you use the Interior Price Estimator, we ask for your name, email, phone number and property location before showing your estimate. We receive the selections you made and the indicative estimate, email a copy of the estimate to the address you give, and share it with our designer so they can prepare for the conversation.',
      'We record which page and form the enquiry came from and, where present, campaign parameters in the link you followed (for example utm_source), so we know how people find us.',
      'If analytics are enabled, Google Analytics / Google Tag Manager and Meta Pixel may collect information about your device and how you use the site through cookies or similar technologies.',
      'We use the OpenAI (ChatGPT Ads) measurement pixel to learn whether visitors who come from our ads in ChatGPT send us an enquiry. It may use cookies or similar technologies.',
    ],
  },
  {
    h: 'How we use it',
    p: [
      'To contact you about your enquiry by phone, WhatsApp or email; to prepare design ideas and quotations; to manage your project if you become a client; and to understand and improve how our website performs.',
      'We do not sell your personal information. We do not send marketing messages unrelated to your enquiry without your permission.',
    ],
  },
  {
    h: 'WhatsApp',
    p: ['Choosing a WhatsApp button opens WhatsApp with a pre-filled message. Anything you then send is handled by WhatsApp (Meta) under its own privacy policy.'],
  },
  {
    h: 'Who we share it with',
    p: [
      `Your details are shared only with the ${SITE.name} team and, where needed for your project, with ${SITE.parent} group companies and manufacturing partners. Our website host and email provider process data on our behalf. Analytics providers receive usage data as described above.`,
    ],
  },
  {
    h: 'How long we keep it',
    p: ['We keep enquiry records for as long as needed to respond and follow up, and for client projects for as long as required for warranty, accounting and legal purposes.'],
  },
  {
    h: 'Your choices and rights',
    p: [
      `You can ask us to access, correct or delete your personal information, or withdraw consent to be contacted, by emailing ${SITE.email}. You can block or delete cookies in your browser settings.`,
    ],
  },
  { h: 'Security', p: ['Enquiries are sent over an encrypted (HTTPS) connection and stored on access-restricted servers.'] },
  { h: 'Changes', p: ['We may update this policy. The date at the top shows when it last changed.'] },
];

const TERMS: { h: string; p: (string | JSX.Element)[] }[] = [
  { h: 'About these terms', p: [`These terms apply to your use of this website, operated by ${SITE.name}, a ${SITE.parent} company. By using the site you agree to them.`] },
  {
    h: 'Prices and estimates',
    p: [
      'Prices and packages shown on this website are indicative and are provided to help you plan. They are not an offer or a quotation.',
      'The Interior Price Estimator produces an indicative sample estimate from general rates. Your actual price depends on your layout, measurements, materials, finishes, site conditions and scope, and is confirmed only in a written, itemized quotation after a consultation and site measurement.',
      `Promotional prices (for example "${SITE.offer.text}") apply to a defined scope for a limited period. Ask us for the current inclusions and validity.`,
    ],
  },
  { h: 'Project work', p: ['Design, production and installation services are governed by the written agreement and quotation you sign with us, which take precedence over anything on this website.'] },
  { h: 'Photographs and content', p: ['Photographs show completed Metaspaces work and design visualisations. Finishes and colours may vary from what you see on screen. All content on this site belongs to Metaspaces and may not be reused without permission.'] },
  { h: 'Enquiries', p: [<>Information you send through this site is handled as described in our <Link to={PAGES.privacy.path} className="underline">privacy policy</Link>.</>] },
  { h: 'Links', p: ['Links to other websites (such as Google Maps, WhatsApp, Facebook or Instagram) are provided for convenience; we are not responsible for their content.'] },
  { h: 'Liability', p: ['We work to keep this website accurate and available but cannot guarantee it is free of errors or interruptions. To the extent permitted by law, we are not liable for losses arising from reliance on general website content.'] },
  { h: 'Governing law', p: ['These terms are governed by the laws of India, and the courts at Bengaluru, Karnataka have jurisdiction.'] },
  { h: 'Contact', p: [`Questions about these terms: ${SITE.email} · ${SITE.phoneDisplay}.`] },
];

export default function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const meta = kind === 'privacy' ? PAGES.privacy : PAGES.terms;
  const title = kind === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions';
  const sections = kind === 'privacy' ? PRIVACY : TERMS;
  const crumbs = [{ name: 'Home', path: '/' }, { name: title, path: meta.path }];
  return (
    <>
      <Seo title={meta.title} description={meta.description} path={meta.path} schema={[breadcrumbSchema(crumbs)]} />
      <article className="shell py-12 md:py-16">
        <Breadcrumbs items={crumbs} />
        <header className="mt-10 max-w-3xl border-b border-line pb-10">
          <h1 className="text-display-lg">{title}</h1>
          <p className="label mt-5">Last updated {UPDATED}</p>
        </header>
        <div className="mt-12 max-w-3xl space-y-12">
          {sections.map((s, i) => (
            <section key={s.h} className="grid gap-3 md:grid-cols-[3rem_1fr]">
              <span className="font-mono text-label text-accent-ink md:pt-2">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h2 className="text-display-sm">{s.h}</h2>
                {s.p.map((para, j) => (
                  <p key={j} className="mt-4 text-[16px] leading-relaxed text-muted">{para}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </>
  );
}
