/**
 * Animation, transition, and debouncing timing defaults (in milliseconds).
 */
export const TIMING = {
  TransitionFast: 100,
  TransitionDefault: 150,
  TransitionSlow: 250,
  DebounceDefault: 200,
  ThrottleDefault: 100,
  IdleActivityThrottle: 500,
  CopyFeedbackTimeout: 2000,
} as const;

export type TimingKey = keyof typeof TIMING;
