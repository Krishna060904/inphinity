'use client';

import { readSession } from '@/lib/demo/session';
import { useDemoTick } from '@/lib/demo/useDemo';

const checks = [
  'The session lives in this browser tab and ends on sign-out or when the tab closes.',
  'The password is checked in the browser and is not written to storage.',
  'Staff sign-in is separate from public sign-in.',
  'A role can open only the sections listed for that role.',
  'Demonstration records are labelled Demo and are not production evidence.',
];

export default function SecurityScreen() {
  useDemoTick();
  const session = readSession();
  return (
    <div className="stack">
      <p>This is a prototype-only view of the current demo session. It does not monitor a live system, export an audit log, provide multi-factor authentication, or certify the platform.</p>
      <article className="card stack">
        <h2>Current demo session</h2>
        <dl className="kv">
          <dt>Signed in as</dt><dd>{session?.email}</dd>
          <dt>Name</dt><dd>{session?.name}</dd>
          <dt>Workspace role</dt><dd>{session?.staffRole || session?.role}</dd>
          <dt>Session state</dt><dd>{session ? 'Present in this tab' : 'No session'}</dd>
        </dl>
      </article>
      <article className="card stack">
        <h2>How this preview stores a session</h2>
        <ul className="plain">
          <li>The session is kept in session storage for this tab. It is not a server login.</li>
          <li>Sign-out removes that session. Saved demonstration records for the email can remain in the tab until it closes.</li>
          <li>The password is never stored. This page does not show a password or any other credential.</li>
          <li>Remembered email, when used on the public form, is only an email address in local storage.</li>
        </ul>
      </article>
      <article className="card stack">
        <h2>Security checklist</h2>
        <ul className="plain">{checks.map((item) => <li key={item}>{item}</li>)}</ul>
      </article>
    </div>
  );
}
