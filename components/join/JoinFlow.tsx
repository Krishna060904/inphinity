'use client';

import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { sessionFromRegistration } from '@/lib/demo/services';
import { writeSession } from '@/lib/demo/session';
import { ENGINEERING_DOMAINS, type DemoRole } from '@/lib/demo/types';

const roles: { id: DemoRole; title: string; text: string }[] = [
  { id: 'individual', title: 'Individual', text: 'Students, researchers and independent innovators sharing one workspace. Your profession is a profile, not a separate account.' },
  { id: 'organisation', title: 'Organisation', text: 'Startups, companies, universities and research laboratories joining as one organisation.' },
  { id: 'expert', title: 'Expert', text: 'Mentors, industry professionals, technical consultants and engineering specialists.' },
];

const individualProfiles = ['Student', 'Researcher', 'Independent Innovator'] as const;
const organisationCategories = ['Startup', 'Company', 'University', 'Research Laboratory'] as const;
const expertCategories = ['Mentor', 'Industry Professional', 'Technical Consultant', 'Engineering Specialist'] as const;

type Field = { name: string; label: string; kind?: 'text' | 'email' | 'select' | 'textarea'; options?: string[] };

const individualFields: Record<(typeof individualProfiles)[number], Field[]> = {
  Student: [
    { name: 'institution', label: 'Institution / University' },
    { name: 'degree', label: 'Degree / Department' },
    { name: 'year', label: 'Current year of study', kind: 'select', options: ['1', '2', '3', '4', '5+'] },
    { name: 'interests', label: 'Technical interests', kind: 'select', options: [...ENGINEERING_DOMAINS] },
    { name: 'country', label: 'Country' },
  ],
  Researcher: [
    { name: 'institution', label: 'Institution / Research organisation' },
    { name: 'designation', label: 'Designation' },
    { name: 'area', label: 'Research area', kind: 'select', options: [...ENGINEERING_DOMAINS] },
    { name: 'interests', label: 'Research interests' },
    { name: 'years', label: 'Years of experience', kind: 'select', options: ['0–2', '3–5', '6–10', '10+'] },
    { name: 'country', label: 'Country' },
  ],
  'Independent Innovator': [
    { name: 'project', label: 'Project name' },
    { name: 'designation', label: 'Role' },
    { name: 'domain', label: 'Engineering domain', kind: 'select', options: [...ENGINEERING_DOMAINS] },
    { name: 'stage', label: 'Project stage', kind: 'select', options: ['Idea', 'Prototype', 'Testing', 'Pilot'] },
    { name: 'interests', label: 'Technical interests' },
    { name: 'country', label: 'Country' },
  ],
};

const organisationFields: Field[] = [
  { name: 'name', label: 'Organisation name' },
  { name: 'email', label: 'Official email', kind: 'email' },
  { name: 'website', label: 'Website' },
  { name: 'country', label: 'Country' },
  { name: 'domains', label: 'Industry domains', kind: 'select', options: [...ENGINEERING_DOMAINS] },
  { name: 'representative', label: 'Representative name' },
  { name: 'designation', label: 'Representative designation' },
  { name: 'description', label: 'Organisation description', kind: 'textarea' },
];

const expertFields: Field[] = [
  { name: 'name', label: 'Full name' },
  { name: 'email', label: 'Professional email', kind: 'email' },
  { name: 'employer', label: 'Employer' },
  { name: 'title', label: 'Job title' },
  { name: 'years', label: 'Years of experience', kind: 'select', options: ['3–5', '6–10', '11–20', '20+'] },
  { name: 'domains', label: 'Engineering expertise', kind: 'select', options: [...ENGINEERING_DOMAINS] },
  { name: 'level', label: 'Expertise level', kind: 'select', options: ['Practitioner', 'Senior', 'Principal'] },
  { name: 'trl', label: 'TRL experience', kind: 'select', options: ['TRL 1–3', 'TRL 4–6', 'TRL 7–9'] },
  { name: 'languages', label: 'Languages' },
  { name: 'country', label: 'Country' },
  { name: 'bio', label: 'Short professional biography', kind: 'textarea' },
];

