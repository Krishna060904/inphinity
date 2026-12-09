'use client';

import { useState } from 'react';
import Link from 'next/link';
import EmptyState from '@/components/ui/EmptyState';
import { ENGINEERING_DOMAINS } from '@/lib/demo/types';
import { listExperts, listProjects } from '@/lib/demo/services';

export default function Catalog({ kind }: { kind: 'experts' | 'projects' }) {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState('');
  const experts = kind === 'experts' ? listExperts({ query, domain }) : [];
  const projects = kind === 'projects' ? listProjects({ query, domain }).filter((item) => !item.ownerEmail) : [];

  return (
    <div className="stack">
      <div className="row-actions">
        <label className="field"><span>Search</span><input value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <label className="field"><span>Domain</span>
          <select value={domain} onChange={(event) => setDomain(event.target.value)}>
            <option value="">All domains</option>
            {ENGINEERING_DOMAINS.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>
      {kind === 'experts' && experts.length === 0 ? <EmptyState title="No demo profiles match" text="Clear the search or choose All domains. Every profile in this directory is fictional." /> : null}
      {kind === 'projects' && projects.length === 0 ? <EmptyState title="No demo projects match" text="Clear the search or choose All domains. These cards are sample work, not flown hardware." /> : null}
      <div className="tiles">
        {experts.map((expert) => (
          <article key={expert.id} className="card">
            <span className="pill">Demo profile</span>
            <h2>{expert.name}</h2>
            <p>{expert.title}</p>
            <p className="small">{expert.domains.join(' · ')} · {expert.trl}</p>
            <Link href={`/explore/experts/${expert.id}`}>View profile</Link>
          </article>
        ))}
        {projects.map((project) => (
          <article key={project.id} className="card">
            <span className="pill">Demo Project</span>
            <h2>{project.title}</h2>
            <p>{project.summary}</p>
            <p className="small">{project.domain} · {project.stage} · {project.status}</p>
            <Link href={`/explore/projects/${project.id}`}>View project</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
