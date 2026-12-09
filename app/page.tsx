import Link from 'next/link';
import { OrbitHero, CubeSatDiagram, UavDiagram, TrajectoryChart } from '@/components/Art';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { audiences, domains, experts, opportunities, projects } from '@/lib/demo/data';

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="container hero__grid">
            <div>
              <p className="eyebrow">InΦnity · engineering innovation platform</p>
              <h1 className="display">Where Engineering Challenges Meet Industry Expertise.</h1>
              <p className="lede">Connect with industry experts, collaborate with innovators and turn ambitious engineering ideas into reality.</p>
              <div className="hero__cta">
                <Link href="/join" className="btn btn--primary">Get Started</Link>
                <Link href="/explore/experts" className="btn btn--secondary">Explore Experts</Link>
              </div>
              <p className="xsmall">Sample profiles on this page are illustrative. This preview keeps activity in your browser and does not store it on a server.</p>
            </div>
            <div className="hero__art" aria-hidden="true">
              <OrbitHero />
            </div>
          </div>
        </section>

        <section className="section" id="about-product">
          <div className="container narrow">
            <p className="eyebrow">What is InΦnity?</p>
            <h2>An ecosystem for people who build hard engineering.</h2>
            <p className="lede">Students, researchers, founders and laboratories often need a domain specialist more than a generic marketplace. InΦnity is the place to describe a technical problem, find a reviewer, and keep the work in a structured project — across space, aerospace, UAV, avionics, RF, guidance, payloads and critical engineering.</p>
          </div>
        </section>

        <section className="section section--alt">
          <div className="container">
            <p className="eyebrow">Who is it for?</p>
            <h2>Three accounts. The work still has a place for each of these.</h2>
            <div className="tiles">
              {audiences.map((a) => (
                <Link key={a.title} href={a.href} className="tile">
                  <h3>{a.title}</h3>
                  <p className="small">{a.text}</p>
                  <span className="link">Continue</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="domains">
          <div className="container">
            <p className="eyebrow">Engineering domains</p>
            <h2>The work the platform is built around.</h2>
            <div className="tiles">
              {domains.map((d) => (
                <article key={d.name} className="tile">
                  <h3>{d.name}</h3>
                  <p className="small">{d.text}</p>
                </article>
              ))}
            </div>
            <div className="art-row">
              <CubeSatDiagram />
              <UavDiagram />
              <TrajectoryChart />
            </div>
          </div>
        </section>

        <section className="section section--alt">
          <div className="container narrow">
            <p className="eyebrow">How InΦnity works</p>
            <ol className="steps">
              <li><strong>Join the ecosystem.</strong> Choose Individual, Organisation or Expert.</li>
              <li><strong>Create your profile.</strong> In this prototype the profile stays in this browser session.</li>
              <li><strong>Discover experts and opportunities.</strong> Browse labelled demo records.</li>
              <li><strong>Collaborate on engineering projects.</strong> Record a request or a proposal locally.</li>
              <li><strong>Develop and validate your ideas.</strong> Track milestones in your role workspace.</li>
            </ol>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <p className="eyebrow">Expert network</p>
            <h2>Demo profiles, not real people.</h2>
            <div className="tiles">
              {experts.map((e) => (
                <article key={e.id} className="card">
                  <span className="pill">Demo profile</span>
                  <h3>{e.name}</h3>
                  <p className="small">{e.title}</p>
                  <p className="xsmall">{e.domains.join(' · ')} · {e.trl}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--alt">
          <div className="container">
            <p className="eyebrow">Projects</p>
            <h2>Sample engineering work.</h2>
            <div className="tiles">
              {projects.map((p) => (
                <article key={p.id} className="card">
                  <span className="pill">Demo Project</span>
                  <h3>{p.title}</h3>
                  <p className="small">{p.summary}</p>
                  <p className="xsmall">{p.domain} · {p.stage}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <p className="eyebrow">Opportunities</p>
            <h2>Sample calls, marked Demo.</h2>
            <div className="tiles">
              {opportunities.map((o) => (
                <article key={o.id} className="card">
                  <span className="pill">Demo</span>
                  <h3>{o.title}</h3>
                  <p className="small">{o.org} · {o.kind}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--alt">
          <div className="container narrow">
            <p className="eyebrow">Why InΦnity?</p>
            <ul className="plain">
              <li>Domain-specific expertise, not a general freelance board.</li>
              <li>Engineering collaboration with a shared project record.</li>
              <li>Structured project development from concept to test notes.</li>
              <li>Expert guidance that stays private until a reviewer accepts.</li>
              <li>Research connections between laboratories and student teams.</li>
              <li>A technical knowledge hub for methods and checklists.</li>
            </ul>
          </div>
        </section>

        <section className="section">
          <div className="container narrow" style={{ textAlign: 'center' }}>
            <h2>Your next engineering breakthrough starts here.</h2>
            <p className="lede">Join as the role that matches your work.</p>
            <Link href="/join" className="btn btn--primary">Join InΦnity</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
