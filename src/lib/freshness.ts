/* Build-time freshness (PRD §10.4). A static page can't change when a date passes, so volatile values
   are withheld at the first build inside the lookahead window; daily builds keep that ahead of expiry. */

export const LOOKAHEAD_HOURS = 48;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** `validUntil` is an inclusive date: the value is valid until 23:59:59.999 IST that day. */
export function expiresAt(validUntil: string): Date {
  if (!DATE.test(validUntil)) throw new Error(`validUntil must be YYYY-MM-DD, got "${validUntil}"`);
  const d = new Date(`${validUntil}T23:59:59.999+05:30`);
  if (Number.isNaN(d.getTime())) throw new Error(`validUntil is not a real date: "${validUntil}"`);
  return d;
}

/** True when the value must not be rendered in a build made at `buildTime`. */
export function isWithheld(validUntil: string, buildTime: Date, lookaheadHours = LOOKAHEAD_HOURS): boolean {
  return expiresAt(validUntil).getTime() < buildTime.getTime() + lookaheadHours * 3_600_000;
}

/** One build time per build, overridable for reproducible tests: BUILD_TIME=2026-10-24T02:00:00+05:30 */
export const BUILD_TIME = new Date(process.env.BUILD_TIME ?? Date.now());
