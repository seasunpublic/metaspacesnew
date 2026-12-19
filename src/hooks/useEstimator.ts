import { useCallback, useEffect, useMemo, useReducer } from 'react';
import type { ConfigurationId, FeatureId, FinishId, PropertyTypeId, SpaceId } from '../config/pricing';
import { PRICING } from '../config/pricing';
import { calculateEstimate, isSpaceAvailable, normalizeSpaces, toggleSpaceSelection, spaceQuantity, validateCarpetArea, type EstimatorErrors, type EstimatorInput } from '../utils/estimator';
import { track } from '../services/analytics';

/**
 * Flow (6 steps): property → home size → finish → spaces → your details → estimate.
 * The estimate (and any running total) stays hidden until the details step has been
 * submitted successfully; the same submission emails the estimate to the visitor.
 */
export const STEPS = ['Property', 'Home size', 'Finish', 'Spaces', 'Your details', 'Estimate'] as const;
export type StepIndex = 0 | 1 | 2 | 3 | 4 | 5;
export const DETAILS_STEP = 4;
export const RESULT_STEP = 5;
/** Last question step before the details form. */
const LAST_QUESTION = 3;

export interface UnlockedContact {
  name: string;
  email: string;
  phone: string;
  location: string;
  possession?: string;
  whatsapp?: boolean;
  /** False when the lead was saved but the customer email could not be sent. */
  emailed: boolean;
  /** Serialized input the emailed estimate was based on. */
  sentFor: string;
}

interface State {
  step: StepIndex;
  input: EstimatorInput;
  /** Raw text of the carpet-area field, so invalid typing is shown back, not swallowed. */
  areaText: string;
  touched: Partial<Record<keyof EstimatorErrors, boolean>>;
  started: boolean;
  unlocked?: UnlockedContact;
}

type Action =
  | { type: 'setProperty'; value: PropertyTypeId }
  | { type: 'setConfiguration'; value: ConfigurationId }
  | { type: 'setArea'; text: string }
  | { type: 'setFinish'; value: FinishId }
  | { type: 'toggleSpace'; value: SpaceId }
  | { type: 'toggleFeature'; value: FeatureId }
  | { type: 'goto'; step: StepIndex }
  | { type: 'touch'; field: keyof EstimatorErrors }
  | { type: 'unlock'; contact: UnlockedContact }
  | { type: 'preset'; spaces: SpaceId[] }
  | { type: 'reset' }
  | { type: 'restore'; state: State };

export type EstimatorAction = Action;

const initial: State = { step: 0, input: { spaces: [], features: [], carpetArea: null }, areaText: '', touched: {}, started: false };

export const parseArea = (text: string): number | null => {
  const t = text.replace(/[,\s]/g, '');
  if (!t) return null;
  return Number(t);
};

export const inputKey = (input: EstimatorInput) =>
  JSON.stringify([input.propertyType, input.configuration, input.carpetArea ?? null, input.finish, [...input.spaces].sort(), [...input.features].sort()]);

function reducer(state: State, a: Action): State {
  const start = { started: true };
  switch (a.type) {
    case 'setProperty':
      return { ...state, ...start, input: { ...state.input, propertyType: a.value } };
    case 'setConfiguration': {
      // Changing the configuration drops rooms that no longer apply (e.g. kids' room in a 1BHK).
      const spaces = state.input.spaces.filter((s) => isSpaceAvailable(s, a.value) && (s === 'completeHome' || spaceQuantity(s, a.value) > 0));
      return { ...state, ...start, input: { ...state.input, configuration: a.value, spaces } };
    }
    case 'setArea':
      return { ...state, ...start, areaText: a.text, input: { ...state.input, carpetArea: parseArea(a.text) } };
    case 'setFinish':
      return { ...state, ...start, input: { ...state.input, finish: a.value } };
    case 'toggleSpace':
      return { ...state, ...start, input: { ...state.input, spaces: toggleSpaceSelection(state.input.spaces, a.value, state.input.configuration) } };
    case 'toggleFeature': {
      const has = state.input.features.includes(a.value);
      return { ...state, ...start, input: { ...state.input, features: has ? state.input.features.filter((f) => f !== a.value) : [...state.input.features, a.value] } };
    }
    case 'goto':
      return { ...state, step: a.step };
    case 'touch':
      return { ...state, touched: { ...state.touched, [a.field]: true } };
    case 'unlock':
      return { ...state, unlocked: a.contact, step: RESULT_STEP };
    case 'preset':
      // Entry from a "Get Free Estimate" card (?for=kitchen / ?for=full-home): pre-select the space.
      return { ...state, input: { ...state.input, spaces: a.spaces } };
    case 'reset':
      // Keep the visitor's contact details so a second estimate doesn't ask again.
      return { ...initial, unlocked: state.unlocked ? { ...state.unlocked, sentFor: '' } : undefined };
    case 'restore':
      return a.state;
  }
}

