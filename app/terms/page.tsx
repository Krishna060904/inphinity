import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { company, legalEntityLines } from '@/lib/company';

export const metadata = { title: 'Terms of use | InΦnity' };

export default function Page() {
  const entity = legalEntityLines();
  return (
    <>
      <SiteHeader />
      <main className="section" style={{ paddingBlock: 'clamp(32px, 5vw, 64px)' }}>
        <div className="container stack" style={{ ['--gap' as string]: '16px', maxWidth: 760 }}>
          <span className="pill pill--warn" style={{ alignSelf: 'flex-start' }}>Awaiting legal review</span>
          <h1 style={{ fontSize: 'clamp(2rem, 3.4vw, 2.8rem)' }}>Terms of use</h1>
          <p className="muted">This page describes how InΦnity operates today. It is not a lawyer-reviewed contract. Binding terms will replace this notice when counsel has signed them off.</p>
          {entity.length ? (
            <p className="small">{entity.join(' · ')}</p>
          ) : (
            <p className="small muted">The operating company’s legal name and address will be listed here and in the footer once registered. Product name: {company.productName}.</p>
          )}
          <p>You must be 18 or over to create an account.</p>
          <p>Mentors give guidance and review. They do not complete assessed coursework for students. Teams keep ownership of their projects.</p>
          <p>Do not upload classified or export-controlled material. Defence and dual-use projects are held for staff review before a mentor can see them.</p>
          <p>Video meetings open in Jitsi Meet, an external service, in a new browser tab. Session notes, files and chat stay in InΦnity.</p>
          <p>Be honest in your profile and applications. Staff may suspend accounts that break these rules.</p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
