import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Seo } from '../components/seo/Seo';
import { PAGES } from '../data/pages';
import { ESTIMATOR_FAQS, FAQS } from '../data/faqs';
import { breadcrumbSchema, serviceSchema } from '../utils/seo';
import { DETAILS_STEP, RESULT_STEP, STEPS, inputKey, useEstimator, type StepIndex } from '../hooks/useEstimator';
import { EstimateGate } from '../components/estimator/EstimateGate';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Button } from '../components/ui/Button';
import { ConfigurationStep, FeaturesStep, FinishStep, PropertyStep, SpacesStep } from '../components/estimator/EstimatorSteps';
import { EstimateResults } from '../components/estimator/EstimateResults';
import { StepVisual } from '../components/estimator/StepVisual';
import { FaqSection } from '../sections/FaqSection';
import { PRICING } from '../config/pricing';
import { cn } from '../utils/cn';

const crumbs = [{ name: 'Home', path: '/' }, { name: 'Interior Price Estimator', path: PAGES.estimator.path }];

export default function EstimatorPage() {
  const meta = PAGES.estimator;
  const { state, dispatch, errors, outcome, next, back, goto, canReach, unlock } = useEstimator();
  const { step, input, touched } = state;
  const panelRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // Move focus to the new step heading (and bring it into view) after navigation.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const panel = panelRef.current;
    if (!panel) return;
    const top = panel.getBoundingClientRect().top + window.scrollY - 100;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
    panel.focus({ preventScroll: true });
  }, [step]);

  const show = (f: keyof typeof errors) => (touched[f] ? errors[f] : undefined);

  return (
    <>
      <Seo
        title={meta.title}
        description={meta.description}
        path={meta.path}
        schema={[
          serviceSchema({ name: 'Interior Price Estimator', serviceType: 'Interior design cost estimate', description: meta.description, path: meta.path }),
          breadcrumbSchema(crumbs),
        ]}
      />

      <section className="shell pt-10 md:pt-12">
        <Breadcrumbs items={crumbs} />
        <div className="mx-auto mt-8 max-w-3xl text-center">
          <p className="label-accent">Interior Price Estimator · Bangalore</p>
          <h1 className="mt-3 font-display text-[clamp(1.75rem,1.3rem+1.8vw,2.75rem)] font-semibold leading-tight">
            Get your free interior estimate in <span className="text-accent">under 2 minutes!</span>
          </h1>
          <p className="mt-3 text-[15px] text-muted">
            Share your preferences for an accurate estimate.{PRICING.isSample && ' Figures use sample rates until confirmed in your quotation.'}
          </p>
        </div>
      </section>

      <section className="shell pb-16 pt-8 md:pb-20" aria-label="Estimator">
        {/* Progress: STEP X OF 7 + segmented bar (segments jump back to completed steps) */}
        <nav aria-label="Estimator progress" className="mx-auto max-w-5xl">
          <p className="text-center text-[13px] font-semibold uppercase tracking-[0.12em] text-muted" aria-live="polite">
            Step <span className="text-accent">{step + 1}</span> of {STEPS.length} · <span className="text-ink">{STEPS[step]}</span>
          </p>
          <ol className="mt-3 flex gap-1.5">
            {STEPS.map((label, i) => {
              const reachable = canReach(i);
              return (
                <li key={label} className="flex-1">
                  <button
                    type="button"
                    disabled={!reachable || i === step}
                    onClick={() => goto(i as StepIndex)}
                    aria-current={i === step ? 'step' : undefined}
                    aria-label={`Step ${i + 1}: ${label}${i < step ? ' (done)' : ''}`}
                    className={cn('block h-1.5 w-full rounded-full transition-colors', i <= step ? 'bg-accent' : 'bg-line', reachable && i !== step && 'hover:bg-accent-ink')}
                  />
                </li>
              );
            })}
          </ol>
        </nav>

        <div ref={panelRef} tabIndex={-1} className="mx-auto mt-8 max-w-5xl outline-none" aria-label={`Step ${step + 1}: ${STEPS[step]}`} role="group">
          {step < DETAILS_STEP ? (
            <div className="overflow-hidden rounded-[14px] border border-line bg-white shadow-soft lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
              <div className="flex flex-col p-6 sm:p-8 lg:p-10">
                <button type="button" onClick={back} className={cn('mb-5 inline-flex items-center gap-1 self-start text-[13.5px] font-semibold text-accent-ink hover:underline', step === 0 && 'invisible')}>
                  <ArrowLeft className="h-4 w-4" aria-hidden /> Back
                </button>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={step} className="flex-1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
                    {step === 0 && <PropertyStep input={input} dispatch={dispatch} error={show('propertyType')} />}
                    {step === 1 && <ConfigurationStep input={input} dispatch={dispatch} error={show('configuration')} areaText={state.areaText} areaError={show('carpetArea')} />}
                    {step === 2 && <FinishStep input={input} dispatch={dispatch} error={show('finish')} />}
                    {step === 3 && <SpacesStep input={input} dispatch={dispatch} error={show('spaces')} />}
                    {step === 4 && <FeaturesStep input={input} dispatch={dispatch} />}
                  </motion.div>
                </AnimatePresence>
                <div className="sticky bottom-0 z-30 -mx-6 mt-10 border-t border-line bg-white/95 px-6 py-4 backdrop-blur sm:-mx-8 sm:px-8 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                  <button
                    type="button"
                    onClick={next}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent text-[15px] font-bold text-white shadow-lift transition-colors hover:bg-accent-ink sm:w-auto sm:min-w-[240px] sm:px-8"
                  >
                    {step === 4 ? (state.unlocked ? 'See my estimate' : input.features.length ? 'Get my estimate' : 'Skip & get estimate') : 'Continue'}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </div>
              <aside className="hidden border-l border-line lg:block" aria-label="Your home so far">
                <StepVisual step={step} input={input} />
              </aside>
            </div>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                {step === DETAILS_STEP && outcome.ok && (
                  <EstimateGate input={input} result={outcome.result} stepLabel={`Step ${DETAILS_STEP + 1} of ${STEPS.length}`} onUnlocked={unlock} onBack={back} />
                )}
                {step === RESULT_STEP && outcome.ok && state.unlocked && (
                  <EstimateResults
                    input={input}
                    result={outcome.result}
                    contact={state.unlocked}
                    onEdit={(s) => goto(s)}
                    onChooseFinish={(f) => dispatch({ type: 'setFinish', value: f })}
                    onReset={() => dispatch({ type: 'reset' })}
                    onResent={(emailed) => dispatch({ type: 'unlock', contact: { ...state.unlocked!, emailed, sentFor: inputKey(input) } })}
                  />
                )}
                {!outcome.ok && (
                  <div role="alert" className="rounded-[14px] border border-line bg-white p-8">
                    <p className="font-semibold">A few details are missing.</p>
                    <ul className="mt-3 list-disc pl-5 text-[15px] text-muted">
                      {Object.values(outcome.errors).map((e) => <li key={e}>{e}</li>)}
                    </ul>
                    <Button className="mt-6" onClick={() => goto(0)}>Review my answers</Button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

      <FaqSection faqs={[...ESTIMATOR_FAQS, FAQS[1], FAQS[2]]} title="Interior design cost in Bangalore" />
    </>
  );
}
