import './globals.css';
import Link from 'next/link';
import { isAdmin } from '@/lib/auth';
import AdminButton from '@/components/AdminButton';

export const metadata = {
  title: 'Practicals',
  description: 'Lab practicals: code, notebooks and files',
};

export const viewport = {
  themeColor: '#0e1014',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }) {
  const admin = await isAdmin();
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <header className="header">
          <div className="header-inner">
            <Link href="/" className="brand">Practicals</Link>
            <AdminButton admin={admin} />
          </div>
        </header>
        <main className="container" id="main">
          {children}
        </main>
      </body>
    </html>
  );
}
