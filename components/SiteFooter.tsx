import Link from 'next/link';
import Logo from './Logo';
import { company, legalEntityLines } from '@/lib/company';

export default function SiteFooter() {
  const entity = legalEntityLines();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__cols">
          <div className="stack" style={{ ['--gap' as string]: '16px' }}>
            <Logo invert />
            <p className="small" style={{ maxWidth: '36ch' }}>
              Where engineering challenges meet industry expertise. A prototype for space, aerospace, UAV and critical engineering collaboration.
            </p>
            <div className="stack" style={{ ['--gap' as string]: '4px' }}>
              <span className="xsmall" style={{ color: '#8f979f', fontWeight: 600 }}>Operating company</span>
              {entity.length ? entity.map((line) => <span key={line} className="small">{line}</span>) : (
                <span className="small">Legal name, registered address and contact email will appear here when the operating company is registered.</span>
              )}
              {company.jurisdiction ? <span className="xsmall" style={{ color: '#8f979f' }}>Jurisdiction: {company.jurisdiction}</span> : null}
            </div>
          </div>
          <div>
            <h4>Explore</h4>
            <ul className="footer__list">
              <li><Link href="/explore/experts">Experts</Link></li>
              <li><Link href="/explore/projects">Projects</Link></li>
              <li><Link href="/research">Research</Link></li>
              <li><Link href="/opportunities">Opportunities</Link></li>
              <li><Link href="/knowledge">Knowledge Hub</Link></li>
            </ul>
          </div>
          <div>
            <h4>Join</h4>
            <ul className="footer__list">
              <li><Link href="/about">About</Link></li>
              <li><Link href="/join">Get Started</Link></li>
              <li><Link href="/sign-in">Sign in</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/help">Help</Link></li>
            </ul>
          </div>
          <div>
            <h4>Legal</h4>
            <ul className="footer__list">
              <li><Link href="/terms">Terms</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
              <li><span className="small">Social accounts will be listed when official profiles exist.</span></li>
            </ul>
          </div>
        </div>
        <div className="footer__base">
          <span>© {new Date().getUTCFullYear()} {company.legalName || company.productName}.</span>
          <span>Participants must be 18 or over. Prototype data is not stored on a server.</span>
        </div>
      </div>
    </footer>
  );
}
