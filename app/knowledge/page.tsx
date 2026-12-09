import PublicPage from '@/components/site/PublicPage';

export const metadata = { title: 'Knowledge Hub' };

export default function KnowledgePage() {
  return (
    <PublicPage eyebrow="Knowledge Hub" title="Methods and checklists">
      <ul className="plain">
        <li>Write the engineering question, the current TRL, and what decision you need.</li>
        <li>Keep export-controlled or classified detail out of this prototype.</li>
        <li>A demo profile is not an endorsement and cannot be cited as a credential.</li>
      </ul>
    </PublicPage>
  );
}
