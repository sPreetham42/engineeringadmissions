/* Site-wide facts in one place. Every null is an owner decision still open; the UI shows a
   "pending" notice instead of inventing a value (PRD §19.2). */

export const site = {
  name: 'engineeringadmissions', // OD-10; entity, domain and trademark still open (LG-01)
  contact: {
    phone: null as string | null,    // E.164, e.g. "+9198xxxxxxxx" (Q-11)
    whatsapp: null as string | null, // E.164 digits for wa.me (Q-11)
    email: null as string | null,    // Q-11
    address: null as string | null,  // Q-11, A-04
    hours: null as string | null     // Q-10
  },
  responseSla: null as string | null, // e.g. "within 4 working hours" (Q-10)
  grievanceContact: null as string | null, // DPDP grievance contact (Q-16, LG-05)
  consentVersion: 'draft-2026-10-24', // stored with every lead (FR-PRIV-01); bump when the text changes
  turnstileSiteKey: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? '1x00000000000000000000AA' // Cloudflare's always-pass test key
};

export const pending = {
  whatsapp: 'WhatsApp is a placeholder. An approved business number must be configured before launch (Q-11).',
  call: 'The phone number is a placeholder pending owner approval (Q-11).',
  email: 'The email address is a placeholder pending owner approval (Q-11).'
};

/** wa.me link carrying page context only; never personal data (FR-ENQ-06). */
export const whatsappHref = (context: string) =>
  site.contact.whatsapp ? `https://wa.me/${site.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(context)}` : null;
