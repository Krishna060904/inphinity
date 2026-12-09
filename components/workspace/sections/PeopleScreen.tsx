'use client';

import { useState } from 'react';
import type { OrgRole } from '@/lib/demo/types';
import { acceptInvitation, addOrganisationMember, addTeamMember, createInvitation, listInvitations, listMembers, listTeam, removeMember, removeTeamMember, updateMemberDetails, updateMemberRole, updateTeamRole } from '@/lib/demo/services';
import { useDemoTick } from '@/lib/demo/useDemo';
import EmptyState from '@/components/ui/EmptyState';

const roles: OrgRole[] = ['Organisation Admin', 'Project Lead', 'Research Member', 'Organisation Member'];

export default function PeopleScreen({ kind }: { kind: 'members' | 'invitations' | 'team' }) {
  useDemoTick();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<OrgRole>('Organisation Member');
  const [editing, setEditing] = useState('');
  const [removing, setRemoving] = useState('');
  const [message, setMessage] = useState('');
  const [ok, setOk] = useState(true);
  const members = kind === 'team' ? listTeam() : listMembers();
  const invitations = listInvitations();
  const pending = invitations.filter((item) => item.status === 'Pending');
  const accepted = invitations.filter((item) => item.status === 'Accepted');

  function add(event: React.FormEvent) {
    event.preventDefault();
    const result = kind === 'invitations'
      ? createInvitation({ email, role })
      : kind === 'team'
        ? addTeamMember({ name, email, role })
        : addOrganisationMember({ name, email, role });
    setOk(result.ok);
    setMessage(result.ok ? (kind === 'invitations' ? 'Invitation saved here. No email was sent and no account was created.' : 'Saved in this browser. This does not create a sign-in.') : result.error);
    if (result.ok) { setName(''); setEmail(''); }
  }

  function saveEdit(event: React.FormEvent) {
    event.preventDefault();
    const result = updateMemberDetails(editing, { name, email });
    setOk(result.ok);
    setMessage(result.ok ? 'Member details saved in this browser.' : result.error);
    if (result.ok) { setEditing(''); setName(''); setEmail(''); }
  }

  return (
    <div className="stack">
      <p>{kind === 'invitations' ? 'Invitations are membership labels inside this organisation. Nothing is emailed.' : kind === 'members' ? 'Members belong to this organisation. Adding one does not create a platform account.' : 'Teammates are demonstration labels in this browser.'}</p>
      {message ? <p className={ok ? 'form-ok' : 'form-error'} role={ok ? 'status' : 'alert'}>{message}</p> : null}
      <form className="card stack" onSubmit={editing ? saveEdit : add}>
        <h2>{editing ? 'Edit member' : kind === 'invitations' ? 'Invite a fictional member' : kind === 'team' ? 'Add a demo teammate' : 'Add a demo member'}</h2>
        {kind !== 'invitations' || editing ? <label className="field"><span>Name</span><input value={name} onChange={(event) => setName(event.target.value)} required /></label> : null}
        <label className="field"><span>Email</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="member.demo@inphinity.test" required /></label>
        {editing ? null : (
          <label className="field"><span>Role</span>
            <select value={role} onChange={(event) => setRole(event.target.value as OrgRole)}>{roles.map((item) => <option key={item}>{item}</option>)}</select>
          </label>
        )}
        <div className="row-actions">
          <button className="btn btn--primary" type="submit">{editing ? 'Save details' : 'Save'}</button>
          {editing ? <button type="button" className="btn btn--ghost" onClick={() => { setEditing(''); setName(''); setEmail(''); }}>Cancel</button> : null}
        </div>
      </form>
      {kind === 'invitations' ? (
        <>
          <h2>Pending invitations</h2>
          {pending.length === 0 ? <EmptyState title="No invitations yet" text="Invite a member of this organisation with the form above. Accepting an invitation does not create a sign-in." /> : pending.map((item) => (
            <article key={item.id} className="card">
              <h3>{item.email}</h3>
              <p className="small">{item.role} · Pending</p>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => { const result = acceptInvitation(item.id); setOk(result.ok); setMessage(result.ok ? 'Marked accepted in this browser. No email was sent.' : result.error); }}>Mark accepted</button>
            </article>
          ))}
          <h2>Accepted invitations</h2>
          {accepted.length === 0 ? <p>No invitations have been marked accepted in this browser.</p> : accepted.map((item) => (
            <article key={item.id} className="card"><h3>{item.email}</h3><p className="small">{item.role} · Accepted</p></article>
          ))}
        </>
      ) : members.length === 0 ? <EmptyState title="No members yet" text="Add a demonstration member, or accept an invitation. The organisation owner cannot be removed." /> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id}>
                  <td>{member.name}</td>
                  <td>{member.email}</td>
                  <td>
                    {member.role === 'Organisation Owner' ? 'Organisation Owner' : (
                      <select aria-label={`Role for ${member.name}`} value={member.role} onChange={(event) => { const result = kind === 'team' ? updateTeamRole(member.id, event.target.value as OrgRole) : updateMemberRole(member.id, event.target.value as OrgRole); setOk(result.ok); setMessage(result.ok ? 'Role updated in this browser.' : result.error); }}>
                        {roles.map((item) => <option key={item}>{item}</option>)}
                      </select>
                    )}
                  </td>
                  <td>
                    {kind === 'members' ? <button type="button" className="btn btn--ghost btn--sm" onClick={() => { setEditing(member.id); setName(member.name); setEmail(member.email); }}>Edit</button> : null}
                    {member.role === 'Organisation Owner' ? null : removing === member.id ? (
                      <>
                        <span className="xsmall">Remove this demonstration member?</span>
                        <button type="button" className="btn btn--danger btn--sm" onClick={() => { const result = kind === 'team' ? removeTeamMember(member.id) : removeMember(member.id); setOk(result.ok); setMessage(result.ok ? 'Removed in this browser.' : result.error); setRemoving(''); }}>Confirm</button>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setRemoving('')}>Cancel</button>
                      </>
                    ) : <button type="button" className="btn btn--ghost btn--sm" onClick={() => setRemoving(member.id)}>Remove</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
