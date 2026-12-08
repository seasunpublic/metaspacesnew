import type { Dispatch } from 'react';
import { AlertCircle, Check } from 'lucide-react';
import { PRICING, type ConfigurationId, type FeatureId, type FinishId, type PropertyTypeId, type SpaceId } from '../../config/pricing';
import { completeHomeSpaces, isSpaceAvailable, spaceQuantity, type EstimatorErrors, type EstimatorInput } from '../../utils/estimator';
import { getService } from '../../data/services';
import type { EstimatorAction } from '../../hooks/useEstimator';
import { Pill } from './Pill';
import { FEATURE_ICONS, FINISH_ICONS, PROPERTY_ICONS, SPACE_ICONS } from './EstimatorIcons';
import { cn } from '../../utils/cn';

interface StepProps {
  input: EstimatorInput;
  dispatch: Dispatch<EstimatorAction>;
  error?: string;
}

/** Published modular kitchen packages (metaspaces.in) shown as a familiar price anchor per finish. */
const KITCHEN_FROM: Record<FinishId, string | undefined> = (() => {
  const p = getService('modular-kitchen')?.pricing?.packages ?? [];
  return { essential: p[0]?.price, premium: p[1]?.price, luxury: p[2]?.price };
})();
const FINISH_TIER: Record<FinishId, number> = { essential: 1, premium: 2, luxury: 3 };

export function StepError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-5 flex items-center gap-2 text-[14px] font-medium text-[#b3261e]">
      <AlertCircle className="h-4 w-4" aria-hidden /> {message}
    </p>
  );
}

function Legend({ title, hint }: { title: string; hint?: string }) {
  return (
    <legend className="mb-6">
      <span className="block font-display text-[clamp(1.5rem,1.2rem+1vw,2rem)] font-semibold leading-tight">{title}</span>
      {hint && <span className="mt-2 block max-w-prose text-[14.5px] text-muted">{hint}</span>}
    </legend>
  );
}

/** Small sub-heading inside a step, like HomeLane's "Your floorplan" / "Purpose". */
function Group({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="mb-3 text-[14px] font-semibold text-ink">{label}</p>
      {children}
    </div>
  );
}

const pillRow = 'flex flex-wrap gap-2.5';

export function PropertyStep({ input, dispatch, error }: StepProps) {
  const selected = input.propertyType ? PRICING.propertyTypes[input.propertyType] : undefined;
  return (
    <fieldset aria-describedby={error ? 'err-property' : 'property-note'}>
      <Legend title="What type of home is it?" hint="This helps us account for ceiling heights, room sizes and site logistics." />
      <Group label="Property type">
        <div className={pillRow}>
          {(Object.keys(PRICING.propertyTypes) as PropertyTypeId[]).map((id) => (
            <Pill key={id} type="radio" name="propertyType" value={id} size="lg" icon={PROPERTY_ICONS[id]} checked={input.propertyType === id} onChange={() => dispatch({ type: 'setProperty', value: id })}>
              {PRICING.propertyTypes[id].label}
            </Pill>
          ))}
        </div>
      </Group>
      <p id="property-note" className="mt-4 min-h-[1.5em] text-[14px] text-muted">{selected?.description}</p>
      <StepError id="err-property" message={error} />
    </fieldset>
  );
}

