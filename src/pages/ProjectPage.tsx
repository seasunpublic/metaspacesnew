import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Expand } from 'lucide-react';
import { Lightbox } from '../components/Lightbox';
import { scrollToTarget } from '../services/smoothScroll';
import { Seo } from '../components/seo/Seo';
import { PAGES } from '../data/pages';
import { PROJECTS, PROJECT_CATEGORIES, getProject, projectPath } from '../data/projects';
import { SERVICES } from '../data/services';
import { breadcrumbSchema } from '../utils/seo';
import { srcSet } from '../data/images';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Picture } from '../components/ui/Picture';
import { Reveal, RevealImage } from '../components/ui/Reveal';
import { ButtonLink } from '../components/ui/Button';
import { ProjectCard } from '../components/ProjectCard';
import { FinalCta } from '../sections/FinalCta';
import NotFoundPage from './NotFoundPage';
import { ESTIMATOR_PATH } from '../data/navigation';

const SERVICE_FOR: Record<string, string> = { kitchen: 'modular-kitchen', living: 'living-room', bedroom: 'bedroom', dining: 'full-home', 'full-home': 'full-home' };

export default function ProjectPage() {
  const { file = '' } = useParams();
  const [viewer, setViewer] = useState<number | null>(null);
  const p = getProject(file.replace(/\.html$/, ''));
  if (!p || !file.endsWith('.html')) return <NotFoundPage />;

  const idx = PROJECTS.indexOf(p);
  const next = PROJECTS[(idx + 1) % PROJECTS.length];
  const more = PROJECTS.filter((x) => x.slug !== p.slug && x.slug !== next.slug).slice(0, 2);
  const cat = PROJECT_CATEGORIES.find((c) => c.id === p.category)!.label;
  const service = SERVICES.find((s) => s.slug === SERVICE_FOR[p.category])!;
  const path = projectPath(p.slug);
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Projects', path: PAGES.projects.path },
    { name: p.title, path },
  ];
  const title = `${p.title} | Interior Project in ${p.location} | Metaspaces`;
  const description = `${p.description} A home interior project by Metaspaces, interior designers in Bangalore.`.slice(0, 300);
  const gallery = p.gallery.map((g, i) => ({ image: g, alt: i === 0 ? `${p.title} — home interior by Metaspaces in ${p.location}` : `Another view: ${p.title.toLowerCase()} by Metaspaces` }));
  const facts = [['Category', cat], ['Location', p.location], ...(p.configuration ? [['Home', p.configuration]] : []), ...(p.year ? [['Completed', p.year]] : [])];

  return (
    <>
      <Seo title={title} description={description} path={path} image={`/images/${p.image}-1080.webp`} preloadImage={{ srcSet: srcSet(p.image), sizes: '100vw' }} schema={[breadcrumbSchema(crumbs)]} />
      <article>
        <header className="shell pb-10 pt-12 md:pt-16">
          <Breadcrumbs items={crumbs} />
          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="label-accent">{cat} · {p.location}</p>
              <h1 className="mt-4 text-display-lg">{p.title}</h1>
            </div>
            <dl className="grid grid-cols-2 border-t border-ink/70 lg:col-span-4">
              {facts.map(([k, v]) => (
                <div key={k} className="border-b border-ink/20 py-3 pr-3">
                  <dt className="font-mono text-label uppercase text-muted">{k}</dt>
                  <dd className="mt-1 text-[15px] font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <div className="shell">
          <button type="button" onClick={() => setViewer(0)} data-cursor="view" className="group relative block w-full cursor-zoom-in overflow-hidden text-left" aria-label={`Open ${p.title} photos full screen`}>
            <Picture image={p.gallery[0]} alt={`${p.title} — home interior by Metaspaces in ${p.location}`} sizes="(min-width: 1408px) 1360px, 100vw" priority ratio="16 / 10" imgClassName="transition-transform duration-[1.2s] ease-studio group-hover:scale-[1.03]" />
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 bg-canvas/90 px-3.5 py-2 font-mono text-label uppercase text-ink backdrop-blur rounded-[6px]">
              <Expand className="h-3.5 w-3.5" aria-hidden /> {gallery.length > 1 ? `View ${gallery.length} photos` : 'View full screen'}
            </span>
          </button>
        </div>
        <Lightbox images={gallery} index={viewer} onClose={() => setViewer(null)} onIndex={setViewer} title={p.title} />

        <section className="section" aria-label="Project details">
          <div className="shell grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <h2 className="text-display-sm">About this project</h2>
              <p className="mt-5 text-[17px] leading-relaxed text-muted">{p.description}</p>
              <h3 className="mt-10 font-mono text-label uppercase text-muted">Scope of work</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {p.scope.map((s) => (
                  <li key={s} className="rounded-full border border-line px-3.5 py-1.5 text-[14px]">{s}</li>
                ))}
              </ul>
              <div className="mt-10 flex flex-wrap gap-3">
                <ButtonLink to="#enquire" arrow onClick={(e) => { e.preventDefault(); const el = document.getElementById('enquire'); if (el) scrollToTarget(el, { offset: 0 }); }}>Get a similar design</ButtonLink>
                <ButtonLink to={ESTIMATOR_PATH} variant="outline">Estimate your cost</ButtonLink>
              </div>
              <p className="mt-8 text-[15px] text-muted">
                Related service: <Link to={service.path} className="link-underline font-semibold text-accent-ink">{service.name}</Link>
              </p>
            </Reveal>
            <div className="grid gap-6 lg:col-span-6 lg:col-start-7">
              {p.gallery.slice(1).map((g, i) => (
                <RevealImage key={g}>
                  <button type="button" onClick={() => setViewer(i + 1)} data-cursor="view" className="block w-full cursor-zoom-in" aria-label={`Open photo ${i + 2} full screen`}>
                    <Picture image={g} alt={`Another view: ${p.title.toLowerCase()} by Metaspaces`} sizes="(min-width: 1024px) 50vw, 100vw" ratio="4 / 3" />
                  </button>
                </RevealImage>
              ))}
              {p.gallery.length === 1 && (
                <Reveal className="flex flex-col justify-between gap-8 bg-sand p-8 md:p-10 rounded-[14px]">
                  <p className="font-display text-[clamp(1.6rem,1.2rem+1.2vw,2.25rem)] leading-tight">
                    Every Metaspaces project starts with a free conversation about how you live — then a 3D design and an itemized quote.
                  </p>
                  <ol className="grid grid-cols-2 gap-4 text-[14px] sm:grid-cols-4">
                    {['Consultation', 'Design & Quote', 'Production', 'Installation'].map((s, i) => (
                      <li key={s} className="border-t border-ink/30 pt-3"><span className="block font-mono text-label text-accent-ink">Stage {i + 1}</span>{s}</li>
                    ))}
                  </ol>
                </Reveal>
              )}
            </div>
          </div>
        </section>
      </article>

      <section className="border-t border-line" aria-labelledby="next-project">
        <div className="shell py-16">
          <Link to={projectPath(next.slug)} className="group grid items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="label">Next project</p>
              <h2 id="next-project" className="mt-3 text-display-md transition-colors group-hover:text-accent-ink">{next.title} →</h2>
            </div>
            <div className="overflow-hidden md:col-span-5">
              <div className="transition-transform duration-[1.2s] ease-studio group-hover:scale-105">
                <Picture image={next.image} alt="" sizes="(min-width: 768px) 40vw, 100vw" ratio="16 / 9" />
              </div>
            </div>
          </Link>
          <ul className="mt-16 grid gap-8 md:grid-cols-2">
            {more.map((m) => <li key={m.slug}><ProjectCard project={m} sizes="(min-width: 768px) 50vw, 100vw" /></li>)}
          </ul>
        </div>
      </section>

      <div id="enquire" className="scroll-mt-[var(--header-h)]">
        <FinalCta source={`project:${p.slug}`} title="Like this design? Let's plan yours." whatsappMessage={`Hi Metaspaces, I saw the "${p.title}" project on your website and would like something similar for my home.`} />
      </div>
    </>
  );
}
