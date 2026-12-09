'use client';

import { useState } from 'react';
import { staffSections, decideVerification, handleSupport, listSupport, listVerificationLog, listVerifications, noteSupport } from '@/lib/demo/services';
import type { StaffRole } from '@/lib/demo/types';
import { useDemoTick } from '@/lib/demo/useDemo';
import EmptyState from '@/components/ui/EmptyState';

const staffRoles: StaffRole[] = ['Owner', 'Operations Admin', 'Verification Admin'];

export default function StaffScreen({ slug }: { slug: string }) {
  useDemoTick();
  const [pendingId, setPendingId] = useState('');
  const [pendingStatus, setPendingStatus] = useState<'Approved in this browser' | 'Declined in this browser' | ''>('');
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  function report(result: { ok: true } | { ok: false; error: string }, success: string) {
    setMessage({ text: result.ok ? success : result.error, ok: result.ok });
  }
  const [note, setNote] = useState<Record<string, string>>({});

  if (slug === 'staff') {
    return (
      <div className="stack">
        <p>Staff accounts are assigned internally. Public registration does not create them, and this page does not add a sign-in.</p>
        {staffRoles.map((role) => (
          <article key={role} className="card">
            <span className="pill">Demo</span>
            <h2>{role}</h2>
            <p className="small">Permitted sections: {staffSections[role].join(', ')}.</p>
          </article>
        ))}
      </div>
    );
  }

  if (slug === 'support') {
    const items = listSupport();
    return (
      <div className="stack">
        <p>Support items are demonstration notes in this browser. Marking one handled does not contact a person.</p>
        {message ? <p className={message.ok ? 'form-ok' : 'form-error'} role={message.ok ? 'status' : 'alert'}>{message.text}</p> : null}
        {items.length === 0 ? <EmptyState title="No support items" text="Demonstration support notes stored in this browser tab appear here." /> : items.map((item) => (
          <article key={item.id} className="card stack">
            <span className="pill">Demo · {item.status}</span>
            <h2>{item.title}</h2>
            <p>{item.body}</p>
            {item.note ? <p className="small">Local note: {item.note}</p> : null}
            {item.updatedAt ? <p className="xsmall">{item.updatedBy} · {new Date(item.updatedAt).toLocaleString()}</p> : null}
            {item.status === 'Open' ? <button type="button" className="btn btn--secondary btn--sm" onClick={() => report(handleSupport(item.id), 'Marked handled in this browser.')}>Mark handled</button> : null}
            <label className="field"><span>Local internal note</span><textarea value={note[item.id] ?? ''} onChange={(event) => setNote({ ...note, [item.id]: event.target.value })} rows={3} /></label>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => report(noteSupport(item.id, note[item.id] || ''), 'Local note saved in this browser. Nothing was sent.')}>Save note</button>
          </article>
        ))}
      </div>
    );
  }

  const records = listVerifications();
  const history = listVerificationLog();
  return (
    <div className="stack">
      <p>Decisions apply to demonstration records only. Approving one does not verify a real person or organisation.</p>
      {message ? <p className={message.ok ? 'form-ok' : 'form-error'} role={message.ok ? 'status' : 'alert'}>{message.text}</p> : null}
      {records.length === 0 ? <EmptyState title="No verification records" text="This role can only see demonstration applications that its permissions allow." /> : records.map((item) => (
        <article key={item.id} className="card stack">
          <span className="pill">Demo · {item.status}</span>
          <h2>{item.name}</h2>
          <p className="small">{item.kind}</p>
          {item.decidedAt ? <p className="xsmall">{item.decidedBy} · {new Date(item.decidedAt).toLocaleString()}</p> : <p className="xsmall">Pending</p>}
          {pendingId === item.id ? (
            <div className="row-actions">
              <p>Record “{pendingStatus}” for this demonstration? This stays in the current browser tab.</p>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => { const result = decideVerification(item.id, pendingStatus || 'Approved in this browser'); report(result, 'Decision saved in this browser.'); setPendingId(''); }}>Confirm</button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPendingId('')}>Cancel</button>
            </div>
          ) : (
            <div className="row-actions">
              <button type="button" className="btn btn--primary btn--sm" onClick={() => { setPendingId(item.id); setPendingStatus('Approved in this browser'); }}>Approve</button>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => { setPendingId(item.id); setPendingStatus('Declined in this browser'); }}>Decline</button>
            </div>
          )}
        </article>
      ))}
      <h2>Verification history</h2>
      {history.length === 0 ? <EmptyState title="No decisions recorded" text="Approving or declining a demonstration record writes a line here for this browser tab." /> : (
        <ol className="steps">{history.map((item) => <li key={item.id}>{item.name}: {item.action} <span className="xsmall">{item.by} · {new Date(item.at).toLocaleString()}</span></li>)}</ol>
      )}
    </div>
  );
}
