'use client';

import { DEMO_PASSWORD, demoAccounts } from './data';
import { experts } from './experts';
import { events, opportunities } from './opportunities';
import { projects as catalog } from './projects';
import { replyPool } from './conversations';
import { knowledge } from './knowledge';
import { readSession, writeSession } from './session';
import { listStoredAccounts, notify, readAccount, readSharedState, recordActivity, writeAccount, writeSharedState } from './store';
import type { DemoRole, DemoSession, EngineeringDomain, OrgRole, StaffRole, SupportItem, VerificationStatus } from './types';

/**
 * Mock services for the prototype.
 * Screens should call these functions instead of editing stored state directly.
 * A future API client can replace this module without rewriting the screens.
 * Nothing here writes to PostgreSQL, Neon, or AWS.
 */

export function listDemoAccounts() { return demoAccounts; }
export function listOpportunities() { return opportunities; }
export function listEvents() { return events; }
export function listKnowledge() { return knowledge; }

export function signInDemo(email: string, password: string, scope: 'public' | 'staff' = 'public'): { ok: true; session: DemoSession } | { ok: false; error: string } {
  const account = demoAccounts.find((item) => item.email === email.trim().toLowerCase());
  const staff = account?.role === 'staff';
  if (!account || password !== DEMO_PASSWORD || (scope === 'public' && staff)) {
    return { ok: false, error: 'The email or password is incorrect.' };
  }
  if (scope === 'staff' && !staff) {
    return { ok: false, error: 'This entrance is for InΦnity staff.' };
  }
  return {
    ok: true,
    session: { prototype: true, role: account.role, staffRole: account.staffRole, name: account.name, email: account.email, profile: { ...(account.profile ?? {}), source: staff ? 'Staff access' : 'Account' } },
  };
}

export function sessionFromRegistration(role: DemoRole, name: string, email: string, profile: Record<string, string>): DemoSession {
  return { prototype: true, role, name, email, profile: { ...profile, source: 'Simulated registration' } };
}

export function homeFor(role: DemoRole) {
  return `/workspace/${role}`;
}

export const staffSections: Record<StaffRole, string[]> = {
  Owner: ['overview', 'operations', 'verification', 'security', 'support', 'staff', 'notifications'],
  'Operations Admin': ['overview', 'operations', 'support', 'notifications'],
  'Verification Admin': ['overview', 'verification', 'notifications'],
};

function me() {
  const session = readSession();
  if (!session) throw new Error('No demo session');
  return session;
}

let idSeq = 0;

function id(prefix: string) {
  idSeq += 1;
  return `${prefix}-${Date.now().toString(36)}-${idSeq}`;
}

function sameEmail(left?: string, right?: string) {
  return (left ?? '').trim().toLowerCase() === (right ?? '').trim().toLowerCase();
}

function inbox(role: DemoRole) {
  return role === 'expert' ? 'requests' : 'consultations';
}

export function listExperts(filter?: { query?: string; domain?: string }) {
  const query = filter?.query?.trim().toLowerCase() ?? '';
  return experts.filter((expert) => {
    const domainOk = !filter?.domain || expert.domains.includes(filter.domain as EngineeringDomain);
    const text = `${expert.name} ${expert.title} ${expert.skills.join(' ')} ${expert.domains.join(' ')}`.toLowerCase();
    return domainOk && (!query || text.includes(query));
  });
}

export function getExpert(expertId: string) {
  return experts.find((expert) => expert.id === expertId) ?? null;
}

export function saveExpert(expertId: string) {
  const account = readAccount();
  if (!account.savedExpertIds.includes(expertId)) account.savedExpertIds.push(expertId);
  writeAccount(account);
  recordActivity(`Saved demo expert ${expertId}`);
}

export function unsaveExpert(expertId: string) {
  const account = readAccount();
  account.savedExpertIds = account.savedExpertIds.filter((item) => item !== expertId);
  writeAccount(account);
  recordActivity('Removed a saved demo expert', expertId);
}

export function listProjects(filter?: { query?: string; domain?: string; kind?: 'project' | 'research'; mine?: boolean }) {
  const session = readSession();
  const own = readAccount().projects.filter((item) => !filter?.kind || item.kind === filter.kind);
  const shared = catalog.filter((item) => !filter?.kind || item.kind === filter.kind);
  const rows = filter?.mine ? own : [...own, ...shared];
  const query = filter?.query?.trim().toLowerCase() ?? '';
  return rows.filter((item) => {
    const domainOk = !filter?.domain || item.domain === filter.domain;
    const text = `${item.title} ${item.summary}`.toLowerCase();
    const mineOk = !filter?.mine || item.ownerEmail === session?.email;
    return domainOk && mineOk && (!query || text.includes(query));
  });
}

