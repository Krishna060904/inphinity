import PublicPage from '@/components/site/PublicPage';
import { projects } from '@/lib/demo/data';

export const metadata = { title: 'Research' };

export default function ResearchPage() {
  return (
    <PublicPage eyebrow="Research" title="Research collaborations">
      <p className="lede">Research records in this prototype are examples. They are not publications and they are not stored in a laboratory system.</p>
      <div className="tiles">
        {projects.filter((p) => p.kind === 'research').map((p) => (
          <article key={p.id} className="card"><span className="pill">Demo</span><h2>{p.title}</h2><p>{p.summary}</p></article>
        ))}
      </div>
    </PublicPage>
  );
}
