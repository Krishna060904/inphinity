'use client';

import { useState } from 'react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <>
      <SiteHeader />
      <main className="section">
        <div className="container narrow">
          <p className="eyebrow">Contact</p>
          <h1>Contact</h1>
          <p className="notice">This form does not deliver a message. Submitting it only confirms that locally. An official contact email has not been published yet.</p>
          {sent ? <p className="form-ok" role="status">This is a prototype. Your message has not been sent.</p> : (
            <form className="stack" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <label className="field"><span>Name</span><input required name="name" /></label>
              <label className="field"><span>Email</span><input required type="email" name="email" /></label>
              <label className="field"><span>Message</span><textarea required name="message" rows={5} /></label>
              <button className="btn btn--primary" type="submit">Submit locally</button>
            </form>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
