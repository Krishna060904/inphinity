import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { company, legalEntityLines } from '@/lib/company';

export const metadata = { title: 'Privacy notice | InΦnity' };

export default function Page() {
  const entity = legalEntityLines();
  return (
    <>
      <SiteHeader />
      <main className="section" style={{ paddingBlock: 'clamp(32px, 5vw, 64px)' }}>
        <div className="container stack" style={{ ['--gap' as string]: '16px', maxWidth: 760 }}>
          <span className="pill pill--warn" style={{ alignSelf: 'flex-start' }}>Awaiting legal review</span>
          <h1 style={{ fontSize: 'clamp(2rem, 3.4vw, 2.8rem)' }}>Privacy notice</h1>
          <p className="muted">This page describes how personal data is handled in the current product. It is not a lawyer-reviewed privacy policy. A full notice will replace this when counsel has signed it off.</p>
          {entity.length ? (
            <p className="small">{entity.join(' · ')}</p>
          ) : (
            <p className="small muted">The data controller’s legal name will appear here once the operating company is registered. Product name: {company.productName}.</p>
          )}
          <p>We store what we need to run the service: name, email, date of birth (to confirm you are 18 or over), the details you put in requests and applications, and the files you upload.</p>
          <p>Mentor applicants upload a photo ID and evidence of experience. Only the applicant and reviewing staff can open these files. Each time staff open one, the access is written to an audit log.</p>
          <p>Files go to a private store and are opened through short-lived links. We do not sell your data.</p>
          <p>To ask for a copy of your data or to have your account deleted, use the contact page.</p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
