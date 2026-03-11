import { prisma } from './prisma';

export type DashboardStats = {
  totalAccounts: number;
  passed: number;
  failed: number;
  issues: number;
  lastCheckAt: string | null;
};

export type IssueRow = {
  id: string;
  account_id: string;
  campaign_name: string;
  trigger: string;
  last_7_value: string | null;
  prev_7_value: string | null;
  detected_at: string;
};

export type AccountSummary = {
  account_id: string;
  status: string | null;
  last_check_at: string | null;
  last_log_at: string | null;
};

function toStringOrNull(value: unknown) {
  if (value === null || value === undefined) return null;
  return String(value);
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [totalAccounts, issues, lastLog] = await Promise.all([
    prisma.account.count(),
    prisma.issue.count(),
    prisma.accountLog.findFirst({
      where: { type: 'check_completed' },
      orderBy: { checked_at: 'desc' }
    })
  ]);

  const checks = await prisma.accountCheck.findMany({
    orderBy: { checked_at: 'desc' }
  });

  const latestByAccount = new Map<string, string>();
  for (const check of checks) {
    const key = check.account_id.toString();
    if (!latestByAccount.has(key)) {
      latestByAccount.set(key, check.status);
    }
  }

  let passed = 0;
  let failed = 0;
  for (const status of latestByAccount.values()) {
    if (status === 'passed') passed += 1;
    if (status === 'failed') failed += 1;
  }

  return {
    totalAccounts,
    passed,
    failed,
    issues,
    lastCheckAt: lastLog ? lastLog.checked_at.toISOString() : null
  };
}

export async function getIssues(): Promise<IssueRow[]> {
  const issues = await prisma.issue.findMany({
    orderBy: { detected_at: 'desc' }
  });

  return issues.map((issue) => ({
    id: issue.id.toString(),
    account_id: issue.account_id.toString(),
    campaign_name: issue.campaign_name,
    trigger: issue.trigger,
    last_7_value: toStringOrNull(issue.last_7_value),
    prev_7_value: toStringOrNull(issue.prev_7_value),
    detected_at: issue.detected_at.toISOString()
  }));
}

export async function getAccountSummary(accountId: bigint): Promise<AccountSummary> {
  const [lastCheck, lastLog] = await Promise.all([
    prisma.accountCheck.findFirst({
      where: { account_id: accountId },
      orderBy: { checked_at: 'desc' }
    }),
    prisma.accountLog.findFirst({
      where: { account_id: accountId },
      orderBy: { checked_at: 'desc' }
    })
  ]);

  return {
    account_id: accountId.toString(),
    status: lastCheck?.status ?? null,
    last_check_at: lastCheck ? lastCheck.checked_at.toISOString() : null,
    last_log_at: lastLog ? lastLog.checked_at.toISOString() : null
  };
}

export async function getAccountIssues(accountId: bigint): Promise<IssueRow[]> {
  const issues = await prisma.issue.findMany({
    where: { account_id: accountId },
    orderBy: { detected_at: 'desc' }
  });

  return issues.map((issue) => ({
    id: issue.id.toString(),
    account_id: issue.account_id.toString(),
    campaign_name: issue.campaign_name,
    trigger: issue.trigger,
    last_7_value: toStringOrNull(issue.last_7_value),
    prev_7_value: toStringOrNull(issue.prev_7_value),
    detected_at: issue.detected_at.toISOString()
  }));
}
