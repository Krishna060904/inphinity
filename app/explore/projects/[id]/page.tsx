import Link from 'next/link';
import { notFound } from 'next/navigation';
import PublicPage from '@/components/site/PublicPage';
import { projects } from '@/lib/demo/data';

export function generateStaticParams() {
  return projects.map((project) => ({ id: project.id }));
}

export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = projects.find((item) => item.id === id);
  if (!project) notFound();
  return (
    <PublicPage eyebrow="Demo project" title={project.title}>
      <p className="lede">{project.summary} This page is read-only.</p>
      <p className="small">{project.domain} · {project.stage} · {project.status} · {project.kind}</p>
      <Link href="/explore/projects">Back to projects</Link>
    </PublicPage>
  );
}
