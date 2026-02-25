import './globals.css';
import AppShell from '@/components/AppShell';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Digital Chef — AI Kitchen Companion',
  description: 'Your AI-powered kitchen companion for recipes, meal planning, and nutrition tracking.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
