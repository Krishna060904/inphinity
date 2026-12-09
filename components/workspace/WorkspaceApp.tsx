'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import Logo from '@/components/Logo';
import { Icon } from '@/components/Icons';
import MobileDrawer from '@/components/MobileDrawer';
import { navFor, navGroup, welcome, type NavItem } from '@/lib/demo/nav';
import { listOpportunities, staffSections, unreadCount } from '@/lib/demo/services';
import { clearSession, readPreference, readSession } from '@/lib/demo/session';
import type { DemoRole, DemoSession } from '@/lib/demo/types';
import { useDemoTick } from '@/lib/demo/useDemo';
import ExpertsScreen from './sections/ExpertsScreen';
import MessagesScreen from './sections/MessagesScreen';
import NotificationsScreen from './sections/NotificationsScreen';
import OverviewScreen from './sections/OverviewScreen';
import PeopleScreen from './sections/PeopleScreen';
import PlanningScreen from './sections/PlanningScreen';
import ProfileScreen from './sections/ProfileScreen';
import ProjectsScreen from './sections/ProjectsScreen';
import OperationsScreen from './sections/OperationsScreen';
import RequestsScreen from './sections/RequestsScreen';
import SecurityScreen from './sections/SecurityScreen';
import SavedScreen from './sections/SavedScreen';
import SettingsScreen from './sections/SettingsScreen';
import StaffScreen from './sections/StaffScreen';
import EmptyState from '@/components/ui/EmptyState';

export default function WorkspaceApp({ role, section }: { role: DemoRole; section: string }) {
  const router = useRouter();
  const tick = useDemoTick();
  const [session, setSession] = useState<DemoSession | null | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState('');
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const current = readSession();
    if (!current) { router.replace('/sign-in'); return; }
    if (current.role !== role) { router.replace(`/workspace/${current.role}`); return; }
    setSession(current);
  }, [role, router, tick]);

  useEffect(() => {
    document.documentElement.classList.toggle('is-compact', readPreference('inphinity_demo_compact') === '1');
    return () => document.documentElement.classList.remove('is-compact');
  }, [tick]);

  if (session === undefined) return <main className="section"><p>Loading workspace…</p></main>;
  if (!session) return null;

  const nav = navFor(session).filter((item) => role !== 'staff' || !session.staffRole || staffSections[session.staffRole].includes(item.slug));
  const current = nav.find((item) => item.slug === section);
  if (!current) return <main className="section"><p>This role cannot open that section.</p><p><a href={`/workspace/${role}`}>Back to overview</a></p></main>;
  const intro = welcome[role];
  const notices = unreadCount();

  function signOut() {
    clearSession();
    router.push('/');
  }

  return (
    <div className="app">
      <aside className="app__side">
        <div className="app__brand"><Logo href="/" /><span className="xsmall muted">{intro.title}</span></div>
        <nav className="app__nav" aria-label="Workspace">
          <NavLinks items={nav} role={role} current={current.slug} />
        </nav>
        <div className="app__user">
          <div className="avatar">{session.name.slice(0, 1)}</div>
          <div><div className="small semibold">{session.name}</div><div className="xsmall muted">{session.staffRole || role}</div></div>
        </div>
      </aside>
      <div className="app__main">
        <header className="app__top">
          <button type="button" className="menu-btn menu-btn--app" aria-label="Open navigation" onClick={() => setOpen(true)}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          </button>
          <div className="app__heading">
            <p className="xsmall muted">Workspace / {intro.title} / {current.label}</p>
            <h1 className="page-title">{current.label}</h1>
          </div>
          <div className="app__tools">
            <label className="sr-only" htmlFor="ws-search">Search</label>
            <input id="ws-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" />
            <Link className="btn btn--ghost btn--sm" href={`/workspace/${role}/notifications`}>Notices{notices ? ` (${notices})` : ''}</Link>
            <button type="button" className="btn btn--ghost btn--sm" aria-expanded={menu} onClick={() => setMenu((value) => !value)}>{session.name}</button>
            {menu ? (
              <div className="menu-pop" role="menu">
                {role === 'staff' ? null : <Link href={`/workspace/${role}/profile`} role="menuitem" onClick={() => setMenu(false)}>Profile</Link>}
                <button type="button" role="menuitem" onClick={signOut}>Sign out</button>
              </div>
            ) : null}
          </div>
        </header>
        <MobileDrawer open={open} title={intro.title} onClose={close}>
          <nav className="drawer__nav">
            <NavLinks items={nav} role={role} current={current.slug} onClick={close} />
          </nav>
          <button type="button" className="btn btn--secondary btn--block" onClick={signOut}>Sign out</button>
        </MobileDrawer>
          <div className="app__body">
          <p className="notice">Changes stay in this browser tab.</p>
          {query.trim() && !['projects', 'research', 'experts', 'collaboration', 'opportunities', 'operations'].includes(current.slug) ? <p className="notice">Search does not filter this page.</p> : null}
          <Screen role={role} slug={current.slug} query={query} />
        </div>
      </div>
    </div>
  );
}