export function getProject(projectId: string) {
  return readAccount().projects.find((item) => item.id === projectId) ?? catalog.find((item) => item.id === projectId) ?? null;
}

export function createProject(input: { title: string; domain: string; stage: string; summary: string; kind: 'project' | 'research' }) {
  const session = me();
  if (!input.title.trim()) return { ok: false as const, error: 'Add a title.' };
  const project = { id: id('prj'), title: input.title.trim(), domain: input.domain, stage: input.stage || 'Concept', summary: input.summary.trim(), kind: input.kind, status: 'Active', ownerEmail: session.email };
  const account = readAccount();
  account.projects.unshift(project);
  writeAccount(account);
  recordActivity(`Created demo ${input.kind} “${project.title}”`);
  return { ok: true as const, project };
}

export function updateProject(projectId: string, input: { title: string; domain: string; stage: string; summary: string; status: string }) {
  const session = me();
  const account = readAccount();
  const index = account.projects.findIndex((item) => item.id === projectId && item.ownerEmail === session.email);
  if (index < 0) return { ok: false as const, error: 'You can edit only projects created in this demo session.' };
  account.projects[index] = { ...account.projects[index], ...input, title: input.title.trim() };
  writeAccount(account);
  recordActivity(`Edited “${input.title.trim()}”`);
  return { ok: true as const };
}

export function saveProject(projectId: string) {
  const account = readAccount();
  if (!account.savedProjectIds.includes(projectId)) account.savedProjectIds.push(projectId);
  writeAccount(account);
  recordActivity(`Saved demo project ${projectId}`);
}

export function unsaveProject(projectId: string) {
  const account = readAccount();
  account.savedProjectIds = account.savedProjectIds.filter((item) => item !== projectId);
  writeAccount(account);
  recordActivity('Removed a saved demo project', projectId);
}

export function isSavedExpert(expertId: string) { return readAccount().savedExpertIds.includes(expertId); }
export function isSavedProject(projectId: string) { return readAccount().savedProjectIds.includes(projectId); }

function addressedExpert(request: { expertId: string; expertEmail?: string }) {
  return (request.expertEmail || experts.find((expert) => expert.id === request.expertId)?.email || '').toLowerCase();
}

export function submitRequest(input: { expertId: string; title: string; note: string }) {
  const session = me();
  const expert = getExpert(input.expertId);
  if (!expert) return { ok: false as const, error: 'Choose a demo expert.' };
  if (session.role === 'expert' || session.role === 'staff') return { ok: false as const, error: 'Use an Individual or Organisation account to request a consultation.' };
  if (!input.title.trim()) return { ok: false as const, error: 'Add a title.' };
  const request = { id: id('req'), fromEmail: session.email, fromName: session.name, fromRole: session.role, expertId: expert.id, expertEmail: expert.email.toLowerCase(), title: input.title.trim(), note: input.note.trim(), status: 'Pending' as const, createdAt: new Date().toISOString() };
  const shared = readSharedState();
  shared.requests.unshift(request);
  writeSharedState(shared);
  notify(expert.email, 'Review request', `${session.name} asked for a review: ${request.title}. This is a demonstration request.`, '/workspace/expert/requests');
  notify(session.email, 'Request saved', `Your consultation request was addressed to ${expert.name} in this browser.`, `/workspace/${session.role}/${inbox(session.role)}`);
  recordActivity(`Requested a demo review: ${request.title}`, request.id);
  return { ok: true as const, request };
}

export function listRequests() {
  const session = me();
  const shared = readSharedState();
  if (session.role === 'expert') return shared.requests.filter((item) => sameEmail(addressedExpert(item), session.email));
  if (session.role === 'staff') return shared.requests;
  return shared.requests.filter((item) => sameEmail(item.fromEmail, session.email));
}

