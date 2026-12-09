import type { DemoRole, EngineeringDomain, StaffRole } from './types';
import { ENGINEERING_DOMAINS } from './types';

export { experts } from './experts';
export { projects } from './projects';
export { opportunities, events } from './opportunities';
export { knowledge } from './knowledge';
export { ENGINEERING_DOMAINS };

/** Fictional demonstration records. None of these people or organisations are real. */

export const seedVerifications = [
  { id: 'app-1', name: 'Demo Expert · Avionics', kind: 'Expert profile', status: 'Pending' as const },
  { id: 'app-2', name: 'North Lab', kind: 'Organisation', status: 'Pending' as const },
];

export const seedSupport = [
  { id: 'sup-1', title: 'Demo support note', body: 'A fictional question about a missing demo project.', status: 'Open' as const, note: '', updatedAt: '', updatedBy: '' },
];

export const DEMO_PASSWORD = 'prototype';
export const EXPERT_DEMO_EMAIL = 'expert.demo@inphinity.test';

export const demoAccounts: { role: DemoRole; staffRole?: StaffRole; name: string; email: string; label: string; profile?: Record<string, string> }[] = [
  { role: 'individual', name: 'Asha Menon', email: 'individual.demo@inphinity.test', label: 'Individual', profile: { profileType: 'Student' } },
  { role: 'organisation', name: 'North Lab', email: 'org.demo@inphinity.test', label: 'Organisation', profile: { orgCategory: 'Research Laboratory' } },
  { role: 'expert', name: 'Demo Expert', email: EXPERT_DEMO_EMAIL, label: 'Expert', profile: { professionalCategory: 'Industry Professional' } },
  { role: 'staff', staffRole: 'Owner', name: 'Platform Owner', email: 'staff.demo@inphinity.test', label: 'Owner' },
  { role: 'staff', staffRole: 'Operations Admin', name: 'Operations Admin', email: 'staff.operations@inphinity.test', label: 'Operations Admin' },
  { role: 'staff', staffRole: 'Verification Admin', name: 'Verification Admin', email: 'staff.verification@inphinity.test', label: 'Verification Admin' },
];

const blurbs: Record<EngineeringDomain, string> = {
  'Spacecraft Systems': 'Mission concepts, orbits and small-satellite systems.',
  'UAV & Aerospace': 'Airframes, flight sciences and uncrewed aircraft.',
  'Rocketry & Propulsion': 'Sounding rockets, motors, recovery and range discipline.',
  'Avionics & Electronics': 'Boards, power, sensors and flight computers.',
  'RF & Communications': 'Links, antennas and radios.',
  'Guidance, Navigation & Control': 'Estimation, control laws and simulation.',
  'Embedded Systems & Firmware': 'Firmware, real-time software and low-power design.',
  'AI & Autonomous Systems': 'Onboard perception and decision support.',
  'Payload & Instrumentation': 'Sensors, data chains and experiment interfaces.',
  'Ground Systems': 'Tracking, mission software and operations.',
  'Testing & Integration': 'Plans, harnesses and evidence before flight.',
  'Defence & Critical Engineering': 'Security-sensitive work. Keep descriptions unclassified in this prototype.',
};

export const domains = ENGINEERING_DOMAINS.map((name) => ({ name, text: blurbs[name] }));

export const audiences: { title: string; text: string; href: string }[] = [
  { title: 'Students', text: 'Build a technical project and ask for guidance from reviewers.', href: '/join?role=individual&profile=Student' },
  { title: 'Researchers', text: 'Look for collaborators and a technical review of a study.', href: '/join?role=individual&profile=Researcher' },
  { title: 'Startups', text: 'Develop a prototype with structured expert feedback.', href: '/join?role=organisation&category=Startup' },
  { title: 'Innovators', text: 'Turn an engineering idea into a tracked project.', href: '/join?role=individual&profile=Independent%20Innovator' },
  { title: 'Industry experts', text: 'Offer review and mentorship after a verification step.', href: '/join?role=expert' },
  { title: 'Organisations', text: 'Universities, laboratories and companies joining as a group.', href: '/join?role=organisation' },
];
