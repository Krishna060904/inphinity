'use client';

import { useState } from 'react';
import EmptyState from '@/components/ui/EmptyState';
import Link from 'next/link';
import { ENGINEERING_DOMAINS } from '@/lib/demo/types';
import { getExpert, isSavedExpert, listExperts, saveExpert, submitRequest, unsaveExpert } from '@/lib/demo/services';
import { useDemoTick } from '@/lib/demo/useDemo';
import FilePicker from './FilePicker';

export default function ExpertsScreen({ query, collaborator }: { query: string; collaborator?: boolean }) {
  useDemoTick();
  const [domain, setDomain] = useState('');
  const [openId, setOpenId] = useState('');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const rows = listExperts({ query, domain });
  const open = openId ? getExpert(openId) : null;

  function send(event: React.FormEvent) {
    event.preventDefault();
    const result = submitRequest({ expertId: openId, title, note });
    setMessage(result.ok ? `Request saved in this browser. Only ${open?.name ?? 'the selected expert'} can review it.` : result.error);
    if (result.ok) { setTitle(''); setNote(''); }
  }

  return (
    <div className="stack">
      {message ? <p className="form-ok" role="status">{message}</p> : null}
      <label className="field"><span>Domain</span>
        <select value={domain} onChange={(event) => setDomain(event.target.value)}>
          <option value="">All domains</option>
          {ENGINEERING_DOMAINS.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      {rows.length === 0 ? <EmptyState title="No demo profiles match" text="Clear the search or domain filter to see the fictional directory. These profiles are not real people." /> : (
        <div className="tiles">
          {rows.map((expert) => (
            <article key={expert.id} className="card">
              <span className="pill">Demo profile</span>
              <h3>{expert.name}</h3>
              <p className="small">{expert.domains.join(' · ')}</p>
              <div className="row-actions">
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => setOpenId(expert.id)}>View</button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => (isSavedExpert(expert.id) ? unsaveExpert(expert.id) : saveExpert(expert.id))}>{isSavedExpert(expert.id) ? 'Unsave' : 'Save'}</button>
                <Link className="btn btn--ghost btn--sm" href={`/explore/experts/${expert.id}`}>Public page</Link>
              </div>
            </article>
          ))}
        </div>
      )}
      {open ? (
        <form className="card stack" onSubmit={send}>
          <h2>{open.name}</h2>
          <p className="small">{open.bio}</p>
          <p className="small">Addressed account: {open.email} · Demo</p>
          <p className="small">{open.skills.join(' · ')} · {open.availability} · {open.trl}</p>
          <h3>{collaborator ? 'Request collaboration' : 'Request a consultation'}</h3>
          <label className="field"><span>Title</span><input value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
          <label className="field"><span>What decision do you need?</span><textarea value={note} onChange={(event) => setNote(event.target.value)} rows={3} /></label>
          <button className="btn btn--primary" type="submit">Submit demo request</button>
        </form>
      ) : null}
      <FilePicker />
    </div>
  );
}
