import Link from 'next/link';
import { notFound } from 'next/navigation';
import PublicPage from '@/components/site/PublicPage';
import { experts } from '@/lib/demo/data';

export function generateStaticParams() {
  return experts.map((expert) => ({ id: expert.id }));
}

export default async function ExpertDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const expert = experts.find((item) => item.id === id);
  if (!expert) notFound();
  return (
    <PublicPage eyebrow="Demo profile" title={expert.name}>
      <p className="lede">{expert.title}. This person is fictional. The profile is read-only.</p>
      <p>{expert.bio}</p>
      <p className="small">{expert.domains.join(' · ')} · {expert.years} years shown for layout · {expert.languages.join(', ')} · {expert.trl}</p>
      <p className="small">{expert.skills.join(' · ')}</p>
      <p className="small">{expert.availability}</p>
      <Link href="/explore/experts">Back to experts</Link>
    </PublicPage>
  );
}
