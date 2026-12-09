import { Suspense } from 'react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import JoinFlow from '@/components/join/JoinFlow';

export const metadata = { title: 'Join InΦnity' };

export default function JoinPage() {
  return (
    <>
      <SiteHeader />
      <main className="section">
        <div className="container">
          <Suspense fallback={<p>Loading registration…</p>}>
            <JoinFlow />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
