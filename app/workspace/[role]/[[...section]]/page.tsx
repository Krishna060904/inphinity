import { redirect } from 'next/navigation';
import WorkspaceApp from '@/components/workspace/WorkspaceApp';
import type { DemoRole } from '@/lib/demo/types';

const roles: DemoRole[] = ['individual', 'organisation', 'expert', 'staff'];
const aliases: Record<string, DemoRole> = {
  student: 'individual',
  researcher: 'individual',
  startup: 'organisation',
  mentor: 'expert',
};

export default async function WorkspacePage({ params }: { params: Promise<{ role: string; section?: string[] }> }) {
  const { role, section } = await params;
  const alias = aliases[role];
  if (alias) {
    const rest = section?.length ? `/${section.join('/')}` : '';
    redirect(`/workspace/${alias}${rest}`);
  }
  if (!roles.includes(role as DemoRole)) {
    return <main className="section"><p>That workspace does not exist.</p></main>;
  }
  return <WorkspaceApp role={role as DemoRole} section={section?.[0] || 'overview'} />;
}
