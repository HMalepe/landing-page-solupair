/** Types for the motion kit's entry point (the engine itself is plain JS). */
export type MotionInstance = {
  static: boolean;
  refresh?: () => void;
  destroy: () => void;
};

export function initMotion(options?: {
  libs?: Record<string, unknown>;
  root?: Document | Element;
  lenis?: Record<string, unknown>;
  duration?: number;
  smoothScroll?: boolean;
  loader?: boolean;
  cursor?: boolean;
  rail?: boolean;
  scrollDriven?: boolean;
  skew?: { maxSkew: number; maxBlur: number };
}): MotionInstance;
