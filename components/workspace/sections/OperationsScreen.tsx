'use client';

import { useState } from 'react';
import { listOperationalOrganisations, listOperationalProjects, listPlatformActivity, listRequests, listSupport } from '@/lib/demo/services';
import { useDemoTick } from '@/lib/demo/useDemo';
import EmptyState from '@/components/ui/EmptyState';

export default function OperationsScreen({ query }: { query: string }) {
  useDemoTick();
  const [status, setStatus] = useState('');
  const [openId, setOpenId] = useState('');
  const projects = listOperationalProjects().filter((project) => {
    const statusOk = !status || project.status === status;
    const needle = query.trim().toLowerCase();
    const text = `${project.title} ${project.summary} ${project.domain}`.toLowerCase();
    return statusOk && (!needle || text.includes(needle));
  });
  const statuses = [...new Set(listOperationalProjects().map((project) => project.status))];
  const requests = listRequests().filter((item) => item.status === 'Pending' || item.status === 'Proposal Received');
  const organisations = listOperationalOrganisations();
  const invitations = organisations.reduce((sum, item) => sum + item.pendingInvitations, 0);
  const activity = listPlatformActivity().slice(0, 8);
  const support = listSupport().filter((item) => item.status === 'Open');
  const open = projects.find((project) => project.id === openId);

  return (
    <div className="stack">
      <p>These figures come from demonstration records in this browser. They are not a live operations system.</p>
      <div className="tiles">
        <article className="card"><h2 className="small">Demonstration projects</h2><p className="display-num">{listOperationalProjects().length}</p><p className="xsmall">Demo</p></article>
        <article className="card"><h2 className="small">Open consultation requests</h2><p className="display-num">{requests.length}</p><p className="xsmall">Demo</p></article>
        <article className="card"><h2 className="small">Pending organisation invitations</h2><p className="display-num">{invitations}</p><p className="xsmall">Demo</p></article>
        <article className="card"><h2 className="small">Open support items</h2><p className="display-num">{support.length}</p><p className="xsmall">Demo</p></article>
      </div>

      <h2>Project overview</h2>
      <label className="field"><span>Status</span>
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      {projects.length === 0 ? <EmptyState title="No projects match" text="Clear the search or status filter to see the demonstration catalogue." /> : (
        <div className="tiles">
          {projects.map((project) => (
            <article key={project.id} className="card">
              <span className="pill">Demo</span>
              <h3>{project.title}</h3>
              <p className="small">{project.domain} · {project.stage} · {project.status}</p>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => setOpenId(project.id)}>View details</button>
            </article>
          ))}
        </div>
      )}
      {open ? (
        <article className="card stack">
          <span className="pill">Demo · Read only</span>
          <h2>{open.title}</h2>
          <p>{open.summary}</p>
          <p className="small">{open.domain} · {open.stage} · {open.status}{open.ownerEmail ? ` · ${open.ownerEmail}` : ' · Catalogue'}</p>
        </article>
      ) : null}

      <h2>Organisation overview</h2>
      {organisations.length === 0 ? <EmptyState title="No organisation accounts" text="Prepared demonstration organisation accounts appear here. Registration in this tab does not add one." /> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Name</th><th>Category</th><th>Email</th><th>Members</th><th>Pending invitations</th></tr></thead>
            <tbody>
              {organisations.map((item) => (
                <tr key={item.email}><td>{item.name}</td><td>{item.category}</td><td>{item.email}</td><td>{item.members}</td><td>{item.pendingInvitations}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Activity monitoring</h2>
      {activity.length === 0 ? <p>Actions taken in this browser will appear here. Nothing has been recorded yet.</p> : (
        <ol className="steps">{activity.map((item) => <li key={item.id}>{item.text} <span className="xsmall">{item.actor} · {new Date(item.at).toLocaleString()}{item.item ? ` · ${item.item}` : ''}</span></li>)}</ol>
      )}

      <h2>Support coordination</h2>
      {support.length === 0 ? <EmptyState title="No open support items" text="Handled demonstration items stay on the Support page." /> : support.map((item) => (
        <article key={item.id} className="card"><span className="pill">Demo · {item.status}</span><h3>{item.title}</h3><p>{item.body}</p></article>
      ))}
    </div>
  );
}
