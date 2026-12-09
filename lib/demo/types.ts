/** Frontend prototype types. These are not database rows. */

export const ENGINEERING_DOMAINS = [
  'Spacecraft Systems',
  'UAV & Aerospace',
  'Rocketry & Propulsion',
  'Avionics & Electronics',
  'RF & Communications',
  'Guidance, Navigation & Control',
  'Embedded Systems & Firmware',
  'AI & Autonomous Systems',
  'Payload & Instrumentation',
  'Ground Systems',
  'Testing & Integration',
  'Defence & Critical Engineering',
] as const;

export type EngineeringDomain = (typeof ENGINEERING_DOMAINS)[number];

export type DemoRole = 'individual' | 'organisation' | 'expert' | 'staff';

export type StaffRole = 'Owner' | 'Operations Admin' | 'Verification Admin';

export type IndividualProfile = 'Student' | 'Researcher' | 'Independent Innovator';
export type OrganisationCategory = 'Startup' | 'Company' | 'University' | 'Research Laboratory';
export type ExpertCategory = 'Mentor' | 'Industry Professional' | 'Technical Consultant' | 'Engineering Specialist';

export type DemoSession = {
  prototype: true;
  role: DemoRole;
  staffRole?: StaffRole;
  name: string;
  email: string;
  profile: Record<string, string>;
};

export type DemoExpert = {
  id: string;
  name: string;
  email: string;
  title: string;
  domains: EngineeringDomain[];
  years: number;
  languages: string[];
  trl: string;
  skills: string[];
  availability: string;
  bio: string;
};

export type DemoProject = {
  id: string;
  title: string;
  domain: EngineeringDomain;
  stage: string;
  summary: string;
  kind: 'project' | 'research';
  status: string;
  ownerEmail?: string;
};

export type DemoOpportunity = {
  id: string;
  title: string;
  org: string;
  kind: string;
  closes: string;
  domain: EngineeringDomain;
  summary: string;
};

export type RequestStatus = 'Pending' | 'Proposal Received' | 'Accepted' | 'Rejected' | 'Completed';
export type ProposalStatus = 'Pending' | 'Accepted' | 'Rejected';

export type Consultation = {
  id: string;
  fromEmail: string;
  fromName: string;
  fromRole: DemoRole;
  expertId: string;
  expertEmail: string;
  title: string;
  note: string;
  status: RequestStatus;
  createdAt: string;
};

export type Proposal = {
  id: string;
  requestId: string;
  fromEmail: string;
  toEmail: string;
  summary: string;
  status: ProposalStatus;
  createdAt: string;
};

export type OrgRole = 'Organisation Owner' | 'Organisation Admin' | 'Project Lead' | 'Research Member' | 'Organisation Member';

export type OrgMember = { id: string; name: string; email: string; role: OrgRole };

export type Invitation = { id: string; email: string; role: OrgRole; status: 'Pending' | 'Accepted' };

export type DemoMessage = { id: string; from: string; body: string; at: string; demo: true };

export type DemoThread = { id: string; title: string; with: string; unread: number; messages: DemoMessage[] };

export type DemoNote = { id: string; forEmail: string; title: string; body: string; href: string; at: string };

export type FileMeta = { id: string; name: string; type: string; size: number };

export type ActivityItem = { id: string; text: string; at: string; actor?: string; item?: string };

export type VerificationStatus = 'Pending' | 'Approved in this browser' | 'Declined in this browser';

export type VerificationCase = {
  id: string;
  name: string;
  kind: string;
  status: VerificationStatus;
  decidedAt?: string;
  decidedBy?: string;
};

export type VerificationEvent = { id: string; caseId: string; name: string; action: VerificationStatus; at: string; by: string };

export type SupportItem = {
  id: string;
  title: string;
  body: string;
  status: 'Open' | 'Handled';
  note: string;
  updatedAt: string;
  updatedBy: string;
};

export type Publication = { id: string; title: string; venue: string };

export type BoardItem = { id: string; title: string; detail: string; status: string };