export function ConfigurationStep({ input, dispatch, error, areaText, areaError }: StepProps & { areaText: string; areaError?: string }) {
  return (
    <div>
      <fieldset aria-describedby={error ? 'err-config' : undefined}>
        <Legend title="What's your floorplan?" hint="Pick your home size. Add the carpet area if you know it for a closer estimate." />
        <Group label="Your floorplan">
          <div className={pillRow}>
            {(Object.keys(PRICING.configurations) as ConfigurationId[]).map((id) => (
              <Pill key={id} type="radio" name="configuration" value={id} size="lg" className="min-w-[92px]" checked={input.configuration === id} onChange={() => dispatch({ type: 'setConfiguration', value: id })} title={`About ${PRICING.configurations[id].typicalArea.toLocaleString('en-IN')} sq ft`}>
                {PRICING.configurations[id].label.replace('BHK', ' BHK')}
              </Pill>
            ))}
          </div>
        </Group>
        <StepError id="err-config" message={error} />
      </fieldset>

      <div className="mt-8 max-w-sm">
        <label htmlFor="carpet-area" className="block text-[14px] font-semibold">
          Carpet area <span className="font-normal text-muted">(optional)</span>
        </label>
        <div className="relative mt-3">
          <input
            id="carpet-area"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={areaText}
            onChange={(e) => dispatch({ type: 'setArea', text: e.target.value })}
            onBlur={() => dispatch({ type: 'touch', field: 'carpetArea' })}
            placeholder={input.configuration ? `Typical: ${PRICING.configurations[input.configuration].typicalArea}` : 'e.g. 1200'}
            aria-invalid={!!areaError}
            aria-describedby={areaError ? 'carpet-area-error' : 'carpet-area-hint'}
            className="field-input pr-16"
          />
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-label uppercase text-muted">sq ft</span>
        </div>
        <p id="carpet-area-hint" className="mt-2 text-[13px] text-muted">Not sure? Leave it blank and we'll use a typical size.</p>
        {areaError && <p id="carpet-area-error" role="alert" className="mt-2 text-[14px] font-medium text-[#b3261e]">{areaError}</p>}
      </div>
    </div>
  );
}