export function createProposal(requestId: string, summary: string) {
  const session = me();
  if (session.role !== 'expert') return { ok: false as const, error: 'Only an expert account can submit a proposal.' };
  const sharedPreview = readSharedState();
  const target = sharedPreview.requests.find((item) => item.id === requestId);
  if (target && !sameEmail(addressedExpert(target), session.email)) return { ok: false as const, error: 'Only the addressed expert can submit a proposal.' };
  if (!summary.trim()) return { ok: false as const, error: 'Add a proposal summary.' };
  const shared = readSharedState();
  const request = shared.requests.find((item) => item.id === requestId);
  if (!request) return { ok: false as const, error: 'That request is not in this browser.' };
  if (request.status !== 'Pending') return { ok: false as const, error: 'A proposal can only be sent while the request is pending.' };
  if (shared.proposals.some((item) => item.requestId === requestId && item.status === 'Pending')) {
    return { ok: false as const, error: 'A pending proposal already exists for this request.' };
  }
  const proposal = { id: id('prop'), requestId, fromEmail: session.email, toEmail: request.fromEmail, summary: summary.trim(), status: 'Pending' as const, createdAt: new Date().toISOString() };
  shared.proposals.unshift(proposal);
  request.status = 'Proposal Received';
  writeSharedState(shared);
  notify(request.fromEmail, 'Demo proposal', `A demo proposal is ready for “${request.title}”.`, `/workspace/${request.fromRole}/${inbox(request.fromRole)}`);
  recordActivity(`Submitted a demo proposal for “${request.title}”`, request.id);
  return { ok: true as const, proposal };
}

export function listProposals(direction: 'sent' | 'received') {
  const session = me();
  return readSharedState().proposals.filter((item) => sameEmail(direction === 'sent' ? item.fromEmail : item.toEmail, session.email));
}

export function decideProposal(proposalId: string, decision: 'Accepted' | 'Rejected') {
  const session = me();
  const shared = readSharedState();
  const proposal = shared.proposals.find((item) => item.id === proposalId);
  if (!proposal) return { ok: false as const, error: 'Proposal not found.' };
  if (!sameEmail(proposal.toEmail, session.email)) return { ok: false as const, error: 'You can decide only proposals sent to this demo profile.' };
  if (proposal.status !== 'Pending') return { ok: false as const, error: 'This proposal is already decided.' };
  proposal.status = decision;
  const request = shared.requests.find((item) => item.id === proposal.requestId);
  if (request) request.status = decision;
  writeSharedState(shared);
  notify(proposal.fromEmail, `Proposal ${decision.toLowerCase()}`, request?.title ?? 'Proposal', '/workspace/expert/proposals');
  recordActivity(`${decision} a demo proposal`, proposal.id);
  return { ok: true as const };
}

export function listMessages() { return readAccount().threads; }

export function sendMessage(threadId: string, body: string) {
  const text = body.trim();
  if (!text) return { ok: false as const, error: 'Write a message first.' };
  const account = readAccount();
  const thread = account.threads.find((item) => item.id === threadId);
  if (!thread) return { ok: false as const, error: 'Open a conversation first.' };
  const now = new Date().toISOString();
  thread.messages.push({ id: id('msg'), from: 'You', body: text, at: now, demo: true });
  const reply = replyPool[thread.messages.length % replyPool.length];
  thread.messages.push({ id: id('rep'), from: thread.with, body: reply, at: new Date(Date.now() + 1).toISOString(), demo: true });
  thread.unread = 0;
  writeAccount(account);
  return { ok: true as const };
}

export function openThread(threadId: string) {
  const account = readAccount();
  const thread = account.threads.find((item) => item.id === threadId);
  if (thread) thread.unread = 0;
  writeAccount(account);
}

export function listNotifications() {
  const session = readSession();
  if (!session) return [];
  const read = new Set(readAccount().readNoteIds);
  return readSharedState().notes.filter((note) => note.forEmail === session.email).map((note) => ({ ...note, read: read.has(note.id) }));
}

export function unreadCount() {
  return listNotifications().filter((note) => !note.read).length;
}

export function markNotificationRead(noteId: string) {
  const account = readAccount();
  if (!account.readNoteIds.includes(noteId)) account.readNoteIds.push(noteId);
  writeAccount(account);
}

export function markAllNotificationsRead() {
  const account = readAccount();
  account.readNoteIds = listNotifications().map((note) => note.id);
  writeAccount(account);
}

export function getProfile() {
  const session = me();
  return { name: session.name, email: session.email, role: session.role, ...session.profile, ...readAccount().profile };
}

const lockedProfileKeys = new Set(['role', 'email', 'source', 'profileType', 'orgCategory', 'professionalCategory']);

