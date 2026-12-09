'use client';

import { useState } from 'react';
import { ENGINEERING_DOMAINS } from '@/lib/demo/types';
import { getProfile, updateProfile } from '@/lib/demo/services';
import { useDemoTick } from '@/lib/demo/useDemo';

const hidden = new Set(['source', 'email', 'role']);
const locked = new Set(['profileType', 'orgCategory', 'professionalCategory']);

export default function ProfileScreen() {
  useDemoTick();
  const profile = getProfile();
  const [editing, setEditing] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const rows = Object.entries(profile).filter(([key]) => !hidden.has(key));

  function start() {
    setFields(Object.fromEntries(rows.filter(([key]) => !locked.has(key))));
    setEditing(true);
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    if (fields.name !== undefined && !fields.name.trim()) { setMessage('Name is required.'); return; }
    updateProfile(fields);
    setEditing(false);
    setMessage('Profile updated in this browser session.');
  }

  if (!editing) {
    return (
      <div className="card stack">
        <span className="pill">Demo</span>
        <h2>{profile.name}</h2>
        <p className="small">{profile.email}</p>
        <dl className="kv">{rows.filter(([key]) => key !== 'name').map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
        <p className="small">Account type is {profile.role}. Profile classification stays as it was set when this account was created.</p>
        <button type="button" className="btn btn--primary" onClick={start}>Edit profile</button>
        {message ? <p className="form-ok" role="status">{message}</p> : null}
      </div>
    );
  }

  return (
    <form className="card stack" onSubmit={save}>
      <p className="small">Account type and profile classification are not edited here.</p>
      {rows.filter(([key]) => locked.has(key)).map(([key, value]) => <p key={key} className="small">{key}: {value}</p>)}
      {Object.keys(fields).map((key) => (
        <label key={key} className="field"><span>{key}</span>
          {key === 'domains' || key === 'domain' || key === 'interests' || key === 'area' ? (
            <select value={fields[key]} onChange={(event) => setFields({ ...fields, [key]: event.target.value })}>
              {ENGINEERING_DOMAINS.map((item) => <option key={item}>{item}</option>)}
            </select>
          ) : (
            <input value={fields[key]} onChange={(event) => setFields({ ...fields, [key]: event.target.value })} />
          )}
        </label>
      ))}
      <div className="row-actions">
        <button className="btn btn--primary" type="submit">Save</button>
        <button type="button" className="btn btn--ghost" onClick={() => setEditing(false)}>Cancel</button>
      </div>
      {message ? <p className="form-error" role="alert">{message}</p> : null}
    </form>
  );
}
