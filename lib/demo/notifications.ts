import type { DemoNote } from './types';

export function seedNotes(email: string): DemoNote[] {
  return [
    { id: `n-seed-${email}-1`, forEmail: email, title: 'Demo · Workspace ready', body: 'This notification is sample content for the signed-in demo profile.', href: '', at: '2026-12-01T08:00:00.000Z' },
  ];
}
