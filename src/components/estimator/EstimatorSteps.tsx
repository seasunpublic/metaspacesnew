import type { Dispatch, ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import { PRICING, type ConfigurationId, type FinishId, type PropertyTypeId, type SpaceId } from '../../config/pricing';
import { completeHomeSpaces, isSpaceAvailable, spaceQuantity, type EstimatorErrors, type EstimatorInput } from '../../utils/estimator';
import { getService } from '../../data/services';
import type { EstimatorAction } from '../../hooks/useEstimator';
import { cn } from '../../utils/cn';

interface StepProps {
  input: EstimatorInput;
  dispatch: Dispatch<EstimatorAction>;
  error?: string;
}

/** Published modular kitchen packages (metaspaces.in) shown as a price anchor per finish. */
const KITCHEN_FROM: Record<FinishId, string | undefined> = (() => {
  const p = getService('modular-kitchen')?.pricing?.packages ?? [];
  return { essential: p[0]?.price, premium: p[1]?.price, luxury: p[2]?.price };
})();

export function StepError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-3 flex items-center gap-2 text-[13.5px] font-medium text-[#b3261e]">
      <AlertCircle className="h-4 w-4" aria-hidden /> {message}
    </p>
  );
}

/** Group heading, like HomeLane's "Your floorplan" / "Purpose". */
function Title({ children }: { children: ReactNode }) {
  return <legend className="mb-4 text-[17px] font-semibold text-ink sm:text-[18px]">{children}</legend>;
}

interface OptionProps {
  type: 'radio' | 'checkbox';
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
  sub?: ReactNode;
  disabled?: boolean;
  className?: string;
  title?: string;
}

/** Outlined rectangular choice button (filled when selected) on a real radio/checkbox. */
export function Option({ type, name, value, checked, onChange, children, sub, disabled, className, title }: OptionProps) {
  return (
    <label
      title={title}
      className={cn(
        'flex min-h-[44px] cursor-pointer select-none flex-col items-center justify-center rounded-[6px] border px-2 py-1.5 text-center leading-tight transition-colors duration-150',
        checked ? 'border-accent bg-accent text-white' : disabled ? 'border-line bg-sand/50 text-muted/60' : 'border-accent/70 bg-white text-accent-ink hover:bg-accent-soft/40',
        disabled && 'cursor-default',
        'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
        className,
      )}
    >
      <input type={type} name={name} value={value} checked={checked} disabled={disabled} onChange={onChange} className="sr-only" />
      <span className="text-[14.5px] font-semibold">{children}</span>
      {sub && <span className={cn('mt-0.5 text-[11.5px] font-medium', checked ? 'text-white/80' : 'text-muted')}>{sub}</span>}
    </label>
  );
}

export function PropertyStep({ input, dispatch, error }: StepProps) {
  return (
    <fieldset aria-describedby={error ? 'err-property' : undefined}>
      <Title>Your property type</Title>
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {(Object.keys(PRICING.propertyTypes) as PropertyTypeId[]).map((id) => (
          <Option key={id} type="radio" name="propertyType" value={id} checked={input.propertyType === id} onChange={() => dispatch({ type: 'setProperty', value: id })}>
            {PRICING.propertyTypes[id].label}
          </Option>
        ))}
      </div>
      <p className="mt-4 min-h-[1.4em] text-[13.5px] text-muted">{input.propertyType ? PRICING.propertyTypes[input.propertyType].description : 'This helps us account for room sizes and site logistics.'}</p>
      <StepError id="err-property" message={error} />
    </fieldset>
  );
}

export function ConfigurationStep({ input, dispatch, error }: StepProps) {
  return (
    <fieldset aria-describedby={error ? 'err-config' : undefined}>
      <Title>Your home size</Title>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {(Object.keys(PRICING.configurations) as ConfigurationId[]).map((id) => {
          const c = PRICING.configurations[id];
          return (
            <Option key={id} type="radio" name="configuration" value={id} checked={input.configuration === id} onChange={() => dispatch({ type: 'setConfiguration', value: id })} sub={`~${c.typicalArea.toLocaleString('en-IN')} sq ft`} className="min-h-[56px]">
              {c.label.replace('BHK', ' BHK')}
            </Option>
          );
        })}
      </div>
      <StepError id="err-config" message={error} />
    </fieldset>
  );
}

export function FinishStep({ input, dispatch, error }: StepProps) {
  const sel = input.finish ? PRICING.finishes[input.finish] : undefined;
  return (
    <fieldset aria-describedby={error ? 'err-finish' : 'finish-note'}>
      <Title>Your finish</Title>
      <div className="grid grid-cols-3 gap-3">
        {(Object.keys(PRICING.finishes) as FinishId[]).map((id) => (
          <Option key={id} type="radio" name="finish" value={id} checked={input.finish === id} onChange={() => dispatch({ type: 'setFinish', value: id })} sub={KITCHEN_FROM[id] ? `Kitchens from ${KITCHEN_FROM[id]}` : undefined} className="min-h-[56px]">
            {PRICING.finishes[id].label}
          </Option>
        ))}
      </div>
      <p id="finish-note" className="mt-4 min-h-[2.8em] text-[13.5px] leading-snug text-muted">
        {sel ? sel.description : "You'll see prices for all three finishes on your estimate."}
      </p>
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
      <Title>Spaces to design</Title>
      <Option
        type="checkbox"
        name="spaces"
        value="completeHome"
        checked={complete}
        onChange={() => dispatch({ type: 'toggleSpace', value: 'completeHome' })}
        sub={`All core rooms as one package · save ${Math.round(PRICING.completeHome.packageDiscount * 100)}%`}
        className="min-h-[52px] w-full"
      >
        {PRICING.spaces.completeHome.label}
      </Option>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {ids.map((id) => {
          const available = isSpaceAvailable(id, cfg) && (!cfg || spaceQuantity(id, cfg) > 0);
          const inPackage = bundled.has(id);
          const qty = cfg ? spaceQuantity(id, cfg) : 1;
          return (
            <Option
              key={id}
              type="checkbox"
              name="spaces"
              value={id}
              checked={inPackage || input.spaces.includes(id)}
              disabled={!available || inPackage}
              onChange={() => dispatch({ type: 'toggleSpace', value: id })}
              title={!available ? `Not applicable to a ${cfg ? PRICING.configurations[cfg].label : ''}` : inPackage ? 'Included in Complete Home Interiors' : PRICING.spaces[id].description}
              className={cn('min-h-[40px] [&_span]:text-[13px]', inPackage && 'opacity-80')}
            >
              {PRICING.spaces[id].label}
              {qty > 1 && available ? ` ×${qty}` : ''}
            </Option>
          );
        })}
      </div>
      <StepError id="err-spaces" message={error} />
    </fieldset>
  );
}

export type { EstimatorErrors };