function NavLinks({ items, role, current, onClick }: { items: NavItem[]; role: DemoRole; current: string; onClick?: () => void }) {
  let previous = '';
  return items.map((item) => {
    const group = navGroup(role, item.slug);
    const show = group !== previous;
    previous = group;
    const href = item.slug === 'overview' ? `/workspace/${role}` : `/workspace/${role}/${item.slug}`;
    return (
      <span key={item.slug} className="nav-slot">
        {show ? <p className="app__group">{group}</p> : null}
        <Link href={href} className={onClick ? undefined : 'app__link'} aria-current={item.slug === current ? 'page' : undefined} onClick={onClick}>
          {onClick ? null : <Icon name={item.icon} />}{item.label}
        </Link>
      </span>
    );
  });
}

function Screen({ role, slug, query }: { role: DemoRole; slug: string; query: string }) {
  if (slug === 'overview') return <OverviewScreen role={role} />;
  if (slug === 'projects') return <ProjectsScreen kind="project" query={query} />;
  if (slug === 'research') return <ProjectsScreen kind="research" query={query} />;
  if (slug === 'experts' || slug === 'collaboration') return <ExpertsScreen query={query} collaborator={slug === 'collaboration'} />;
  if (slug === 'requests') return <RequestsScreen mode="inbox" />;
  if (slug === 'reviews' && role === 'expert') return <ExpertReviews />;
  if (slug === 'consultations' && role === 'expert') return <RequestsScreen mode="consultations" />;
  if (slug === 'consultations') return <RequestsScreen mode="mine" />;
  if (slug === 'proposals') return <RequestsScreen mode="proposals" />;
  if (slug === 'engagements') return <RequestsScreen mode="engagements" />;
  if (slug === 'saved') return <SavedScreen />;
  if (slug === 'messages') return <MessagesScreen />;
  if (slug === 'notifications') return <NotificationsScreen />;
  if (slug === 'profile') return <ProfileScreen />;
  if (slug === 'settings') return <SettingsScreen />;
  if (slug === 'members') return <PeopleScreen kind="members" />;
  if (slug === 'invitations') return <PeopleScreen kind="invitations" />;
  if (slug === 'team') return <PeopleScreen kind="team" />;
  if (slug === 'opportunities') return <OpportunityBoard query={query} />;
  if (role === 'expert' && slug === 'verification') return <ExpertVerification />;
  if (role === 'staff' && slug === 'operations') return <OperationsScreen query={query} />;
  if (role === 'staff' && slug === 'security') return <SecurityScreen />;
  if (role === 'staff') return <StaffScreen slug={slug} />;
  if (slug === 'support') return <StaffScreen slug="support" />;
  return <PlanningScreen slug={slug} />;
}

function ExpertReviews() {
  return (
    <article className="card stack">
      <h2>Reviews are not stored separately</h2>
      <p>This preview does not collect review comments. Completed consultations stay under Active Engagements.</p>
      <Link className="btn btn--secondary btn--sm" href="/workspace/expert/engagements">Active Engagements</Link>
    </article>
  );
}

function ExpertVerification() {
  return (
    <article className="card stack">
      <span className="pill">Demo · Not verified</span>
      <h2>This account cannot verify itself</h2>
      <p>Demonstration verification is decided by an Owner or a Verification Admin. This page does not approve, decline, or publish a professional credential.</p>
      <p className="small">Directory profiles stay labelled as fictional demo records. A staff decision in this browser does not verify a real person.</p>
    </article>
  );
}

function OpportunityBoard({ query }: { query: string }) {
  const needle = query.trim().toLowerCase();
  const rows = listOpportunities().filter((item) => !needle || `${item.title} ${item.summary}`.toLowerCase().includes(needle));
  if (!rows.length) return <EmptyState title="No opportunities match" text="Clear the search to see the demonstration list. These calls do not collect applications." />;
  return <div className="tiles">{rows.map((item) => <article key={item.id} className="card"><span className="pill">Demo</span><h3>{item.title}</h3><p>{item.summary}</p><p className="small">{item.domain} · {item.org}</p></article>)}</div>;
}
