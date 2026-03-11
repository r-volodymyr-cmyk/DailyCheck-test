import type { ReactNode } from 'react';
import './globals.css';
import RealtimeRefresh from '../components/RealtimeRefresh';

export const metadata = {
  title: 'DailyCheck',
  description: 'Daily Google Ads health checks'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <nav>
          <strong>DailyCheck</strong>
          <a href="/">Dashboard</a>
          <a href="/issues">Issues</a>
        </nav>
        <main>{children}</main>
        <RealtimeRefresh />
      </body>
    </html>
  );
}
