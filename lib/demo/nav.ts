import type { IconName } from '@/components/Icons';
import type { DemoRole, DemoSession } from './types';

export type NavItem = { slug: string; label: string; icon: IconName };

export function navGroup(role: DemoRole, slug: string) {
  if (role === 'staff') return ['support', 'staff', 'notifications'].includes(slug) ? 'Administration' : 'Console';
  if (['messages', 'notifications', 'saved', 'profile', 'settings'].includes(slug)) return 'Account';
  if (role === 'expert' && ['requests', 'proposals', 'consultations', 'engagements', 'reviews', 'projects'].includes(slug)) return 'Engagements';
  if (['experts', 'consultations', 'collaboration', 'opportunities', 'events', 'knowledge', 'activity', 'publications', 'development', 'testing'].includes(slug)) return 'Discover';
  return 'Work';
}

const individualNav: NavItem[] = [
  { slug: 'overview', label: 'Overview', icon: 'grid' },
  { slug: 'projects', label: 'Projects', icon: 'folder' },
  { slug: 'research', label: 'Research', icon: 'file' },
  { slug: 'experts', label: 'Expert discovery', icon: 'search' },
  { slug: 'consultations', label: 'Consultations', icon: 'video' },
  { slug: 'collaboration', label: 'Collaboration', icon: 'user' },
  { slug: 'opportunities', label: 'Opportunities', icon: 'flag' },
  { slug: 'events', label: 'Events', icon: 'calendar' },
  { slug: 'knowledge', label: 'Knowledge Hub', icon: 'list' },
  { slug: 'messages', label: 'Messages', icon: 'message' },
  { slug: 'notifications', label: 'Notifications', icon: 'alert' },
  { slug: 'saved', label: 'Saved Items', icon: 'check' },
  { slug: 'profile', label: 'Profile', icon: 'user' },
  { slug: 'settings', label: 'Settings', icon: 'settings' },
];

const researcherExtra: NavItem[] = [
  { slug: 'publications', label: 'Publications', icon: 'file' },
];

const innovatorExtra: NavItem[] = [
  { slug: 'development', label: 'Product development', icon: 'chart' },
  { slug: 'testing', label: 'Testing & validation', icon: 'check' },
];

export const workspaceNav: Record<DemoRole, NavItem[]> = {
  individual: individualNav,
  organisation: [
    { slug: 'overview', label: 'Overview', icon: 'grid' },
    { slug: 'profile', label: 'Organisation Profile', icon: 'user' },
    { slug: 'members', label: 'Members', icon: 'user' },
    { slug: 'invitations', label: 'Invitations', icon: 'plus' },
    { slug: 'projects', label: 'Projects', icon: 'folder' },
    { slug: 'research', label: 'Research Activities', icon: 'file' },
    { slug: 'experts', label: 'Expert Network', icon: 'search' },
    { slug: 'opportunities', label: 'Opportunities', icon: 'flag' },
    { slug: 'knowledge', label: 'Shared Resources', icon: 'list' },
    { slug: 'activity', label: 'Activity History', icon: 'clock' },
    { slug: 'messages', label: 'Messages', icon: 'message' },
    { slug: 'notifications', label: 'Notifications', icon: 'alert' },
    { slug: 'settings', label: 'Settings', icon: 'settings' },
  ],
  expert: [
    { slug: 'overview', label: 'Overview', icon: 'grid' },
    { slug: 'profile', label: 'Professional Profile', icon: 'user' },
    { slug: 'verification', label: 'Verification', icon: 'defence' },
    { slug: 'availability', label: 'Expertise & Availability', icon: 'calendar' },
    { slug: 'requests', label: 'Project Requests', icon: 'folder' },
    { slug: 'proposals', label: 'Proposals', icon: 'file' },
    { slug: 'consultations', label: 'Consultations', icon: 'video' },
    { slug: 'engagements', label: 'Active Engagements', icon: 'check' },
    { slug: 'projects', label: 'Collaboration Projects', icon: 'grid' },
    { slug: 'reviews', label: 'Reviews', icon: 'list' },
    { slug: 'messages', label: 'Messages', icon: 'message' },
    { slug: 'knowledge', label: 'Resources', icon: 'list' },
    { slug: 'notifications', label: 'Notifications', icon: 'alert' },
    { slug: 'settings', label: 'Settings', icon: 'settings' },
  ],
  staff: [
    { slug: 'overview', label: 'Overview', icon: 'chart' },
    { slug: 'operations', label: 'Operations', icon: 'grid' },
    { slug: 'verification', label: 'Verification', icon: 'defence' },
    { slug: 'security', label: 'Security', icon: 'lock' },
    { slug: 'support', label: 'Support', icon: 'message' },
    { slug: 'staff', label: 'Staff', icon: 'user' },
    { slug: 'notifications', label: 'Notices', icon: 'alert' },
  ],
};

export function navFor(session: Pick<DemoSession, 'role' | 'profile'>): NavItem[] {
  if (session.role !== 'individual') return workspaceNav[session.role];
  const type = session.profile?.profileType;
  const extra = type === 'Researcher' ? researcherExtra : type === 'Independent Innovator' ? innovatorExtra : [];
  if (!extra.length) return individualNav;
  const knowledge = individualNav.findIndex((item) => item.slug === 'knowledge');
  return [...individualNav.slice(0, knowledge + 1), ...extra, ...individualNav.slice(knowledge + 1)];
}

export const welcome: Record<DemoRole, { title: string; text: string; actions: { href: string; label: string }[] }> = {
  individual: {
    title: 'Individual workspace',
    text: 'Keep projects and research together, find an expert, and follow consultations in one workspace.',
    actions: [
      { href: '/workspace/individual/projects', label: 'Open projects' },
      { href: '/workspace/individual/experts', label: 'Find an expert' },
      { href: '/workspace/individual/consultations', label: 'Consultations' },
      { href: '/workspace/individual/opportunities', label: 'Opportunities' },
    ],
  },
  organisation: {
    title: 'Organisation workspace',
    text: 'Manage members, projects and research for this organisation.',
    actions: [
      { href: '/workspace/organisation/projects', label: 'Projects' },
      { href: '/workspace/organisation/members', label: 'Members' },
      { href: '/workspace/organisation/experts', label: 'Expert network' },
      { href: '/workspace/organisation/invitations', label: 'Invitations' },
    ],
  },
  expert: {
    title: 'Expert workspace',
    text: 'Review requests, record a proposal, and keep your professional profile current. Public listing still requires verification.',
    actions: [
      { href: '/workspace/expert/profile', label: 'Professional profile' },
      { href: '/workspace/expert/availability', label: 'Availability' },
      { href: '/workspace/expert/requests', label: 'Project requests' },
      { href: '/workspace/expert/proposals', label: 'Proposals' },
    ],
  },
  staff: {
    title: 'Staff console',
    text: 'Internal administration. Payments are not enabled and no money is shown.',
    actions: [],
  },
};
