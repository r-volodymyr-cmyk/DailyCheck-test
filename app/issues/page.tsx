import Link from 'next/link';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type IssueRow = {
  id: string;
  account_id: string;
  campaign_name: string;
  trigger: string;
  last_7_value: string | null;
  prev_7_value: string | null;
  detected_at: string;
};

function formatDate(value: string) {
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

async function fetchIssues(): Promise<IssueRow[]> {
  const baseUrl = await getBaseUrl();
  const response = await fetch(`${baseUrl}/api/issues`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to load issues');
  }

  return response.json();
}

export default async function IssuesPage() {
  const issues = await fetchIssues();

  return (
    <div>
      <h1>Issues</h1>
      {issues.length === 0 ? (
        <div className="empty">No issues detected yet.</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Account</th>
              <th>Campaign</th>
              <th>Trigger</th>
              <th>Last</th>
              <th>Prev</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {issues.map((issue) => (
              <tr key={issue.id}>
                <td>
                  <Link href={`/account/${issue.account_id}`}>{issue.account_id}</Link>
                </td>
                <td>{issue.campaign_name}</td>
                <td>{issue.trigger}</td>
                <td>{issue.last_7_value ?? '—'}</td>
                <td>{issue.prev_7_value ?? '—'}</td>
                <td>{formatDate(issue.detected_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