export function updateProfile(fields: Record<string, string>) {
  const session = me();
  const editable = Object.fromEntries(Object.entries(fields).filter(([key]) => !lockedProfileKeys.has(key)));
  const nextName = editable.name?.trim() || session.name;
  const account = readAccount();
  account.profile = { ...account.profile, ...editable, name: nextName };
  writeAccount(account);
  writeSession({ ...session, name: nextName, profile: { ...session.profile, ...editable, name: nextName } });
  recordActivity('Updated the demo profile', session.email);
  return { ok: true as const };
}

export function listMembers() { return readAccount().members; }
export function listInvitations() { return readAccount().invitations; }
export function listTeam() { return readAccount().team; }

export function addOrganisationMember(input: { name: string; email: string; role: OrgRole }) {
  if (!input.name.trim() || !input.email.trim()) return { ok: false as const, error: 'Add a name and a fictional email.' };
  if (input.role === 'Organisation Owner') return { ok: false as const, error: 'The organisation owner is created with the account.' };
  const account = readAccount();
  const email = input.email.trim().toLowerCase();
  if (account.members.some((member) => member.email === email)) return { ok: false as const, error: 'That email is already on the member list.' };
  account.members.push({ id: id('mem'), name: input.name.trim(), email, role: input.role });
  writeAccount(account);
  recordActivity(`Added demo member ${input.name.trim()}`, email);
  return { ok: true as const };
}

export function updateMemberDetails(memberId: string, input: { name: string; email: string }) {
  const account = readAccount();
  const member = account.members.find((item) => item.id === memberId);
  if (!member) return { ok: false as const, error: 'Member not found.' };
  if (!input.name.trim() || !input.email.includes('@')) return { ok: false as const, error: 'Add a name and a fictional email.' };
  const email = input.email.trim().toLowerCase();
  if (member.role === 'Organisation Owner' && email !== member.email) return { ok: false as const, error: 'The organisation owner email stays with this account.' };
  if (account.members.some((item) => item.id !== memberId && item.email === email)) return { ok: false as const, error: 'That email is already on the member list.' };
  member.name = input.name.trim();
  member.email = email;
  writeAccount(account);
  recordActivity(`Edited demo member ${member.name}`, member.email);
  return { ok: true as const };
}

export function updateMemberRole(memberId: string, role: OrgRole) {
  const account = readAccount();
  const member = account.members.find((item) => item.id === memberId);
  if (!member) return { ok: false as const, error: 'Member not found.' };
  if (member.role === 'Organisation Owner') return { ok: false as const, error: 'The organisation owner role stays on this account.' };
  if (role === 'Organisation Owner') return { ok: false as const, error: 'An organisation has one owner.' };
  member.role = role;
  writeAccount(account);
  recordActivity(`Changed ${member.name} to ${role}`, member.email);
  return { ok: true as const };
}

export function removeMember(memberId: string) {
  const account = readAccount();
  const member = account.members.find((item) => item.id === memberId);
  if (member?.role === 'Organisation Owner') return { ok: false as const, error: 'The demo owner stays on the directory.' };
  account.members = account.members.filter((item) => item.id !== memberId);
  writeAccount(account);
  return { ok: true as const };
}

export function createInvitation(input: { email: string; role: OrgRole }) {
  if (!input.email.includes('@')) return { ok: false as const, error: 'Use a fictional email such as member.demo@inphinity.test.' };
  const account = readAccount();
  const email = input.email.trim().toLowerCase();
  if (account.members.some((member) => member.email === email)) return { ok: false as const, error: 'That email is already a member.' };
  if (account.invitations.some((item) => item.email === email && item.status === 'Pending')) return { ok: false as const, error: 'A pending invitation already uses that email.' };
  const invitation = { id: id('inv'), email, role: input.role, status: 'Pending' as const };
  account.invitations.unshift(invitation);
  writeAccount(account);
  notify(me().email, 'Demo invitation saved', `No email was sent to ${invitation.email}.`, '/workspace/organisation/invitations');
  recordActivity(`Created a demo invitation for ${invitation.email}`, invitation.email);
  return { ok: true as const };
}