export function FinishStep({ input, dispatch, error }: StepProps) {
  return (
    <fieldset aria-describedby={error ? 'err-finish' : undefined}>
      <Legend title="Which finish do you prefer?" hint="You'll see the price for all three on the results — this one is highlighted as your pick." />
      <div className="grid gap-3">
        {(Object.keys(PRICING.finishes) as FinishId[]).map((id) => {
          const f = PRICING.finishes[id];
          const checked = input.finish === id;
          return (
            <label
              key={id}
              className={cn(
                'relative flex cursor-pointer gap-4 rounded-[10px] border p-4 transition-[border-color,background-color,box-shadow] duration-200 sm:p-5',
                checked ? 'border-accent bg-accent-soft/35 shadow-lift' : 'border-line bg-white hover:border-accent/60',
                'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
              )}
            >
              <input type="radio" name="finish" value={id} checked={checked} onChange={() => dispatch({ type: 'setFinish', value: id })} className="sr-only" />
              <span aria-hidden className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2', checked ? 'border-accent' : 'border-ink/25')}>
                {checked && <span className="h-2.5 w-2.5 rounded-full bg-accent" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-[16px] font-semibold">{f.label}</span>
                  <span className="flex gap-1" aria-label={`Finish level ${FINISH_TIER[id]} of 3`}>
                    {[1, 2, 3].map((n) => (
                      <span key={n} className={cn('h-1.5 w-4 rounded-full', n <= FINISH_TIER[id] ? 'bg-accent' : 'bg-line')} />
                    ))}
                  </span>
                  {id === 'premium' && <span className="rounded-full bg-ink px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-canvas">Most chosen</span>}
                </span>
                <span className="mt-1 block text-[13.5px] leading-snug text-muted">{f.description}</span>
                {KITCHEN_FROM[id] && <span className="mt-2 block text-[13px] text-muted">Kitchens from <strong className="text-ink">{KITCHEN_FROM[id]}</strong></span>}
              </span>
              <span aria-hidden className={cn('hidden h-10 w-10 shrink-0 items-center justify-center rounded-full sm:flex', checked ? 'bg-accent text-white' : 'bg-sand text-accent-ink')}>
                {(() => {
                  const Icon = FINISH_ICONS[id];
                  return <Icon className="h-5 w-5" strokeWidth={1.6} />;
                })()}
              </span>
            </label>
          );
        })}
      </div>
      <StepError id="err-finish" message={error} />
    </fieldset>
  );
}

export function SpacesStep({ input, dispatch, error }: StepProps) {
  const cfg = input.configuration;
  const complete = input.spaces.includes('completeHome');
  const bundled = cfg && complete ? new Set(completeHomeSpaces(cfg)) : new Set<SpaceId>();
  const ids = (Object.keys(PRICING.spaces) as SpaceId[]).filter((s) => s !== 'completeHome');
  return (
    <fieldset aria-describedby={error ? 'err-spaces' : undefined}>
      <Legend title="Which spaces should we design?" hint="Choose Complete Home Interiors, or pick individual rooms." />

      <label
        className={cn(
          'flex cursor-pointer items-start gap-4 rounded-[10px] border p-4 transition-[border-color,background-color] duration-200 sm:p-5',
          complete ? 'border-accent bg-accent text-white shadow-lift' : 'border-accent/45 bg-white hover:border-accent hover:bg-accent-soft/30',
          'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
        )}
      >
        <input type="checkbox" name="spaces" value="completeHome" checked={complete} onChange={() => dispatch({ type: 'toggleSpace', value: 'completeHome' })} className="sr-only" />
        <span aria-hidden className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-full', complete ? 'bg-white/20' : 'bg-sand text-accent-ink')}>
          {(() => {
            const Icon = SPACE_ICONS.completeHome;
            return <Icon className="h-[22px] w-[22px]" strokeWidth={1.6} />;
          })()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-[16px] font-semibold">{PRICING.spaces.completeHome.label}</span>
            <span className={cn('rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.06em]', complete ? 'bg-white/20' : 'bg-sand text-accent-ink')}>
              Package · save {Math.round(PRICING.completeHome.packageDiscount * 100)}%
            </span>
          </span>
          <span className={cn('mt-1 block text-[13.5px] leading-snug', complete ? 'text-white/85' : 'text-muted')}>
            {cfg ? completeHomeSpaces(cfg).map((s) => PRICING.spaces[s].label).join(' · ') : PRICING.spaces.completeHome.description}
          </span>
        </span>
        <span aria-hidden className={cn('mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border-2', complete ? 'border-white bg-white text-accent' : 'border-ink/25')}>
          {complete && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
        </span>
      </label>

      <Group label={complete ? 'Add more spaces' : 'Or choose rooms'} className="mt-7">
        <div className={pillRow}>
          {ids.map((id) => {
            const available = isSpaceAvailable(id, cfg) && (!cfg || spaceQuantity(id, cfg) > 0);
            if (!available) return null;
            const inPackage = bundled.has(id);
            const qty = cfg ? spaceQuantity(id, cfg) : 1;
            return (
              <Pill
                key={id}
                type="checkbox"
                name="spaces"
                value={id}
                icon={SPACE_ICONS[id]}
                checked={inPackage || input.spaces.includes(id)}
                disabled={inPackage}
                onChange={() => dispatch({ type: 'toggleSpace', value: id })}
                title={inPackage ? 'Included in Complete Home Interiors' : PRICING.spaces[id].description}
                badge={inPackage ? 'Included' : qty > 1 ? `×${qty}` : undefined}
              >
                {PRICING.spaces[id].label}
              </Pill>
            );
          })}
        </div>
      </Group>
      <StepError id="err-spaces" message={error} />
    </fieldset>
  );
}

export function FeaturesStep({ input, dispatch }: StepProps) {
  return (
    <fieldset>
      <Legend title="Any additional features?" hint="Optional extras. Skip this step to keep things simple." />
      <Group label="Extras">
        <div className={pillRow}>
          {(Object.keys(PRICING.features) as FeatureId[]).map((id) => (
            <Pill key={id} type="checkbox" name="features" value={id} icon={FEATURE_ICONS[id]} checked={input.features.includes(id)} onChange={() => dispatch({ type: 'toggleFeature', value: id })} title={PRICING.features[id].description}>
              {PRICING.features[id].label}
            </Pill>
          ))}
        </div>
      </Group>
      <ul className="mt-6 grid gap-x-6 gap-y-2 text-[13px] text-muted sm:grid-cols-2">
        {(Object.keys(PRICING.features) as FeatureId[]).map((id) => (
          <li key={id}><strong className="font-semibold text-ink">{PRICING.features[id].label}:</strong> {PRICING.features[id].description}</li>
        ))}
      </ul>
    </fieldset>
  );
}

export type { EstimatorErrors };
