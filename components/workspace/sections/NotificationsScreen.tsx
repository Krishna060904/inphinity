'use client';

import Link from 'next/link';
import EmptyState from '@/components/ui/EmptyState';
import { listNotifications, markAllNotificationsRead, markNotificationRead } from '@/lib/demo/services';
import { useDemoTick } from '@/lib/demo/useDemo';

export default function NotificationsScreen() {
  useDemoTick();
  const notes = listNotifications();
  return (
    <div className="stack">
      <button type="button" className="btn btn--secondary btn--sm" onClick={() => markAllNotificationsRead()} disabled={notes.every((note) => note.read)}>Mark all as read</button>
      {notes.length === 0 ? <EmptyState title="No notices yet" text="Actions such as a consultation, an invitation, or a verification decision add a notice for this account." /> : notes.map((note) => (
        <article key={note.id} className="card">
          <span className="pill">{note.read ? 'Read' : 'Unread'}</span>
          <h3>{note.title}</h3>
          <p className="small">{note.body}</p>
          <div className="row-actions">
            {!note.read ? <button type="button" className="btn btn--ghost btn--sm" onClick={() => markNotificationRead(note.id)}>Mark as read</button> : null}
            {note.href ? <Link href={note.href}>Open</Link> : null}
          </div>
        </article>
      ))}
    </div>
  );
}
