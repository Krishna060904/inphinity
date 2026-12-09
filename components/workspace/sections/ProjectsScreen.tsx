'use client';

import { useState } from 'react';
import EmptyState from '@/components/ui/EmptyState';
import { ENGINEERING_DOMAINS } from '@/lib/demo/types';
import { createProject, getProject, isSavedProject, listProjects, saveProject, unsaveProject, updateProject } from '@/lib/demo/services';
import { useDemoTick } from '@/lib/demo/useDemo';

export default function ProjectsScreen({ kind, query }: { kind: 'project' | 'research'; query: string }) {
  useDemoTick();
  const [domain, setDomain] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [ok, setOk] = useState(true);
  const [form, setForm] = useState({ title: '', domain: ENGINEERING_DOMAINS[0], stage: 'Concept', summary: '', status: 'Active' });
  const rows = listProjects({ kind, query, domain, mine: false }).filter((item) => item.kind === kind);

  function beginEdit(id: string) {
    const project = getProject(id);
    if (!project?.ownerEmail) { setOk(false); setMessage('Catalogue demo projects are read-only. Create one to edit it.'); return; }
    setEditing(id);
    setForm({ title: project.title, domain: project.domain as typeof form.domain, stage: project.stage, summary: project.summary, status: project.status });
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    const result = editing
      ? updateProject(editing, form)
      : createProject({ ...form, kind });
    setOk(result.ok);
    setMessage(result.ok ? 'Saved in this browser session only.' : result.error);
    if (result.ok) { setEditing(null); setForm({ ...form, title: '', summary: '' }); }
  }

  return (
    <div className="stack">
      {message ? <p className={ok ? 'form-ok' : 'form-error'} role={ok ? 'status' : 'alert'}>{message}</p> : null}
      <label className="field"><span>Domain</span>
        <select value={domain} onChange={(event) => setDomain(event.target.value)}>
          <option value="">All domains</option>
          {ENGINEERING_DOMAINS.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      <form className="card stack" onSubmit={save}>
        <h2>{editing ? 'Edit' : 'New'} {kind === 'research' ? 'research record' : 'project'}</h2>
        <label className="field"><span>Title</span><input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></label>
        <label className="field"><span>Domain</span>
          <select value={form.domain} onChange={(event) => setForm({ ...form, domain: event.target.value as typeof form.domain })}>
            {ENGINEERING_DOMAINS.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="field"><span>Stage</span><input value={form.stage} onChange={(event) => setForm({ ...form, stage: event.target.value })} /></label>
        <label className="field"><span>Status</span><input value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} /></label>
        <label className="field"><span>Summary</span><textarea value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} rows={3} /></label>
        <div className="row-actions">
          <button className="btn btn--primary" type="submit">{editing ? 'Save edits' : 'Create'}</button>
          {editing ? <button type="button" className="btn btn--ghost" onClick={() => setEditing(null)}>Cancel</button> : null}
        </div>
      </form>
      {rows.length === 0 ? <EmptyState title={query || domain ? 'Nothing matches' : kind === 'research' ? 'No research records yet' : 'No projects yet'} text={query || domain ? 'Clear the search or domain filter to see the demonstration list.' : 'Create the first one with the form above. Catalogue examples stay read-only.'} /> : (
        <div className="tiles">
          {rows.map((project) => (
            <article key={project.id} className="card">
              <span className="pill">Demo</span>
              <h3>{project.title}</h3>
              <p className="small">{project.domain} · {project.stage} · {project.status}</p>
              <p>{project.summary}</p>
              <div className="row-actions">
                {project.ownerEmail ? <button type="button" className="btn btn--secondary btn--sm" onClick={() => beginEdit(project.id)}>Edit</button> : <span className="xsmall">Catalogue · read only</span>}
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => (isSavedProject(project.id) ? unsaveProject(project.id) : saveProject(project.id))}>
                  {isSavedProject(project.id) ? 'Unsave' : 'Save'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
