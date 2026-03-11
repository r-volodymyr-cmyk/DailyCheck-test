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

type AccountSummary = {
  account_id: string;
  status: string | null;
  last_check_at: string | null;
  last_log_at: string | null;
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

async function fetchAccount(accountId: string): Promise<{ summary: AccountSummary; issues: IssueRow[] }>{
  const baseUrl = await getBaseUrl();
  const response = await fetch(`${baseUrl}/api/account/${accountId}`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to load account');
  }

  return response.json();
}

export default async function AccountPage({
  params
}: {
  params: Promise<{ accountId: string }>;
}) {
  const resolvedParams = await params;
  const { summary, issues } = await fetchAccount(resolvedParams.accountId);

  return (
    <div>
      <h1>Account {summary.account_id}</h1>
      <div className="card">
        <div className="kv">Last status: <span>{summary.status ?? '—'}</span></div>
        <div className="kv">Last check: <span>{formatDate(summary.last_check_at)}</span></div>
        <div className="kv">Last log: <span>{formatDate(summary.last_log_at)}</span></div>
      </div>

      <p className="section-title">Issues</p>
      {issues.length === 0 ? (
        <div className="empty">No issues for this account.</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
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
