import type { DemoOpportunity } from './types';

export const opportunities: DemoOpportunity[] = [
  { id: 'op-1', title: 'Demo · Design-review weekend', org: 'Demo university lab', kind: 'Mentorship window', closes: 'Sample date', domain: 'Avionics & Electronics', summary: 'A sample call for a design review. No application is collected.' },
  { id: 'op-2', title: 'Demo · Ground-station build week', org: 'Demo student society', kind: 'Collaboration', closes: 'Sample date', domain: 'Ground Systems', summary: 'A sample build week. Not a real hosting organisation.' },
  { id: 'op-3', title: 'Demo · Payload data challenge', org: 'Demo research group', kind: 'Challenge', closes: 'Sample date', domain: 'Payload & Instrumentation', summary: 'A sample challenge card. No prize and no submission system.' },
];

export const events: DemoOpportunity[] = [
  { id: 'ev-1', title: 'Demo · GNC reading group', org: 'Demo campus circle', kind: 'Event', closes: 'Sample date', domain: 'Guidance, Navigation & Control', summary: 'A sample event. Attendance is not recorded.' },
  { id: 'ev-2', title: 'Demo · Test-card clinic', org: 'Demo integration bench', kind: 'Event', closes: 'Sample date', domain: 'Testing & Integration', summary: 'A sample clinic for writing a test card. Not a certified course.' },
];