/** Which input fields must be valid before leaving each step. */
const STEP_FIELDS: Record<number, (keyof EstimatorErrors)[]> = {
  0: ['propertyType'],
  1: ['configuration', 'carpetArea'],
  2: ['finish'],
  3: ['spaces'],
};

const STORAGE_KEY = 'ms_estimator_v3';

/** Entry points from the "Get an estimate for your home" cards. */
export const PRESETS: Record<string, SpaceId[]> = { 'full-home': ['completeHome'], kitchen: ['kitchen'] };

export function useEstimator() {
  const [state, dispatch] = useReducer(reducer, initial);

  // Restore an in-progress estimate (per tab) after hydration, or apply a ?for= preset.
  useEffect(() => {
    let restored = false;
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = { ...initial, ...JSON.parse(raw) } as State;
        dispatch({ type: 'restore', state: saved });
        restored = saved.started;
      }
    } catch {
      /* ignore unavailable storage */
    }
    const params = new URLSearchParams(window.location.search);
    const preset = PRESETS[params.get('for') ?? ''];
    if (preset && !restored) dispatch({ type: 'preset', spaces: preset });
    // ?bhk=3bhk from the "Get your free estimate" popup pre-selects the home size.
    const bhk = params.get('bhk');
    if (bhk && !restored && bhk in PRICING.configurations) dispatch({ type: 'setConfiguration', value: bhk as ConfigurationId });
  }, []);
  useEffect(() => {
    try {
      if (state.started || state.unlocked) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  const errors = useMemo<EstimatorErrors>(() => {
    const e: EstimatorErrors = {};
    const { input } = state;
    if (!input.propertyType) e.propertyType = 'Choose your property type to continue';
    if (!input.configuration) e.configuration = 'Choose your home configuration to continue';
    const areaErr = validateCarpetArea(input.carpetArea);
    if (areaErr) e.carpetArea = areaErr;
    if (!input.finish) e.finish = 'Choose a finish level to continue';
    if (normalizeSpaces(input.spaces, input.configuration).length === 0) e.spaces = 'Select at least one space to continue';
    return e;
  }, [state]);

  const outcome = useMemo(() => calculateEstimate(state.input), [state.input]);

  const stepErrors = useCallback((step: number) => (STEP_FIELDS[step] ?? []).filter((f) => errors[f]), [errors]);

  const next = useCallback(() => {
    const blocking = stepErrors(state.step);
    if (blocking.length) {
      blocking.forEach((f) => dispatch({ type: 'touch', field: f }));
      return false;
    }
    if (state.step === 0) track('estimator_start');
    // A visitor who already shared details goes straight to the (recalculated) estimate.
    const to = (state.step === LAST_QUESTION && state.unlocked ? RESULT_STEP : Math.min(DETAILS_STEP, state.step + 1)) as StepIndex;
    track('estimator_step', { step: STEPS[to], step_number: to + 1 });
    dispatch({ type: 'goto', step: to });
    return true;
  }, [state.step, state.unlocked, stepErrors]);

  const back = useCallback(() => dispatch({ type: 'goto', step: Math.max(0, state.step - 1) as StepIndex }), [state.step]);

  /** Called after the details form is accepted by the server. */
  const unlock = useCallback(
    (contact: Omit<UnlockedContact, 'sentFor'>) => {
      if (outcome.ok) {
        track('estimator_complete', {
          property: state.input.propertyType,
          configuration: state.input.configuration,
          finish: state.input.finish,
          estimate_min: outcome.result.min,
          estimate_max: outcome.result.max,
        });
      }
      dispatch({ type: 'unlock', contact: { ...contact, sentFor: inputKey(state.input) } });
    },
    [outcome, state.input],
  );

  /** A step is reachable when every earlier step is valid; the result also needs details shared. */
  const canReach = useCallback(
    (step: number) => {
      if (step === RESULT_STEP && !state.unlocked) return false;
      return Array.from({ length: Math.min(step, DETAILS_STEP) }).every((_, i) => stepErrors(i).length === 0);
    },
    [stepErrors, state.unlocked],
  );
  const goto = useCallback((step: StepIndex) => canReach(step) && dispatch({ type: 'goto', step }), [canReach]);

  return { state, dispatch, errors, outcome, next, back, goto, canReach, unlock, stepErrors };
}