export default function JoinFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const preset = params.get('role');
  const initial = roles.some((item) => item.id === preset) ? (preset as DemoRole) : null;
  const [role, setRole] = useState<DemoRole | null>(initial);
  const [step, setStep] = useState(initial ? 1 : 0);
  const [profileType, setProfileType] = useState(individualProfiles.includes(params.get('profile') as typeof individualProfiles[number]) ? params.get('profile')! : '');
  const [orgCategory, setOrgCategory] = useState(organisationCategories.includes(params.get('category') as typeof organisationCategories[number]) ? params.get('category')! : '');
  const [expertCategory, setExpertCategory] = useState('');
  const [values, setValues] = useState<Record<string, string>>({});
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [age, setAge] = useState(false);
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState('');

  const list = useMemo(() => {
    if (role === 'individual' && individualProfiles.includes(profileType as typeof individualProfiles[number])) {
      return [{ name: 'name', label: 'Full name' }, { name: 'email', label: 'Email address', kind: 'email' as const }, ...individualFields[profileType as typeof individualProfiles[number]]];
    }
    if (role === 'organisation') return organisationFields;
    if (role === 'expert') return expertFields;
    return [];
  }, [role, profileType]);

  function setField(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function continueRole() {
    if (!role) { setError('Choose how you would like to join.'); return; }
    setError('');
    setStep(1);
  }

  function continueDetails() {
    if (role === 'individual' && !profileType) { setError('Choose Student, Researcher or Independent Innovator.'); return; }
    if (role === 'organisation' && !orgCategory) { setError('Choose an organisation category.'); return; }
    if (role === 'expert' && !expertCategory) { setError('Choose a professional category.'); return; }
    const missing = list.filter((field) => !values[field.name]?.trim());
    if (missing.length) { setError(`Add ${missing[0].label.toLowerCase()}.`); return; }
    setError('');
    setStep(2);
  }

  function submit() {
    if (password.length < 8) { setError('Use at least 8 characters.'); return; }
    if (password !== confirm) { setError('The two passwords do not match.'); return; }
    if (!age || !terms) { setError('Confirm that you are 18 or over and accept the terms.'); return; }
    if (!role) return;
    const name = values.name || values.representative || 'Member';
    const email = (values.email || '').trim().toLowerCase();
    const classification: Record<string, string> = role === 'individual'
      ? { profileType }
      : role === 'organisation'
        ? { orgCategory }
        : { professionalCategory: expertCategory };
    writeSession(sessionFromRegistration(role, name, email, { ...values, ...classification }));
    setStep(3);
  }

  if (step === 3 && role) {
    const label = roles.find((item) => item.id === role)?.title;
    return (
      <section className="card">
        <p className="eyebrow">Account ready</p>
        <h1>Welcome to InΦnity</h1>
        <p>Your {label} workspace is ready in this browser tab. This preview does not create a server account, the password is not saved, and this email is not added to the prepared sign-in list. After you sign out, or after you close the tab, this registration cannot be opened again.</p>
        <button type="button" className="btn btn--primary" onClick={() => router.push(`/workspace/${role}`)}>Continue</button>
      </section>
    );
  }

  return (
    <div>
      <p className="eyebrow">Step {step + 1} of 3</p>
      <div className="progress" aria-hidden="true"><span style={{ width: `${((step + 1) / 3) * 100}%` }} /></div>
      {step === 0 && (
        <>
          <h1>How would you like to join InΦnity?</h1>
          <div className="tiles">
            {roles.map((item) => (
              <button key={item.id} type="button" className={`tile tile--button ${role === item.id ? 'is-selected' : ''}`} aria-pressed={role === item.id} onClick={() => setRole(item.id)}>
                <h2>{item.title}</h2>
                <p className="small">{item.text}</p>
              </button>
            ))}
          </div>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <button type="button" className="btn btn--primary" onClick={continueRole}>Continue</button>
        </>
      )}
      {step === 1 && role && (
        <form className="stack" onSubmit={(event) => { event.preventDefault(); continueDetails(); }}>
          <h1>{roles.find((item) => item.id === role)?.title} details</h1>
          <p className="small">Every field on this step is required. Choose the classification first, then complete the fields that appear.</p>
          {role === 'individual' ? (
            <label className="field"><span>Profile</span>
              <select value={profileType} onChange={(event) => setProfileType(event.target.value)}>
                <option value="">Select</option>
                {individualProfiles.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          ) : null}
          {role === 'organisation' ? (
            <>
              <p className="notice">Organisation verification may be required before the profile is shown publicly.</p>
              <label className="field"><span>Organisation category</span>
                <select value={orgCategory} onChange={(event) => setOrgCategory(event.target.value)}>
                  <option value="">Select</option>
                  {organisationCategories.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
            </>
          ) : null}
          {role === 'expert' ? (
            <>
              <p className="notice">Expert profiles become publicly discoverable only after verification.</p>
              <label className="field"><span>Professional category</span>
                <select value={expertCategory} onChange={(event) => setExpertCategory(event.target.value)}>
                  <option value="">Select</option>
                  {expertCategories.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
            </>
          ) : null}
          {list.map((field) => (
            <label key={field.name} className="field">
              <span>{field.label}</span>
              {field.kind === 'textarea' ? (
                <textarea value={values[field.name] ?? ''} onChange={(event) => setField(field.name, event.target.value)} rows={4} />
              ) : field.kind === 'select' ? (
                <select value={values[field.name] ?? ''} onChange={(event) => setField(field.name, event.target.value)}>
                  <option value="">Select</option>
                  {field.options?.map((option) => <option key={option}>{option}</option>)}
                </select>
              ) : (
                <input type={field.kind === 'email' ? 'email' : 'text'} value={values[field.name] ?? ''} onChange={(event) => setField(field.name, event.target.value)} autoComplete="off" />
              )}
            </label>
          ))}
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <div className="row-actions">
            <button type="button" className="btn btn--ghost" onClick={() => setStep(0)}>Back</button>
            <button type="submit" className="btn btn--primary">Continue</button>
          </div>
        </form>
      )}
      {step === 2 && (
        <form className="stack" onSubmit={(event) => { event.preventDefault(); submit(); }}>
          <h1>Password and confirmation</h1>
          <p className="small">Use at least 8 characters. The password is checked on this page and is not saved.</p>
          <label className="field">
            <span>Password</span>
            <span className="password-row">
              <input type={show ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShow((value) => !value)}>{show ? 'Hide' : 'Show'}</button>
            </span>
          </label>
          <label className="field">
            <span>Confirm password</span>
            <input type={show ? 'text' : 'password'} value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="new-password" />
          </label>
          <label className="check"><input type="checkbox" checked={age} onChange={(event) => setAge(event.target.checked)} /> I confirm I am 18 or over{role === 'organisation' ? ', including the representative' : ''}.</label>
          <label className="check"><input type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} /> I accept the <a href="/terms">terms</a> and <a href="/privacy">privacy notice</a>.</label>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <div className="row-actions">
            <button type="button" className="btn btn--ghost" onClick={() => setStep(1)}>Back</button>
            <button type="submit" className="btn btn--primary">Create account</button>
          </div>
        </form>
      )}
    </div>
  );
}
