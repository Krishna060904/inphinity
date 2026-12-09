'use client';

import Link from 'next/link';

export default function RootError({ error }: { error: Error }) {
  const database = /database|ECONNREFUSED|connect/i.test(error.message);
  return (
    <main className="section">
      <div className="container narrow">
        <h1>{database ? 'This screen still expects PostgreSQL' : 'Something went wrong'}</h1>
        <p>{database ? 'The database is not running. The public site and role workspaces do not need it.' : 'Reload the page. If you were in a demo workspace, sign in again.'}</p>
        <Link className="btn btn--primary" href="/">Back to InΦnity</Link>
      </div>
    </main>
  );
}
