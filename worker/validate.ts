export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export type ValidationResult =
  | { ok: true; messages: ChatMessage[] }
  | { ok: false; error: string };

const MAX_TURNS = 10;
const MAX_CONTENT_LEN = 2000;

export function validateMessages(input: unknown): ValidationResult {
  if (!Array.isArray(input)) {
    return { ok: false, error: 'messages must be an array' };
  }
  if (input.length === 0) {
    return { ok: false, error: 'messages must not be empty' };
  }
  if (input.length > MAX_TURNS) {
    return { ok: false, error: `max ${MAX_TURNS} turns allowed` };
  }

  const messages: ChatMessage[] = [];
  for (let i = 0; i < input.length; i++) {
    const m = input[i];
    if (typeof m !== 'object' || m === null) {
      return { ok: false, error: `message ${i} must be an object` };
    }
    const { role, content } = m as Record<string, unknown>;
    if (role !== 'user' && role !== 'assistant') {
      return { ok: false, error: `message ${i} role must be 'user' or 'assistant'` };
    }
    if (typeof content !== 'string') {
      return { ok: false, error: `message ${i} content must be a string` };
    }
    if (content.length === 0) {
      return { ok: false, error: `message ${i} content must not be empty` };
    }
    if (content.length > MAX_CONTENT_LEN) {
      return { ok: false, error: `message ${i} content exceeds ${MAX_CONTENT_LEN} chars` };
    }

    const expectedRole = i % 2 === 0 ? 'user' : 'assistant';
    if (role !== expectedRole) {
      return { ok: false, error: `messages must alternate user/assistant starting with user` };
    }

    messages.push({ role, content });
  }

  return { ok: true, messages };
}

// Kontaktformularen (lead): CVR-nummer er påkrævet og skal være præcis 8 cifre.
// Rådgivningen er kun for virksomheder. Samme regel står i formularen på sitet (site/src/scripts/lc.js).
export type CvrResult = { ok: true; cvr: string } | { ok: false; error: string };

export function validateCvr(input: unknown): CvrResult {
  if (typeof input !== 'string' && typeof input !== 'number') {
    return { ok: false, error: 'cvr is required' };
  }
  const cvr = String(input).replace(/\s+/g, '');
  if (!/^\d{8}$/.test(cvr)) {
    return { ok: false, error: 'cvr must be exactly 8 digits' };
  }
  return { ok: true, cvr };
}

export interface LeadInput {
  name: string;
  company: string;
  cvr: string;
  email: string;
  message: string;
}

export type LeadResult = { ok: true; lead: LeadInput } | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLead(input: unknown): LeadResult {
  if (typeof input !== 'object' || input === null) {
    return { ok: false, error: 'lead must be an object' };
  }
  const b = input as Record<string, unknown>;
  for (const k of ['name', 'company', 'email', 'message'] as const) {
    if (typeof b[k] !== 'string' || (b[k] as string).trim().length === 0) {
      return { ok: false, error: `${k} is required` };
    }
  }
  if (!EMAIL_RE.test((b.email as string).trim())) {
    return { ok: false, error: 'email is invalid' };
  }
  const c = validateCvr(b.cvr);
  if (!c.ok) return c;
  return {
    ok: true,
    lead: {
      name: (b.name as string).trim(),
      company: (b.company as string).trim(),
      cvr: c.cvr,
      email: (b.email as string).trim(),
      message: (b.message as string).trim(),
    },
  };
}
