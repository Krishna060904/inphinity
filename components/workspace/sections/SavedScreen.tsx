'use client';

import Link from 'next/link';
import EmptyState from '@/components/ui/EmptyState';
import { getSavedItems, unsaveEvent, unsaveExpert, unsaveProject } from '@/lib/demo/services';
import { useDemoTick } from '@/lib/demo/useDemo';

export default function SavedScreen() {
  useDemoTick();
  const saved = getSavedItems();
  const empty = saved.experts.length + saved.projects.length + saved.events.length === 0;
  return (
    <div className="stack">
      {empty ? <EmptyState title="No saved items yet" text="Save an expert, a project, or a sample event to find it here." href="/workspace/individual/experts" action="Find an expert" /> : null}
      {saved.experts.map((expert) => (
        <article key={expert.id} className="card">
          <span className="pill">Demo profile</span>
          <h3>{expert.name}</h3>
          <div className="row-actions">
            <Link href={`/explore/experts/${expert.id}`}>Open</Link>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => unsaveExpert(expert.id)}>Unsave</button>
          </div>
        </article>
      ))}
      {saved.projects.map((project) => (
        <article key={project.id} className="card">
          <span className="pill">Demo</span>
          <h3>{project.title}</h3>
          <div className="row-actions">
            {project.ownerEmail ? <span className="xsmall">Created in this session</span> : <Link href={`/explore/projects/${project.id}`}>Open</Link>}
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => unsaveProject(project.id)}>Unsave</button>
          </div>
        </article>
      ))}
      {saved.events.map((event) => (
        <article key={event.id} className="card">
          <h3>{event.title}</h3>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => unsaveEvent(event.id)}>Unsave</button>
        </article>
      ))}
    </div>
  );
}
