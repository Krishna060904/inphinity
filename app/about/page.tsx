import PublicPage from '@/components/site/PublicPage';
import { legalEntityLines } from '@/lib/company';

export const metadata = { title: 'About' };

export default function AboutPage() {
  const lines = legalEntityLines();
  return (
    <PublicPage eyebrow="About" title="About InΦnity">
      <p className="lede">InΦnity connects students, researchers, founders, experts and organisations around space, aerospace, UAV and critical engineering work.</p>
      {lines.length ? lines.map((line) => <p key={line}>{line}</p>) : <p>Legal name, registered address and official contact email have not been entered yet. This page will not invent them.</p>}
    </PublicPage>
  );
}
