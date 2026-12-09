import PublicPage from '@/components/site/PublicPage';
import Catalog from '@/components/explore/Catalog';

export const metadata = { title: 'Explore projects' };

export default function ProjectsPage() {
  return (
    <PublicPage eyebrow="Projects" title="Explore projects">
      <p className="lede">These cards are demonstration projects. They are not flown hardware, and a visitor cannot edit them.</p>
      <Catalog kind="projects" />
    </PublicPage>
  );
}
