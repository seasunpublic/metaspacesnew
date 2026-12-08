import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Seo } from '../components/seo/Seo';
import { PAGES } from '../data/pages';
import { ESTIMATOR_FAQS, FAQS } from '../data/faqs';
import { breadcrumbSchema, serviceSchema } from '../utils/seo';
import { DETAILS_STEP, RESULT_STEP, STEPS, inputKey, useEstimator } from '../hooks/useEstimator';
import { EstimateGate } from '../components/estimator/EstimateGate';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { ConfigurationStep, FinishStep, PropertyStep, SpacesStep } from '../components/estimator/EstimatorSteps';
import { EstimateResults } from '../components/estimator/EstimateResults';
import { StepCard, primaryBtn } from '../components/estimator/StepCard';
import { FaqSection } from '../sections/FaqSection';
import { PRICING } from '../config/pricing';

const crumbs = [{ name: 'Home', path: '/' }, { name: 'Interior Price Estimator', path: PAGES.estimator.path }];

export default function EstimatorPage() {
  const meta = PAGES.estimator;
  const { state, dispatch, errors, outcome, next, back, goto, unlock } = useEstimator();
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
    // The estimator sits at the top of the page: bring the visitor back up if they scrolled.
    if (window.scrollY > 0) window.scrollTo({ top: 0 });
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

      <section className="shell pb-12 pt-4 md:pt-7" aria-label="Interior Price Estimator">
        <div className="mx-auto max-w-[1000px]">
          <div className="text-center">
            <h1 className="font-display text-[clamp(1.35rem,1.1rem+1.1vw,1.9rem)] font-semibold leading-tight">
              Get your free estimate in <span className="text-accent">under 60 seconds!</span>
            </h1>
            {step !== RESULT_STEP && <p className="mt-1 text-[14.5px] text-muted">Share your preferences for an accurate estimate</p>}
            <p className="mt-2 text-[13.5px] font-semibold uppercase tracking-[0.08em] sm:mt-3" aria-live="polite">
              {step === RESULT_STEP ? (
                <>Your estimate for <span className="text-accent">3 finish options</span></>
              ) : (
                <>Step <span className="text-accent">{step + 1}</span> of {STEPS.length}</>
              )}
            </p>
          </div>

          <div ref={panelRef} tabIndex={-1} className="mt-4 outline-none" aria-label={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`} role="group">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                {step < DETAILS_STEP && (
                  <StepCard
                    input={input}
                    onBack={step > 0 ? back : undefined}
                    primary={
                      <button type="button" onClick={next} className={primaryBtn}>
                        {step === DETAILS_STEP - 1 && state.unlocked ? 'See estimate' : 'Next'}
                      </button>
                    }
                  >
                    {step === 0 && <PropertyStep input={input} dispatch={dispatch} error={show('propertyType')} />}
                    {step === 1 && <ConfigurationStep input={input} dispatch={dispatch} error={show('configuration')} />}
                    {step === 2 && <FinishStep input={input} dispatch={dispatch} error={show('finish')} />}
                    {step === 3 && <SpacesStep input={input} dispatch={dispatch} error={show('spaces')} />}
                  </StepCard>
                )}
                {step === DETAILS_STEP && outcome.ok && <EstimateGate input={input} result={outcome.result} onUnlocked={unlock} onBack={back} />}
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
                {step >= DETAILS_STEP && !outcome.ok && (
                  <div role="alert" className="rounded-[10px] border border-line bg-white p-6">
                    <p className="font-semibold">A few details are missing.</p>
                    <ul className="mt-2 list-disc pl-5 text-[14px] text-muted">
                      {Object.values(outcome.errors).map((e) => <li key={e}>{e}</li>)}
                    </ul>
                    <button type="button" className={`${primaryBtn} mt-4`} onClick={() => goto(0)}>Review my answers</button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          {PRICING.isSample && step < RESULT_STEP && <p className="mt-6 text-center text-[12px] text-muted">Estimates use indicative sample rates until confirmed in your quotation.</p>}
        </div>
      </section>

      <section className="shell border-t border-line pt-8">
        <Breadcrumbs items={crumbs} />
      </section>

      <FaqSection faqs={[...ESTIMATOR_FAQS, FAQS[1], FAQS[2]]} title="Interior design cost in Bangalore" />
    </>
  );
}
