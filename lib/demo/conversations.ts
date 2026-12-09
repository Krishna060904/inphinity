import type { DemoThread } from './types';

const at = '2026-12-01T09:00:00.000Z';

/** Seed threads. Participants are fictional. */
export const seedThreads: DemoThread[] = [
  {
    id: 'th-1',
    title: 'Demo · Attitude experiment review',
    with: 'Demo Expert · Avionics',
    unread: 1,
    messages: [
      { id: 'm-1', from: 'Demo Expert · Avionics', body: 'Demo message: send the interface assumptions before a review slot is discussed.', at, demo: true },
    ],
  },
  {
    id: 'th-2',
    title: 'Demo · Link budget notes',
    with: 'Demo Expert · RF',
    unread: 0,
    messages: [
      { id: 'm-2', from: 'You', body: 'Demo message: the frequency and the antenna location are still open.', at, demo: true },
      { id: 'm-3', from: 'Demo Expert · RF', body: 'Demo reply: keep the description unclassified and add the range you expect.', at, demo: true },
    ],
  },
  {
    id: 'th-3',
    title: 'Demo · Lab coordination',
    with: 'Demo lab coordinator',
    unread: 0,
    messages: [
      { id: 'm-4', from: 'Demo lab coordinator', body: 'Demo message: this thread is only a layout sample.', at, demo: true },
    ],
  },
];

export const replyPool = [
  'Demo reply: I can look at the interface assumptions next. This reply was generated in the browser.',
  'Demo reply: Add the current TRL and the decision you need. Nothing was sent to a person.',
  'Demo reply: A domain specialist would normally answer here. This participant is fictional.',
  'Demo reply: Keep controlled detail out of this prototype. I have noted the question locally.',
];
