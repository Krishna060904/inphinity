import PublicPage from '@/components/site/PublicPage';

export const metadata = { title: 'Help' };

export default function HelpPage() {
  return (
    <PublicPage eyebrow="Help" title="Help and support">
      <h2 id="password">Forgot password</h2>
      <p>Password reset email is not available in this preview. Nothing is sent, and passwords are not stored. You can sign in again with your email, or start from Get Started.</p>
      <h2>What is saved?</h2>
      <p>Your session and the records you create stay in this browser tab. Refreshing keeps them. Closing the tab clears them. Your email can be remembered only if you tick Remember me, and the password is never written to storage.</p>
    </PublicPage>
  );
}
