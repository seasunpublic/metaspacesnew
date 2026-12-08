import { Reveal } from '../components/ui/Reveal';
import { Picture } from '../components/ui/Picture';
import { EstimateStartCards } from '../components/estimator/EstimateStartCards';

/** Estimator entry block: "Get an estimate for your home" with Full home / Kitchen cards. */
export function EstimatorTeaser() {
  return (
    <section aria-label="Interior Price Estimator" className="section">
      <div className="shell">
        <div className="grid items-center gap-10 overflow-hidden rounded-[16px] bg-sand/70 p-6 md:p-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="label-accent">Interior Price Estimator</p>
            <EstimateStartCards className="mt-3" />
          </Reveal>
          <Reveal delay={0.1} className="hidden lg:col-span-5 lg:block">
            <Picture image="home-living-dining" alt="Living and dining interior designed by Metaspaces" sizes="(min-width: 1024px) 40vw, 0px" className="rounded-[12px]" ratio="4 / 5" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
