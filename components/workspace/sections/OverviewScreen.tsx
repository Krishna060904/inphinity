'use client';

import Link from 'next/link';
import EmptyState from '@/components/ui/EmptyState';
import { welcome } from '@/lib/demo/nav';
import { countDemoAccounts, listActivity, listNotifications, listPlatformActivity, listProjects, listRequests, listSupport, listVerifications, unreadCount } from '@/lib/demo/services';
import { readSession } from '@/lib/demo/session';
import type { DemoRole } from '@/lib/demo/types';
import { useDemoTick } from '@/lib/demo/useDemo';

export default function OverviewScreen({ role }: { role: DemoRole }) {
  useDemoTick();
  const session = readSession();
  const intro = welcome[role];
  const staffRole = session?.staffRole;
  const openRequests = listRequests().filter((item) => item.status === 'Pending' || item.status === 'Proposal Received').length;
  const counts = staffRole === 'Owner'
    ? [
      ['Demo accounts', String(countDemoAccounts())],
      ['Projects in view', String(listProjects().length)],
      ['Open requests', String(openRequests)],
      ['Pending verification', String(listVerifications().filter((item) => item.status === 'Pending').length)],
      ['Open support items', String(listSupport().filter((item) => item.status === 'Open').length)],
    ]
    : staffRole === 'Verification Admin'
      ? [
        ['Pending verification', String(listVerifications().filter((item) => item.status === 'Pending').length)],
        ['Unread notices', String(unreadCount())],
      ]
      : staffRole === 'Operations Admin'
        ? [
          ['Open requests', String(openRequests)],
          ['Open support items', String(listSupport().filter((item) => item.status === 'Open').length)],
          ['Unread notices', String(unreadCount())],
        ]
        : [
          ['Projects in this session', String(listProjects({ mine: true }).length)],
          ['Open requests', String(openRequests)],
          ['Unread notices', String(unreadCount())],
        ];
  const activity = (role === 'staff' ? listPlatformActivity() : listActivity()).slice(0, 4);
  const notes = listNotifications().slice(0, 3);
  return (
    <div className="stack">
      <p className="lede">{intro.text}</p>
      <div className="row-actions">{intro.actions.map((action) => <Link key={action.href} className="btn btn--secondary btn--sm" href={action.href}>{action.label}</Link>)}</div>
      <div className="tiles">
        {counts.map(([label, value]) => <article key={label} className="card"><h2 className="small">{label}</h2><p className="display-num">{value}</p><p className="xsmall">Demo</p></article>)}
      </div>
      <h2>Recent activity</h2>
      {activity.length === 0 ? <EmptyState title="No activity yet" text="Work you do in this browser will be listed here. Earlier history is not invented." /> : <ul className="plain">{activity.map((item) => <li key={item.id}>{item.text} <span className="xsmall">{item.actor ? `${item.actor} · ` : ''}{new Date(item.at).toLocaleString()}</span></li>)}</ul>}
      <h2>Notices</h2>
      {notes.length === 0 ? <EmptyState title="No notices yet" text="This account has no demonstration notices in this browser tab." /> : notes.map((note) => <p key={note.id}>{note.title}</p>)}
    </div>
  );
}
