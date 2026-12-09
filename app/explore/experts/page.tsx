import PublicPage from '@/components/site/PublicPage';
import Catalog from '@/components/explore/Catalog';

export const metadata = { title: 'Explore experts' };

export default function ExpertsPage() {
  return (
    <PublicPage eyebrow="Directory" title="Explore experts">
      <p className="lede">Every profile on this page is fictional and marked Demo. None of these people can be booked, and none of the credentials are real.</p>
      <Catalog kind="experts" />
    </PublicPage>
  );
}
