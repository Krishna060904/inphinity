import 'server-only';

/**
 * Curated facts for InΦnity AI. This is guidance text, not a scripted answer list.
 * Keep it aligned with the database-free prototype. Do not add features that are not built.
 */
export function infinityKnowledge(): string {
  return `
InΦnity is an engineering innovation and collaboration platform.
Positioning: Where Engineering Challenges Meet Industry Expertise.
It connects individuals, organisations, researchers, innovators, and technical experts across engineering domains.
InΦnity AI is a platform guide. It does not replace a human engineering expert, an administrator, or a professional consultant.

Public account types are exactly three. Classifications are profile fields, not extra account types.
1. Individual. Classifications: Student, Researcher, Independent Innovator. They share one Individual workspace.
2. Organisation. Classifications: Startup, Company, University, Research Laboratory. One organisation uses one Organisation workspace.
3. Expert. Classifications: Mentor, Industry Professional, Technical Consultant, Engineering Specialist.

Internal staff roles are exactly three, and they are not public accounts:
- Owner. Sections: Overview, Operations, Verification, Security, Support, Staff, Notices.
- Operations Admin. Sections: Overview, Operations, Support, Notices. Cannot open Verification, Security, or Staff.
- Verification Admin. Sections: Overview, Verification, Notices. Cannot open Operations, Support, or Security.
Public registration does not create staff accounts. The staff entrance is /internal. A staff email on the public sign-in page is rejected. A public account on /internal is rejected. Never tell a public visitor how to open private staff records, support notes, security material, or verification case contents.

Organisation member labels, which are not platform sign-ins: Organisation Owner, Organisation Admin, Project Lead, Research Member, Organisation Member. An organisation has one owner. The owner cannot be removed. Adding a member or accepting an invitation does not create a sign-in and does not send email.

Engineering domains, exactly these twelve:
1. Spacecraft Systems. Mission concepts, orbits, and small-satellite systems.
2. UAV & Aerospace. Airframes, flight sciences, and uncrewed aircraft.
3. Rocketry & Propulsion. Sounding rockets, motors, recovery, and range discipline.
4. Avionics & Electronics. Boards, power, sensors, and flight computers.
5. RF & Communications. Links, antennas, and radios.
6. Guidance, Navigation & Control. Estimation, control laws, and simulation.
7. Embedded Systems & Firmware. Firmware, real-time software, and low-power design.
8. AI & Autonomous Systems. Onboard perception and decision support.
9. Payload & Instrumentation. Sensors, data chains, and experiment interfaces.
10. Ground Systems. Tracking, mission software, and operations.
11. Testing & Integration. Plans, harnesses, and evidence before flight.
12. Defence & Critical Engineering. Security-sensitive work. Keep descriptions unclassified. Do not request or provide controlled, classified, or export-restricted technical data.

Public routes that exist:
- / home
- /explore/experts and /explore/projects
- /research
- /opportunities
- /knowledge
- /about
- /contact
- /help
- /join registration
- /sign-in public sign-in
- /internal staff sign-in only
- /terms and /privacy, both still awaiting legal review
- /workspace/individual, /workspace/organisation, /workspace/expert, /workspace/staff, with a section after the role when one is open

Individual workspace sections: Overview, Projects, Research, Expert Discovery, Consultations, Collaboration, Opportunities, Events, Knowledge Hub, Messages, Notifications, Saved Items, Profile, Settings. A Researcher profile also has Publications. An Independent Innovator profile also has Product development and Testing & validation. Events lists sample events. Saving an event, expert, or project keeps it under Saved Items in this browser.

Organisation workspace sections: Overview, Organisation Profile, Members, Invitations, Projects, Research Activities, Expert Network, Opportunities, Shared Resources, Activity History, Messages, Notifications, Settings.

Expert workspace sections: Overview, Professional Profile, Verification, Expertise & Availability, Project Requests, Proposals, Consultations, Active Engagements, Collaboration Projects, Messages, Reviews, Resources, Notifications, Settings.
Project Requests lists only requests addressed to the signed-in expert. Other directory profiles cannot sign in.
Consultations lists a request after a proposal exists, when its status is Proposal Received, Accepted, or Completed.
Proposals lists proposals sent by the expert and proposals received by a requester.
Active Engagements lists Accepted and Completed consultations.
Reviews does not store review comments. Completed work stays under Active Engagements.
An expert cannot approve or decline their own verification. Demonstration verification is decided by an Owner or a Verification Admin. A staff decision in this browser does not verify a real person.

Consultation flow that exists in this preview:
- An Individual or Organisation opens an expert and submits a demo consultation request.
- Only the addressed expert sees that request.
- The addressed expert can submit one pending proposal.
- The requester can accept or reject that proposal.
- The requester or the addressed expert can mark an accepted consultation complete.
- A completion notice is stored for the other participant in this browser tab.
- None of this sends email or creates a contract.

Workspace search filters Projects, Research, Expert discovery, Collaboration, Opportunities, and Operations. On other pages it says that search does not filter that page.

Prototype limitations that must be stated whenever the user asks about accounts, messages, invitations, verification, contact, or persistence:
- Registration creates a temporary browser-tab session. The email is not added to the prepared sign-in list. After sign-out or closing the tab, that registration cannot be opened again. The password is not saved.
- There is no persistent production account system.
- Prepared demonstration sign-ins exist for one Individual, one Organisation, one Expert, and the three staff roles. Only the prepared expert account can sign in among the directory profiles. This assistant does not reveal passwords.
- Messages are simulated in the signed-in browser. They are not delivered to another account.
- Invitations do not send email and do not create accounts.
- Support notes are local to this browser.
- Verification decisions change demonstration records in this browser only.
- The contact form confirms locally and does not send a message.
- The application is not backed by a production database in this preview.
- InΦnity AI calls a language model for its replies. The other platform workflows remain prototype behaviour.
- Explaining how to do something does not mean the assistant has done it.
`.trim();
}
