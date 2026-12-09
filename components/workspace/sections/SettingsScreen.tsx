'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { clearSession, readPreference, readSession, writePreference } from '@/lib/demo/session';

export default function SettingsScreen() {
  const router = useRouter();
  const session = readSession();
  const [compact, setCompact] = useState(readPreference('inphinity_demo_compact') === '1');
  const classification = session?.profile.profileType || session?.profile.orgCategory || session?.profile.professionalCategory;

  function toggle(next: boolean) {
    setCompact(next);
    writePreference('inphinity_demo_compact', next ? '1' : '0');
    document.documentElement.classList.toggle('is-compact', next);
  }

  return (
    <div className="card stack">
      <p>Signed in as {session?.email}.</p>
      <p>Account type: {session?.staffRole || session?.role}.{classification ? ` Profile: ${classification}.` : ''}</p>
      <p>This is a prototype session in this browser tab. The password is not kept. Sign-out removes the session.</p>
      <label className="check">
        <input type="checkbox" checked={compact} onChange={(event) => toggle(event.target.checked)} />
        Prefer compact lists on this browser
      </label>
      <p className="xsmall">That preference is stored in local storage and changes spacing in this browser. It does not change text size.</p>
      <button type="button" className="btn btn--secondary" onClick={() => { clearSession(); router.push('/'); }}>Sign out</button>
    </div>
  );
}
