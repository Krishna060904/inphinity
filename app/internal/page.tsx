import type { Metadata } from 'next';
import SignInForm from '@/components/auth/DemoSignIn';
import Logo from '@/components/Logo';

export const metadata: Metadata = {
  title: 'Staff sign in',
  robots: { index: false, follow: false },
};

export default function InternalAccessPage() {
  return (
    <main className="section">
      <div className="container">
        <p style={{ marginBottom: 24 }}><Logo /></p>
        <SignInForm scope="staff" />
      </div>
    </main>
  );
}
