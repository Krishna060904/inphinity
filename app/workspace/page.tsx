'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { readSession } from '@/lib/demo/session';

export default function WorkspaceIndex() {
  const router = useRouter();
  useEffect(() => {
    const session = readSession();
    router.replace(session ? `/workspace/${session.role}` : '/sign-in');
  }, [router]);
  return <main className="section"><p>Opening your workspace…</p></main>;
}
