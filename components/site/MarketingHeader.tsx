'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useState } from 'react';
import Logo from '@/components/Logo';
import MobileDrawer from '@/components/MobileDrawer';

const links = [
  { href: '/', label: 'Home' },
  { href: '/explore/experts', label: 'Explore Experts' },
  { href: '/explore/projects', label: 'Explore Projects' },
  { href: '/research', label: 'Research' },
  { href: '/opportunities', label: 'Opportunities' },
  { href: '/knowledge', label: 'Knowledge Hub' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
];

export default function MarketingHeader() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const path = usePathname();
  const current = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Logo />
        <nav className="nav nav--desktop" aria-label="Main">
          {links.map((l) => <Link key={l.href} href={l.href} className={current(l.href) ? 'is-active' : undefined} aria-current={current(l.href) ? 'page' : undefined}>{l.label}</Link>)}
        </nav>
        <div className="header-actions header-actions--desktop">
          <Link href="/sign-in" className="btn btn--ghost btn--sm">Sign In</Link>
          <Link href="/join" className="btn btn--primary btn--sm">Get Started</Link>
        </div>
        <button type="button" className="menu-btn menu-btn--public" aria-label="Open menu" aria-expanded={open} aria-controls="public-menu" onClick={() => setOpen(true)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </div>
      <MobileDrawer open={open} title="Menu" onClose={close}>
        <nav id="public-menu" className="drawer__nav" aria-label="Main">
          {links.map((l) => <Link key={l.href} href={l.href} onClick={close} aria-current={current(l.href) ? 'page' : undefined}>{l.label}</Link>)}
        </nav>
        <div className="drawer__actions">
          <Link href="/sign-in" className="btn btn--secondary btn--block" onClick={close}>Sign In</Link>
          <Link href="/join" className="btn btn--primary btn--block" onClick={close}>Get Started</Link>
        </div>
      </MobileDrawer>
    </header>
  );
}
