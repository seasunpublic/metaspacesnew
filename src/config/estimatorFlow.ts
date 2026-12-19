/**
 * Estimator stages — EDIT THE WORDING HERE.
 *
 * Every visible label of the free-estimate checklist lives in this one file: the step
 * names shown in the checklist, the question asked on each step, the helper line under
 * it, the button text and the trust points under the card. The ORDER of the steps is
 * fixed by the estimator logic (src/hooks/useEstimator.ts) — change wording, not order.
 *
 * Trust points must be real facts. They read from src/config/site.ts, so the Google
 * rating, review count, homes delivered and timeline only need updating there.
 */
import { SITE } from './site';

export interface EstimatorStage {
  /** Short name in the checklist ("Property"). */
  checklist: string;
  /** The question on the card. */
  question: string;
  /** One helper line under the question. */
  hint: string;
}

export const ESTIMATOR_FLOW = {
  heading: 'Get your free interior estimate',
  headingAccent: 'in 60 seconds',
  subheading: 'Answer 4 quick questions · No cost, no obligation',

  /** One entry per step, in order: Property → Home size → Finish → Spaces → Your details → Estimate. */
  stages: [
    { checklist: 'Property type', question: 'What kind of home is it?', hint: 'Tap one — we move to the next step automatically.' },
    { checklist: 'Home size', question: 'How big is your home?', hint: 'Pick the closest configuration.' },
    { checklist: 'Finish level', question: 'Which finish do you prefer?', hint: 'Pick the closest match — you can switch on your estimate.' },
    { checklist: 'Spaces', question: 'Which spaces should we design?', hint: 'Select everything you need, then tap Next.' },
    { checklist: 'Your details', question: 'Your estimate is ready', hint: 'Tell us where to send it. We never share your number.' },
    { checklist: 'Your estimate', question: 'Your estimate', hint: '' },
  ] satisfies EstimatorStage[],

  buttons: {
    next: 'Next',
    seeEstimate: 'See my estimate',
    submit: 'Show my estimate',
    back: 'Back',
    edit: 'Edit',
  },

  /** Shown on the details step, under the button. */
  reassurance: 'Free, no obligation. A designer calls only if you want a detailed quote.',

  /** Chat link shown on every step for visitors who would rather talk. */
  whatsappPrompt: 'Prefer to talk?',
  whatsappLabel: 'WhatsApp us',
  whatsappMessage: "Hi Metaspaces, I was on your estimate page and I'd like a quick price for my home interiors.",

  /** Trust points under the card. Keep them factual. */
  trust: [
    `${SITE.googleReviews.rating}★ Google rating (${SITE.googleReviews.count} reviews)`,
    `${SITE.happyHomes} homes delivered`,
    `Ready in ${SITE.timeline}`,
    'Free design consultation',
  ],
} as const;
