'use client';

import { useState } from 'react';
import EmptyState from '@/components/ui/EmptyState';
import { addPublication, checklistState, listActivity, listEvents, listKnowledge, listPublications, saveEvent, unsaveEvent, updatePlanningChecklist } from '@/lib/demo/services';
import { readAccount } from '@/lib/demo/store';
import { useDemoTick } from '@/lib/demo/useDemo';

const plans: Record<string, { title: string; items: string[] }> = {
  development: { title: 'Product development', items: ['State the user and the decision', 'Freeze the interface', 'Record the current TRL', 'Note the next test'] },
  testing: { title: 'Testing and validation', items: ['Write the test condition', 'Name the pass criterion', 'Record the result', 'Note what is still open'] },
  availability: { title: 'Availability', items: ['Weekday review slot', 'Unclassified material only', 'One active demo engagement'] },
};

export default function PlanningScreen({ slug }: { slug: string }) {
  useDemoTick();
  const plan = plans[slug];
  const checks = checklistState();
  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('');
  const [message, setMessage] = useState('');

  if (slug === 'publications') {
    const rows = listPublications();
    return (
      <div className="stack">
        {message ? <p className="form-ok" role="status">{message}</p> : null}
        <form className="card stack" onSubmit={(event) => { event.preventDefault(); const result = addPublication(title, venue); setMessage(result.ok ? 'Demo publication saved in this browser. It is not a real paper.' : result.error); if (result.ok) setTitle(''); }}>
          <h2>Add a demonstration publication</h2>
          <label className="field"><span>Title</span><input value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
          <label className="field"><span>Venue</span><input value={venue} onChange={(event) => setVenue(event.target.value)} /></label>
          <button className="btn btn--primary" type="submit">Save</button>
        </form>
        {rows.length === 0 ? <EmptyState title="No publications yet" text="Add a demonstration title to keep it with this profile. It is not published anywhere else." /> : rows.map((item) => <article key={item.id} className="card"><span className="pill">Demo</span><h3>{item.title}</h3><p className="small">{item.venue}</p></article>)}
      </div>
    );
  }

  if (slug === 'events') {
    const saved = new Set(readAccount().savedEventIds);
    return (
      <div className="tiles">
        {listEvents().map((event) => (
          <article key={event.id} className="card">
            <span className="pill">Demo</span>
            <h3>{event.title}</h3>
            <p>{event.summary}</p>
            <p className="small">{event.domain} · {event.org}</p>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => (saved.has(event.id) ? unsaveEvent(event.id) : saveEvent(event.id))}>{saved.has(event.id) ? 'Unsave' : 'Save event'}</button>
          </article>
        ))}
      </div>
    );
  }

  if (slug === 'activity') {
    const rows = listActivity();
    return rows.length === 0 ? <EmptyState title="No activity yet" text="Creating a project, requesting a consultation, or updating this profile records a line here." /> : <ol className="steps">{rows.map((item) => <li key={item.id}>{item.text} <span className="xsmall">{item.actor ? `${item.actor} · ` : ''}{new Date(item.at).toLocaleString()}{item.item ? ` · ${item.item}` : ''}</span></li>)}</ol>;
  }

  if (slug === 'knowledge' || slug === 'reviews' && false) {
    return <ul className="plain">{listKnowledge().map((item) => <li key={item.id}><strong>{item.title}.</strong> {item.body}</li>)}</ul>;
  }

  if (!plan) {
    return <ul className="plain">{listKnowledge().map((item) => <li key={item.id}><strong>{item.title}.</strong> {item.body}</li>)}</ul>;
  }

  return (
    <form className="card stack">
      <h2>{plan.title}</h2>
      <p className="small">Checklist progress stays in this browser tab.</p>
      {plan.items.map((item) => {
        const key = `${slug}:${item}`;
        return (
          <label key={key} className="check">
            <input type="checkbox" checked={Boolean(checks[key])} onChange={(event) => updatePlanningChecklist(key, event.target.checked)} />
            {item}
          </label>
        );
      })}
    </form>
  );
}
