'use client';

import Link from 'next/link';
import { useCallback, useState } from 'react';
import Logo from './Logo';
import MobileDrawer from './MobileDrawer';

const links = [
  { href: '/#how', label: 'How it works' },
  { href: '/#domains', label: 'Domains' },
  { href: '/#readiness', label: 'Technology readiness' },
  { href: '/mentors', label: 'Mentors' },
  { href: '/#security', label: 'Security' },
];

export default function PublicHeader({ home }: { home: string | null }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Logo />
        <nav className="nav nav--desktop" aria-label="Main">
          {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
        </nav>
        <div className="header-actions header-actions--desktop">
          {home ? (
            <Link href={home} className="btn btn--primary btn--sm">Open workspace</Link>
          ) : (
            <>
              <Link href="/sign-in" className="btn btn--ghost btn--sm">Sign in</Link>
              <Link href="/register" className="btn btn--primary btn--sm">Create account</Link>
            </>
          )}
        </div>
        <button
          type="button"
          className="menu-btn menu-btn--public"
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="public-menu"
          onClick={() => setOpen(true)}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </div>
      <MobileDrawer open={open} title="Menu" onClose={close}>
        <nav id="public-menu" className="drawer__nav" aria-label="Main">
          {links.map((l) => <Link key={l.href} href={l.href} onClick={close}>{l.label}</Link>)}
        </nav>
        <div className="drawer__actions">
          {home ? (
            <Link href={home} className="btn btn--primary btn--block" onClick={close}>Open workspace</Link>
          ) : (
            <>
              <Link href="/sign-in" className="btn btn--secondary btn--block" onClick={close}>Sign in</Link>
              <Link href="/register" className="btn btn--primary btn--block" onClick={close}>Create account</Link>
            </>
          )}
        </div>
      </MobileDrawer>
    </header>
  );
}
