'use client';

import { useSyncExternalStore } from 'react';
import { demoVersion, subscribeDemo } from './store';

export function useDemoTick() {
  return useSyncExternalStore(subscribeDemo, demoVersion, () => 0);
}
