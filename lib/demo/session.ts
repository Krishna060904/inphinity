'use client';

import type { DemoSession } from './types';

const SESSION = 'inphinity_demo_session';
const EMAIL_PREF = 'inphinity_demo_email';

/** Demo sign-in lives in sessionStorage. Passwords are never written. */

export function readSession(): DemoSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(SESSION);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoSession;
    if (!parsed?.prototype || !parsed.role || !parsed.email) return null;
    const legacyRole: Record<string, DemoSession['role']> = { student: 'individual', researcher: 'individual', startup: 'organisation', mentor: 'expert' };
    const legacyStaff: Record<string, NonNullable<DemoSession['staffRole']>> = {
      'Operations lead': 'Operations Admin',
      'Verification admin': 'Verification Admin',
      'Support agent': 'Operations Admin',
      'Finance admin': 'Operations Admin',
      'Security admin': 'Operations Admin',
    };
    if (legacyRole[parsed.role]) parsed.role = legacyRole[parsed.role];
    if (parsed.staffRole && legacyStaff[parsed.staffRole]) parsed.staffRole = legacyStaff[parsed.staffRole];
    if (parsed.profile && typeof parsed.profile !== 'object') return null;
    return { ...parsed, profile: parsed.profile ?? {} };
  } catch {
    return null;
  }
}

export function writeSession(session: DemoSession) {
  const safe: DemoSession = {
    prototype: true,
    role: session.role,
    staffRole: session.staffRole,
    name: session.name,
    email: session.email.toLowerCase(),
    profile: session.profile ?? {},
  };
  sessionStorage.setItem(SESSION, JSON.stringify(safe));
}

export function clearSession() {
  sessionStorage.removeItem(SESSION);
}

export function rememberedEmail(): string {
  try { return localStorage.getItem(EMAIL_PREF) ?? ''; } catch { return ''; }
}

export function rememberEmail(email: string | null) {
  try {
    if (email) localStorage.setItem(EMAIL_PREF, email);
    else localStorage.removeItem(EMAIL_PREF);
  } catch { /* preference only */ }
}

export function readPreference(key: string, fallback = ''): string {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}

export function writePreference(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* preference only */ }
}
