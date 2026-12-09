import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import SignInForm from '@/components/auth/DemoSignIn';

export const metadata = { title: 'Sign in' };

export default function SignInPage() {
  return (
    <>
      <SiteHeader />
      <main className="section">
        <div className="container">
          <SignInForm />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
