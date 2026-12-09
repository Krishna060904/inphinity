'use client';

import { useState } from 'react';
import EmptyState from '@/components/ui/EmptyState';
import { completeRequest, createProposal, decideProposal, getExpert, listProposals, listRequests } from '@/lib/demo/services';
import { readSession } from '@/lib/demo/session';
import { useDemoTick } from '@/lib/demo/useDemo';

export default function RequestsScreen({ mode }: { mode: 'inbox' | 'mine' | 'proposals' | 'engagements' | 'consultations' }) {
  useDemoTick();
  const session = readSession();
  const [summary, setSummary] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const requests = listRequests();
  const received = listProposals('received');
  const sent = listProposals('sent');

  function propose(requestId: string) {
    const result = createProposal(requestId, summary[requestId] || '');
    setMessage({ text: result.ok ? 'Proposal saved in this browser. The requester can accept or reject it.' : result.error, ok: result.ok });
  }

  const engagements = requests.filter((item) => item.status === 'Accepted' || item.status === 'Completed');
  const consultations = requests.filter((item) => item.status === 'Proposal Received' || item.status === 'Accepted' || item.status === 'Completed');
  const visible = mode === 'engagements' ? engagements : mode === 'consultations' ? consultations : requests;

  return (
    <div className="stack">
      {message ? <p className={message.ok ? 'form-ok' : 'form-error'} role={message.ok ? 'status' : 'alert'}>{message.text}</p> : null}
      {mode !== 'proposals' && visible.length === 0 ? (
        <EmptyState
          title={mode === 'engagements' ? 'No active engagements' : mode === 'consultations' ? 'No consultations yet' : mode === 'inbox' ? 'No requests addressed here' : 'No consultation requests yet'}
          text={mode === 'engagements' ? 'An accepted consultation will appear here.' : mode === 'consultations' ? 'A consultation appears here after a proposal is sent.' : mode === 'inbox' ? 'Only a request sent to this expert account is listed.' : 'Discover an expert and request technical guidance.'}
          href={mode === 'mine' ? `/workspace/${session?.role === 'organisation' ? 'organisation' : 'individual'}/experts` : undefined}
          action={mode === 'mine' ? 'Find an expert' : undefined}
        />
      ) : null}
      {mode !== 'proposals' && visible.map((request) => {
        const expert = getExpert(request.expertId);
        const proposal = [...received, ...sent].find((item) => item.requestId === request.id);
        return (
          <article key={request.id} className="card stack">
            <span className="pill">Demo · {request.status}</span>
            <h2>{request.title}</h2>
            <p className="small">{request.fromName} · {expert?.name ?? 'Demo expert'} · {new Date(request.createdAt).toLocaleString()}</p>
            <p>{request.note || 'No extra note.'}</p>
            {proposal ? <p className="small">Proposal ({proposal.status}): {proposal.summary}</p> : null}
            {session?.role === 'expert' && request.status === 'Pending' ? (
              <div className="stack">
                <label className="field"><span>Proposal summary</span><textarea value={summary[request.id] ?? ''} onChange={(event) => setSummary({ ...summary, [request.id]: event.target.value })} rows={3} /></label>
                <button type="button" className="btn btn--primary btn--sm" onClick={() => propose(request.id)}>Submit demo proposal</button>
              </div>
            ) : null}
            {proposal && proposal.toEmail.toLowerCase() === session?.email.toLowerCase() && proposal.status === 'Pending' ? (
              <div className="row-actions">
                <button type="button" className="btn btn--primary btn--sm" onClick={() => { const result = decideProposal(proposal.id, 'Accepted'); setMessage({ text: result.ok ? 'Accepted in this browser.' : result.error, ok: result.ok }); }}>Accept</button>
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => { const result = decideProposal(proposal.id, 'Rejected'); setMessage({ text: result.ok ? 'Rejected in this browser.' : result.error, ok: result.ok }); }}>Reject</button>
              </div>
            ) : null}
            {request.status === 'Accepted' && (request.fromEmail.toLowerCase() === session?.email.toLowerCase() || (session?.role === 'expert' && (request.expertEmail || '').toLowerCase() === session.email.toLowerCase())) ? (
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => { const result = completeRequest(request.id); setMessage({ text: result.ok ? 'Marked complete in this browser.' : result.error, ok: result.ok }); }}>Mark complete</button>
            ) : null}
          </article>
        );
      })}
      {mode === 'proposals' ? (
        <>
          <h2>Sent</h2>
          {sent.length === 0 ? <EmptyState title="No proposals sent" text="A proposal appears here after you answer a request addressed to this expert." /> : sent.map((item) => <article key={item.id} className="card"><span className="pill">Demo · {item.status}</span><p>{item.summary}</p></article>)}
          <h2>Received</h2>
          {received.length === 0 ? <EmptyState title="No proposals received" text="A proposal appears here when an expert answers a consultation you sent." /> : received.map((item) => (
            <article key={item.id} className="card stack">
              <span className="pill">Demo · {item.status}</span>
              <p>{item.summary}</p>
              {item.status === 'Pending' ? (
                <div className="row-actions">
                  <button type="button" className="btn btn--primary btn--sm" onClick={() => { const result = decideProposal(item.id, 'Accepted'); setMessage({ text: result.ok ? 'Accepted in this browser.' : result.error, ok: result.ok }); }}>Accept</button>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => { const result = decideProposal(item.id, 'Rejected'); setMessage({ text: result.ok ? 'Rejected in this browser.' : result.error, ok: result.ok }); }}>Reject</button>
                </div>
              ) : null}
            </article>
          ))}
        </>
      ) : null}
    </div>
  );
}
