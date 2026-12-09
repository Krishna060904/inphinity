'use client';

import { useEffect, useState } from 'react';
import { forgetFile, listFiles, rememberFile } from '@/lib/demo/services';
import { useDemoTick } from '@/lib/demo/useDemo';

export default function FilePicker() {
  useDemoTick();
  const [url, setUrl] = useState('');
  const [kind, setKind] = useState('');
  const files = listFiles();

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  function choose(file: File | undefined) {
    if (!file) return;
    if (url) URL.revokeObjectURL(url);
    const next = URL.createObjectURL(file);
    setUrl(next);
    setKind(file.type);
    rememberFile({ name: file.name, type: file.type || 'unknown', size: file.size });
  }

  function remove(id: string) {
    forgetFile(id);
    if (url) URL.revokeObjectURL(url);
    setUrl('');
    setKind('');
  }

  return (
    <div className="card stack">
      <h2>File preview</h2>
      <p className="small">The file stays in this browser tab. It is not uploaded.</p>
      {files.length === 0 ? <p>No file selected.</p> : null}
      <input aria-label="Choose a file to preview" type="file" accept="image/*,application/pdf" onChange={(event) => choose(event.target.files?.[0])} />
      {files[0] ? (
        <p className="small">{files[0].name} · {files[0].type} · {Math.ceil(files[0].size / 1024)} KB <button type="button" className="btn btn--ghost btn--sm" onClick={() => remove(files[0].id)}>Remove</button></p>
      ) : null}
      {url && kind.startsWith('image/') ? <img src={url} alt="Local preview of the selected file" style={{ maxWidth: '100%', maxHeight: 240 }} /> : null}
      {url && kind === 'application/pdf' ? <iframe title="Local PDF preview" src={url} style={{ width: '100%', height: 280, border: '1px solid var(--line)' }} /> : null}
    </div>
  );
}
