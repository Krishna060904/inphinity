'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useState, type ReactNode } from 'react';
import Logo from './Logo';
import { Icon, type IconName } from './Icons';
import MobileDrawer from './MobileDrawer';

export type Role = 'student' | 'mentor' | 'admin';

const nav: Record<Role, { href: string; label: string; icon: IconName }[]> = {
  student: [
    { href: '/student', label: 'Overview', icon: 'grid' },
    { href: '/student/new', label: 'New mission request', icon: 'plus' },
    { href: '/mentors', label: 'Find mentors', icon: 'search' },
    { href: '/sessions', label: 'Sessions', icon: 'video' },
  ],
  mentor: [
    { href: '/mentor', label: 'Workspace', icon: 'grid' },
    { href: '/mentor/apply', label: 'Verification', icon: 'defence' },
    { href: '/mentors', label: 'Mentor directory', icon: 'user' },
    { href: '/sessions', label: 'Sessions', icon: 'video' },
  ],
  admin: [
    { href: '/admin', label: 'Operations console', icon: 'chart' },
    { href: '/mentors', label: 'Mentor directory', icon: 'user' },
  ],
};

export type Person = { name: string; role: string; initials: string };

function NavLinks({ role, pathname, onNavigate }: { role: Role; pathname: string; onNavigate?: () => void }) {
  return (
    <>
      {nav[role].map((item) => (
        <Link key={item.href + item.label} href={item.href} className="app__link" aria-current={pathname === item.href ? 'page' : undefined} onClick={onNavigate}>
          <Icon name={item.icon} />
          {item.label}
        </Link>
      ))}
    </>
  );
}

export default function AppShellView({ role, title, person, children }: { role: Role; title: string; person: Person; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  const signOut = async () => {
    setBusy(true);
    try { await fetch('/api/auth/logout', { method: 'POST' }); } finally { router.push('/'); router.refresh(); }
  };

  const workspace = role === 'student' ? 'Student workspace' : role === 'mentor' ? 'Mentor workspace' : 'Admin console';

  return (
    <div className="app">
      <aside className="app__side">
        <div className="app__brand">
          <Logo href="/" />
          <span className="xsmall muted">{workspace}</span>
        </div>
        <nav className="app__nav app__nav--desktop" aria-label={`${role} navigation`}>
          <NavLinks role={role} pathname={pathname} />
        </nav>
        <div className="app__user">
          <div className="avatar">{person.initials}</div>
          <div style={{ minWidth: 0 }}>
            <div className="small semibold">{person.name}</div>
            <div className="xsmall muted">{person.role}</div>
          </div>
        </div>
      </aside>
      <div className="app__main">
        <div className="app__top">
          <div className="app__who" aria-label="Signed in as">
            <div className="avatar avatar--sm">{person.initials}</div>
            <div style={{ minWidth: 0 }}>
              <div className="small semibold">{person.name}</div>
              <div className="xsmall muted">{person.role}</div>
            </div>
          </div>
          <span className="small semibold app__title">{title}</span>
          <div className="row app__top-actions" style={{ ['--gap' as string]: '12px' }}>
            <Link href="/contact" className="btn btn--ghost btn--sm">Contact</Link>
            <button type="button" className="btn btn--ghost btn--sm" onClick={signOut} disabled={busy}>Sign out</button>
          </div>
          <button
            type="button"
            className="menu-btn menu-btn--app"
            aria-label="Open workspace menu"
            aria-expanded={open}
            aria-controls="workspace-menu"
            onClick={() => setOpen(true)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
        <MobileDrawer open={open} title={workspace} onClose={close}>
          <div className="drawer__user">
            <div className="avatar">{person.initials}</div>
            <div style={{ minWidth: 0 }}>
              <div className="small semibold">{person.name}</div>
              <div className="xsmall muted">{person.role}</div>
            </div>
          </div>
          <nav id="workspace-menu" className="drawer__nav" aria-label={`${role} navigation`}>
            <NavLinks role={role} pathname={pathname} onNavigate={close} />
          </nav>
          <div className="drawer__actions">
            <Link href="/contact" className="btn btn--secondary btn--block" onClick={close}>Contact</Link>
            <button type="button" className="btn btn--primary btn--block" onClick={signOut} disabled={busy}>Sign out</button>
          </div>
        </MobileDrawer>
        <div className="app__content">{children}</div>
      </div>
    </div>
  );
}
