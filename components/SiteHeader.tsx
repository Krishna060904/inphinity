import MarketingHeader from '@/components/site/MarketingHeader';

/** Public chrome. Demo sign-in is handled in the browser, so this header does not read the database. */
export default function SiteHeader() {
  return <MarketingHeader />;
}
