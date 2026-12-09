export type AssistantArea = 'public' | 'individual' | 'organisation' | 'expert' | 'staff';

const SECTIONS: Record<string, string> = {
  overview: 'Overview',
  projects: 'Projects',
  research: 'Research',
  experts: 'Expert Discovery',
  consultations: 'Consultations',
  collaboration: 'Collaboration',
  opportunities: 'Opportunities',
  events: 'Events',
  knowledge: 'Knowledge Hub',
  publications: 'Publications',
  development: 'Product development',
  testing: 'Testing and validation',
  messages: 'Messages',
  notifications: 'Notifications',
  saved: 'Saved Items',
  profile: 'Profile',
  settings: 'Settings',
  members: 'Members',
  invitations: 'Invitations',
  activity: 'Activity History',
  verification: 'Verification',
  availability: 'Expertise and Availability',
  requests: 'Project Requests',
  proposals: 'Proposals',
  engagements: 'Active Engagements',
  reviews: 'Reviews',
  operations: 'Operations',
  security: 'Security',
  support: 'Support',
  staff: 'Staff',
};

const PUBLIC: Record<string, string> = {
  '/': 'Home',
  '/explore/experts': 'Explore Experts',
  '/explore/projects': 'Explore Projects',
  '/research': 'Research',
  '/opportunities': 'Opportunities',
  '/knowledge': 'Knowledge Hub',
  '/about': 'About',
  '/contact': 'Contact',
  '/help': 'Help',
  '/join': 'Registration',
  '/sign-in': 'Sign in',
  '/internal': 'Staff sign in',
};

export function pageContext(pathname: string): { path: string; area: AssistantArea; section?: string } {
  const path = pathname.split('?')[0] || '/';
  const workspace = path.match(/^\/workspace\/(individual|organisation|expert|staff)(?:\/([a-z-]+))?/);
  if (workspace) {
    const area = workspace[1] as AssistantArea;
    const slug = workspace[2] ?? 'overview';
    return { path, area, section: SECTIONS[slug] ?? 'Overview' };
  }
  return { path, area: 'public', section: PUBLIC[path] ?? 'Public page' };
}
