import { NextResponse } from 'next/server';
import { getAccountIssues, getAccountSummary } from '../../../../lib/queries';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: { accountId: string } }
) {
  let accountId: bigint | null = null;

  try {
    accountId = BigInt(params.accountId);
  } catch {
    accountId = null;
  }

  if (!accountId) {
    return NextResponse.json({ error: 'Invalid account id' }, { status: 400 });
  }

  const [summary, issues] = await Promise.all([
    getAccountSummary(accountId),
    getAccountIssues(accountId)
  ]);

  return NextResponse.json({ summary, issues });
}
