import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type DashboardStats = {
  totalAccounts: number;
  passed: number;
  failed: number;
  issues: number;
  lastCheckAt: string | null;
};

function formatDate(value: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date);
}

async function getBaseUrl() {
  const hdrs = await headers();
  const proto = hdrs.get('x-forwarded-proto') ?? 'http';
  const host = hdrs.get('x-forwarded-host') ?? hdrs.get('host') ?? 'localhost:3000';
  return `${proto}://${host}`;
}

async function fetchDashboardStats(): Promise<DashboardStats> {
  const baseUrl = await getBaseUrl();
  const response = await fetch(`${baseUrl}/api/dashboard`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to load dashboard stats');
  }

  return response.json();
}

export default async function DashboardPage() {
  const stats = await fetchDashboardStats();

  return (
    <div>
      <h1>Dashboard</h1>
      <p className="section-title">Overview</p>
      <div className="grid grid-4">
        <div className="card">
          <h3>Total Accounts</h3>
          <div className="metric">{stats.totalAccounts ?? 0}</div>
        </div>
        <div className="card">
          <h3>Passed</h3>
          <div className="metric">{stats.passed ?? 0}</div>
        </div>
        <div className="card">
          <h3>Failed</h3>
          <div className="metric">{stats.failed ?? 0}</div>
        </div>
        <div className="card">
          <h3>Issues</h3>
          <div className="metric">{stats.issues ?? 0}</div>
        </div>
      </div>

      <p className="section-title">Last Check</p>
      <div className="card">
        <div className="kv">Last check completed: <span>{formatDate(stats.lastCheckAt)}</span></div>
      </div>
    </div>
  );
}