export function acceptInvitation(invitationId: string) {
  const account = readAccount();
  const invitation = account.invitations.find((item) => item.id === invitationId);
  if (!invitation) return { ok: false as const, error: 'Invitation not found.' };
  if (invitation.status === 'Accepted') return { ok: false as const, error: 'That invitation is already accepted.' };
  invitation.status = 'Accepted';
  if (!account.members.some((member) => member.email === invitation.email)) {
    account.members.push({ id: id('mem'), name: invitation.email.split('@')[0], email: invitation.email, role: invitation.role });
  }
  writeAccount(account);
  notify(me().email, 'Invitation accepted', `${invitation.email} was marked accepted in this browser. No email was sent.`, '/workspace/organisation/members');
  recordActivity(`Marked ${invitation.email} accepted in this browser`, invitation.email);
  return { ok: true as const };
}

export function addTeamMember(input: { name: string; email: string; role: OrgRole }) {
  if (!input.name.trim()) return { ok: false as const, error: 'Add a name.' };
  const account = readAccount();
  account.team.push({ id: id('tm'), name: input.name.trim(), email: input.email.trim() || 'team.demo@inphinity.test', role: input.role });
  writeAccount(account);
  recordActivity(`Added ${input.name.trim()} to the demo team`);
  return { ok: true as const };
}

export function updateTeamRole(memberId: string, role: OrgRole) {
  const account = readAccount();
  const member = account.team.find((item) => item.id === memberId);
  if (!member) return { ok: false as const, error: 'Team member not found.' };
  member.role = role;
  writeAccount(account);
  return { ok: true as const };
}

export function removeTeamMember(memberId: string) {
  const account = readAccount();
  account.team = account.team.filter((item) => item.id !== memberId);
  writeAccount(account);
  return { ok: true as const };
}

export function getSavedItems() {
  const account = readAccount();
  return {
    experts: experts.filter((expert) => account.savedExpertIds.includes(expert.id)),
    projects: listProjects().filter((project) => account.savedProjectIds.includes(project.id)),
    events: events.filter((event) => account.savedEventIds.includes(event.id)),
  };
}

export function saveEvent(eventId: string) {
  const account = readAccount();
  if (!account.savedEventIds.includes(eventId)) account.savedEventIds.push(eventId);
  writeAccount(account);
  recordActivity('Saved a demo event');
}

export function unsaveEvent(eventId: string) {
  const account = readAccount();
  account.savedEventIds = account.savedEventIds.filter((item) => item !== eventId);
  writeAccount(account);
}

export function updatePlanningChecklist(key: string, done: boolean) {
  const account = readAccount();
  account.checklist[key] = done;
  writeAccount(account);
  recordActivity(done ? `Checked “${key}”` : `Cleared “${key}”`);
}

export function checklistState() { return readAccount().checklist; }

export function listFiles() { return readAccount().files; }

export function rememberFile(file: { name: string; type: string; size: number }) {
  const account = readAccount();
  const meta = { id: id('file'), name: file.name, type: file.type || 'unknown', size: file.size };
  account.files.unshift(meta);
  writeAccount(account);
  recordActivity(`Selected “${file.name}” in this browser`);
  return meta;
}

export function forgetFile(fileId: string) {
  const account = readAccount();
  account.files = account.files.filter((item) => item.id !== fileId);
  writeAccount(account);
}

export function listPublications() { return readAccount().publications; }

export function addPublication(title: string, venue: string) {
  if (!title.trim()) return { ok: false as const, error: 'Add a title. This is not a real publication.' };
  const account = readAccount();
  account.publications.unshift({ id: id('pub'), title: title.trim(), venue: venue.trim() || 'Demo venue' });
  writeAccount(account);
  recordActivity(`Added a demo publication “${title.trim()}”`);
  return { ok: true as const };
}

export function listActivity() { return readAccount().activity; }

export function listPlatformActivity() {
  const session = me();
  if (session.role !== 'staff') return [];
  return readSharedState().activity;
}

function canVerify(session: DemoSession) {
  return session.role === 'staff' && (session.staffRole === 'Owner' || session.staffRole === 'Verification Admin');
}

function canOperate(session: DemoSession) {
  return session.role === 'staff' && (session.staffRole === 'Owner' || session.staffRole === 'Operations Admin');
}

export function listVerifications() {
  const session = me();
  if (!canVerify(session)) return [];
  return readSharedState().verifications;
}

export function listVerificationLog() {
  const session = me();
  if (!canVerify(session)) return [];
  return readSharedState().verificationLog;
}

