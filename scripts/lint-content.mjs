// Content lint (FR-TRUST-08, PRD §14.1). Fails the build on banned claims in anything that renders.
//   node scripts/lint-content.mjs            → banned phrases (always)
//   node scripts/lint-content.mjs --launch   → also placeholders and illustrative markers (LG-01, LG-06)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BANNED = [
  // always banned: guarantees, urgency, seat-selling language
  // a negated guarantee is the disclaimer we want ("we do not and cannot guarantee admission")
  { re: /\bguarantee[ds]?\s+(admission|seats?)\b/i, unless: /\b(do not|does not|cannot|can't|never|no one can)\b[^.]{0,30}\bguarantee/i },
  /\bassured\s+(admission|seats?)\b/i, /\bconfirmed\s+seats?\b/i,
  /\bseat\s+booking\b/i, /\bbook\s+(your|a)\s+seat\b/i, /\bdonations?\b/i, /\bcapitation\b/i,
  /\b100\s?%\s+(success|admission|guarantee)/i, /\bgovernment[-\s]approved\b/i, /\blimited\s+seats\b/i,
  /\bdirect\s+admission\b/i, /\b(best|top|no\.?\s?1|number\s+one)\s+(admission\s+)?consultan(cy|t)\b/i,
  // banned until BM-01 confirms them (§2.3 guardrail)
  /\bindependent\b/i, /\bunbiased\b/i, /\bno\s+commissions?\b/i, /\bnot\s+an\s+agent\b/i, /\bnot\s+affiliated\b/i,
  // owner rules, 7 Nov 2026: just "seats"; the guide is described, never named
  { re: /\bmanagement[\s-](quota|seats?)\b/i, unless: /^\s*"url":\s*"https:\/\// }, // an official document's URL is a link target, not copy
  /\blohith\b/i
];
export const LAUNCH_ONLY = [/\[CONSULTANCY NAME\]/, /◌/, /\billustrative\b/i, /\[(BM|Q|LG)-\d/, /\[PLACEHOLDER/i];

// Lines may opt out with this marker, and every use must be listed in the claims register (FR-TRUST-08).
const ALLOW = 'lint-allow-claim';

export function findViolations(text, patterns) {
  const out = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (line.includes(ALLOW)) return;
    for (const p of patterns) {
      const { re, unless } = p instanceof RegExp ? { re: p } : p;
      const m = line.match(re);
      if (m && !(unless && unless.test(line))) out.push({ line: i + 1, match: m[0] });
    }
  });
  return out;
}

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (/\.(astro|md|mdx|ya?ml|json|html)$/.test(name)) yield p;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const launch = process.argv.includes('--launch');
  const patterns = launch ? [...BANNED, ...LAUNCH_ONLY] : BANNED;
  let count = 0;
  for (const f of files('src')) {
    for (const v of findViolations(readFileSync(f, 'utf8'), patterns)) {
      console.error(`${relative('.', f)}:${v.line}  "${v.match}"`);
      count++;
    }
  }
  if (count) { console.error(`\n${count} content violation(s). See PRD §14.1 / FR-TRUST-08.`); process.exit(1); }
  console.log(`content lint: clean${launch ? ' (launch mode)' : ''}`);
}
