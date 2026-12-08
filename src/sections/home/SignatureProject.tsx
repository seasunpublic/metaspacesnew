import { Picture } from '../../components/ui/Picture';
import { Reveal, RevealImage } from '../../components/ui/Reveal';
import { ButtonLink } from '../../components/ui/Button';
import { getProject, projectPath } from '../../data/projects';

/** Featured project — large imagery with the project facts set like a drawing title block. */
export function SignatureProject({ slug = 'olive-tv-wall-living-room' }: { slug?: string }) {
  const p = getProject(slug)!;
  const facts = [
    ['Project', p.title],
    ['Location', p.location],
    ['Scope', p.scope.join(', ')],
    ...(p.configuration ? [['Home', p.configuration]] : []),
  ];
  return (
    <section aria-labelledby="signature-title" className="section">
      <div className="shell">
        <Reveal className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="label mb-4 flex items-center gap-3"><span aria-hidden className="h-px w-8 bg-gold" />Signature project</p>
            <h2 id="signature-title" className="text-display-lg">From Space Planning to Complete Execution</h2>
          </div>
        </Reveal>
        <div className="grid gap-6 lg:grid-cols-12">
          <RevealImage className="lg:col-span-8">
            <Picture image={p.gallery[0]} alt={`${p.title} — interior by Metaspaces in ${p.location}`} sizes="(min-width: 1024px) 64vw, 100vw" ratio="4 / 3" />
          </RevealImage>
          <div className="flex flex-col gap-6 lg:col-span-4">
            {p.gallery[1] && (
              <RevealImage delay={0.1} className="hidden lg:block">
                <Picture image={p.gallery[1]} alt={`Another view of ${p.title.toLowerCase()} by Metaspaces`} sizes="30vw" ratio="4 / 3" />
              </RevealImage>
            )}
            <Reveal delay={0.15} className="flex flex-1 flex-col justify-between border border-ink/70 rounded-[14px]">
              <dl>
                {facts.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6.5rem_1fr] border-b border-ink/20 last:border-b-0">
                    <dt className="border-r border-ink/20 px-4 py-3 font-mono text-label uppercase text-muted">{k}</dt>
                    <dd className="px-4 py-3 text-[14px] font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="border-t border-ink/70 p-4">
                <p className="text-[15px] leading-relaxed text-muted">{p.description}</p>
                <ButtonLink to={projectPath(p.slug)} variant="dark" size="sm" arrow className="mt-5">Explore this project</ButtonLink>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