export function decideVerification(caseId: string, status: Exclude<VerificationStatus, 'Pending'>) {
  const session = me();
  if (!canVerify(session)) return { ok: false as const, error: 'This role cannot decide verification records.' };
  const shared = readSharedState();
  const item = shared.verifications.find((entry) => entry.id === caseId);
  if (!item) return { ok: false as const, error: 'That demonstration record is not in this browser.' };
  item.status = status;
  item.decidedAt = new Date().toISOString();
  item.decidedBy = session.email;
  shared.verificationLog.unshift({ id: id('ver'), caseId, name: item.name, action: status, at: item.decidedAt, by: session.email });
  writeSharedState(shared);
  notify(session.email, 'Demonstration decision recorded', `${item.name} is marked “${status}”. This does not verify a real person or organisation.`, '/workspace/staff/verification');
  recordActivity(`Recorded a demonstration verification decision for ${item.name}`, item.id);
  return { ok: true as const };
}

export function listSupport(): SupportItem[] {
  const session = me();
  if (!canOperate(session)) return [];
  return readSharedState().support;
}

export function handleSupport(itemId: string) {
  const session = me();
  if (!canOperate(session)) return { ok: false as const, error: 'This role cannot update support items.' };
  const shared = readSharedState();
  const item = shared.support.find((entry) => entry.id === itemId);
  if (!item) return { ok: false as const, error: 'That support item is not in this browser.' };
  item.status = 'Handled';
  item.updatedAt = new Date().toISOString();
  item.updatedBy = session.email;
  writeSharedState(shared);
  notify(session.email, 'Support item updated', `${item.title} was marked handled in this browser.`, '/workspace/staff/support');
  recordActivity(`Marked a demo support item handled: ${item.title}`, item.id);
  return { ok: true as const };
}

export function noteSupport(itemId: string, note: string) {
  const session = me();
  if (!canOperate(session)) return { ok: false as const, error: 'This role cannot update support items.' };
  if (!note.trim()) return { ok: false as const, error: 'Write a local note first.' };
  const shared = readSharedState();
  const item = shared.support.find((entry) => entry.id === itemId);
  if (!item) return { ok: false as const, error: 'That support item is not in this browser.' };
  item.note = note.trim();
  item.updatedAt = new Date().toISOString();
  item.updatedBy = session.email;
  writeSharedState(shared);
  notify(session.email, 'Support note saved', `A local note was saved on “${item.title}”. Nothing was sent.`, '/workspace/staff/support');
  recordActivity(`Saved a local note on a demo support item: ${item.title}`, item.id);
  return { ok: true as const };
}

export function listOperationalProjects() {
  const session = me();
  if (session.role !== 'staff') return [];
  const created = listStoredAccounts().flatMap((entry) => entry.state.projects.map((project) => ({ ...project, ownerEmail: project.ownerEmail || entry.email })));
  return [...created, ...catalog];
}

export function listOperationalOrganisations() {
  const session = me();
  if (session.role !== 'staff') return [];
  const stored = new Map(listStoredAccounts().map((entry) => [entry.email, entry.state]));
  return demoAccounts.filter((account) => account.role === 'organisation').map((account) => {
    const state = stored.get(account.email);
    return {
      name: account.name,
      email: account.email,
      category: account.profile?.orgCategory || 'Organisation',
      members: state?.members.length ?? 0,
      pendingInvitations: state?.invitations.filter((item) => item.status === 'Pending').length ?? 0,
    };
  });
}

export function countDemoAccounts() {
  return demoAccounts.length;
}

export function completeRequest(requestId: string) {
  const session = me();
  const shared = readSharedState();
  const request = shared.requests.find((item) => item.id === requestId);
  const ownsRequest = request && (sameEmail(request.fromEmail, session.email) || (session.role === 'expert' && sameEmail(addressedExpert(request), session.email)));
  if (!request || !ownsRequest) {
    return { ok: false as const, error: 'That request is not yours.' };
  }
  if (request.status !== 'Accepted') return { ok: false as const, error: 'Only an accepted request can be marked complete.' };
  request.status = 'Completed';
  writeSharedState(shared);
  const other = sameEmail(request.fromEmail, session.email) ? addressedExpert(request) : request.fromEmail;
  if (other) notify(other, 'Request marked complete', `“${request.title}” was marked complete in this browser.`, `/workspace/${sameEmail(other, request.fromEmail) ? request.fromRole : 'expert'}/${sameEmail(other, request.fromEmail) ? inbox(request.fromRole) : 'engagements'}`);
  recordActivity(`Marked “${request.title}” complete in this browser`, request.id);
  return { ok: true as const };
}
