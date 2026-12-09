import type { DemoProject } from './types';

/** Catalogue projects. Not flown hardware and not publications. */
export const projects: DemoProject[] = [
  { id: 'pr-1', title: 'Demo Project · 1U attitude experiment', domain: 'Spacecraft Systems', stage: 'Prototype', status: 'Active', summary: 'A fictional student mission used to show project cards. Not a real spacecraft.', kind: 'project' },
  { id: 'pr-2', title: 'Demo Project · Quadcopter estimator', domain: 'UAV & Aerospace', stage: 'Testing', status: 'In test', summary: 'A fictional autopilot study used to show collaboration. Not a flown vehicle.', kind: 'project' },
  { id: 'pr-3', title: 'Demo Research · Recovery sensing', domain: 'Rocketry & Propulsion', stage: 'Concept', status: 'Open', summary: 'A fictional research note. Not a publication and not a funded study.', kind: 'research' },
  { id: 'pr-4', title: 'Demo Project · Ground radio checkout', domain: 'Ground Systems', stage: 'Design', status: 'Active', summary: 'A fictional ground-station checkout used to show filters. Not an operating station.', kind: 'project' },
];
