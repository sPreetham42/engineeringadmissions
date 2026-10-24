interface Window {
  /** Set by src/scripts/motion.js once the runtime loads; the <head> watchdog checks it. */
  Motion?: unknown;
  /** Present only once an analytics tool is wired (Q-12). */
  plausible?: (event: string, options?: { props?: Record<string, unknown> }) => void;
}
