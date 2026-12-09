'use client';

import { seedThreads } from './conversations';
import { seedSupport, seedVerifications } from './data';
import { seedNotes } from './notifications';
import { readSession } from './session';
import type { ActivityItem, Consultation, DemoNote, DemoThread, FileMeta, Invitation, OrgMember, Proposal, Publication, SupportItem, VerificationCase, VerificationEvent } from './types';

const SHARED = 'inphinity_demo_shared';
const ACCOUNT = 'inphinity_demo_account:';

export type AccountState = {
  projects: { id: string; title: string; domain: string; stage: string; summary: string; kind: 'project' | 'research'; status: string; ownerEmail: string }[];
  savedExpertIds: string[];
  savedProjectIds: string[];
  savedEventIds: string[];
  profile: Record<string, string>;
  threads: DemoThread[];
  files: FileMeta[];
  checklist: Record<string, boolean>;
  members: OrgMember[];
  invitations: Invitation[];
  team: OrgMember[];
  publications: Publication[];
  activity: ActivityItem[];
  readNoteIds: string[];
};

type SharedState = {
  requests: Consultation[];
  proposals: Proposal[];
  notes: DemoNote[];
  verifications: VerificationCase[];
  verificationLog: VerificationEvent[];
  support: SupportItem[];
  activity: ActivityItem[];
};

const emptyAccount = (): AccountState => ({
  projects: [], savedExpertIds: [], savedProjectIds: [], savedEventIds: [], profile: {},
  threads: [], files: [], checklist: {}, members: [], invitations: [], team: [], publications: [], activity: [], readNoteIds: [],
});

let version = 0;
const listeners = new Set<() => void>();

export function subscribeDemo(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function demoVersion() { return version; }

function touch() {
  version += 1;
  listeners.forEach((listener) => listener());
}

function email() {
  return readSession()?.email?.toLowerCase() ?? '';
}

function readJson<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as T;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function seedAccount(address: string): AccountState {
  const base = emptyAccount();
  base.threads = seedThreads.map((thread) => ({ ...thread, messages: thread.messages.map((message) => ({ ...message })) }));
  const session = readSession();
  if (session?.role === 'organisation') {
    base.members = [{ id: 'mem-1', name: session.name || 'Demo owner', email: address, role: 'Organisation Owner' }];
  }
  const notes = seedNotes(address);
  const shared = readShared();
  if (!shared.notes.some((note) => note.forEmail === address && note.id.startsWith('n-seed'))) {
    shared.notes.push(...notes);
    writeShared(shared, true);
  }
  return base;
}

export function readAccount(): AccountState {
  const address = email();
  if (!address || typeof window === 'undefined') return emptyAccount();
  const stored = readJson<Partial<AccountState>>(ACCOUNT + address);
  if (!stored) {
    const seeded = seedAccount(address);
    sessionStorage.setItem(ACCOUNT + address, JSON.stringify(seeded));
    return seeded;
  }
  const base = emptyAccount();
  return {
    ...base,
    ...stored,
    projects: Array.isArray(stored.projects) ? stored.projects : [],
    savedExpertIds: Array.isArray(stored.savedExpertIds) ? stored.savedExpertIds : [],
    savedProjectIds: Array.isArray(stored.savedProjectIds) ? stored.savedProjectIds : [],
    savedEventIds: Array.isArray(stored.savedEventIds) ? stored.savedEventIds : [],
    profile: stored.profile && typeof stored.profile === 'object' ? stored.profile : {},
    threads: Array.isArray(stored.threads) && stored.threads.length ? stored.threads : seedThreads,
    files: Array.isArray(stored.files) ? stored.files : [],
    checklist: stored.checklist && typeof stored.checklist === 'object' ? stored.checklist : {},
    members: Array.isArray(stored.members) ? stored.members : [],
    invitations: Array.isArray(stored.invitations) ? stored.invitations : [],
    team: Array.isArray(stored.team) ? stored.team : [],
    publications: Array.isArray(stored.publications) ? stored.publications : [],
    activity: Array.isArray(stored.activity) ? stored.activity : [],
    readNoteIds: Array.isArray(stored.readNoteIds) ? stored.readNoteIds : [],
  };
}

export function writeAccount(next: AccountState) {
  const address = email();
  if (!address) return;
  sessionStorage.setItem(ACCOUNT + address, JSON.stringify(next));
  touch();
}

function readShared(): SharedState {
  const empty: SharedState = { requests: [], proposals: [], notes: [], verifications: seedVerifications.map((item) => ({ ...item })), verificationLog: [], support: seedSupport.map((item) => ({ ...item })), activity: [] };
  if (typeof window === 'undefined') return empty;
  const stored = readJson<Partial<SharedState>>(SHARED);
  const hadVerifications = Array.isArray(stored?.verifications);
  const hadSupport = Array.isArray(stored?.support);
  const state: SharedState = {
    requests: Array.isArray(stored?.requests) ? stored.requests : [],
    proposals: Array.isArray(stored?.proposals) ? stored.proposals : [],
    notes: Array.isArray(stored?.notes) ? stored.notes : [],
    verifications: hadVerifications ? stored.verifications! : empty.verifications,
    verificationLog: Array.isArray(stored?.verificationLog) ? stored.verificationLog : [],
    support: hadSupport ? stored.support! : empty.support,
    activity: Array.isArray(stored?.activity) ? stored.activity : [],
  };
  if (!hadVerifications || !hadSupport || !Array.isArray(stored?.activity)) writeShared(state, true);
  return state;
}

function writeShared(next: SharedState, silent = false) {
  sessionStorage.setItem(SHARED, JSON.stringify(next));
  if (!silent) touch();
}

export function readSharedState() { return readShared(); }
export function writeSharedState(next: SharedState) { writeShared(next); }

export function recordActivity(text: string, item?: string) {
  const session = readSession();
  activitySeq += 1;
  const entry: ActivityItem = { id: `act-${Date.now().toString(36)}-${activitySeq}`, text, at: new Date().toISOString(), actor: session?.email ?? '', item: item ?? '' };
  const account = readAccount();
  account.activity = [entry, ...account.activity].slice(0, 40);
  const shared = readShared();
  shared.activity = [entry, ...shared.activity].slice(0, 40);
  writeShared(shared, true);
  writeAccount(account);
}

export function listStoredAccounts(): { email: string; state: AccountState }[] {
  if (typeof window === 'undefined') return [];
  const rows: { email: string; state: AccountState }[] = [];
  for (let index = 0; index < sessionStorage.length; index += 1) {
    const key = sessionStorage.key(index);
    if (!key?.startsWith(ACCOUNT)) continue;
    const stored = readJson<Partial<AccountState>>(key);
    if (!stored) continue;
    const base = emptyAccount();
    rows.push({
      email: key.slice(ACCOUNT.length),
      state: {
        ...base,
        ...stored,
        projects: Array.isArray(stored.projects) ? stored.projects : [],
        members: Array.isArray(stored.members) ? stored.members : [],
        invitations: Array.isArray(stored.invitations) ? stored.invitations : [],
        activity: Array.isArray(stored.activity) ? stored.activity : [],
      },
    });
  }
  return rows;
}

let noteSeq = 0;
let activitySeq = 0;

export function notify(forEmail: string, title: string, body: string, href: string) {
  const shared = readShared();
  noteSeq += 1;
  shared.notes.unshift({ id: `n-${Date.now().toString(36)}-${noteSeq}`, forEmail: forEmail.toLowerCase(), title, body, href, at: new Date().toISOString() });
  writeShared(shared);
}
