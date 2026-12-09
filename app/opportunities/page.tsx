import PublicPage from '@/components/site/PublicPage';
import { opportunities } from '@/lib/demo/data';

export const metadata = { title: 'Opportunities' };

export default function OpportunitiesPage() {
  return (
    <PublicPage eyebrow="Opportunities" title="Sample opportunities">
      <div className="tiles">
        {opportunities.map((o) => (
          <article key={o.id} className="card"><span className="pill">Demo</span><h2>{o.title}</h2><p>{o.org} · {o.kind}</p><p className="small">Closes: {o.closes}</p></article>
        ))}
      </div>
    </PublicPage>
  );
}
