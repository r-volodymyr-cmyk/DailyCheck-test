const { createServer } = require('http');
const next = require('next');
const { Server } = require('socket.io');
const { Pool } = require('pg');
require('dotenv').config();

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || '127.0.0.1';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

const connectionString = process.env.DATABASE_URL;
const pool = connectionString ? new Pool({ connectionString }) : null;

if (!pool) {
  console.warn('DATABASE_URL is not set. Realtime updates are disabled.');
}

let lastSignature = null;

async function checkDbUpdates(io) {
  if (!pool) return;
  try {
    const result = await pool.query(
      `
      SELECT
        COALESCE(MAX(issues.id), 0) AS max_issue_id,
        COALESCE(MAX(account_logs.id), 0) AS max_log_id,
        COALESCE(MAX(issues.detected_at), '1970-01-01'::timestamp) AS last_issue,
        COALESCE(MAX(account_logs.checked_at), '1970-01-01'::timestamp) AS last_log,
        (SELECT COUNT(*) FROM issues) AS issues_count,
        (SELECT COUNT(*) FROM account_logs) AS logs_count
      FROM issues
      FULL JOIN account_logs ON TRUE;
      `
    );

    const row = result.rows[0];
    const signature = [
      row.max_issue_id,
      row.max_log_id,
      row.issues_count,
      row.logs_count,
      row.last_issue.toISOString(),
      row.last_log.toISOString()
    ].join('|');

    if (signature !== lastSignature) {
      lastSignature = signature;
      io.emit('db_update', {
        lastIssueAt: row.last_issue.toISOString(),
        lastLogAt: row.last_log.toISOString()
      });
    }
  } catch (error) {
    console.error('DB poll error:', error.message);
  }
}

app.prepare().then(() => {
  const server = createServer((req, res) => handle(req, res));
  const io = new Server(server, { path: '/socket.io' });

  io.on('connection', (socket) => {
    socket.emit('db_update', { initial: true });
  });

  setInterval(() => checkDbUpdates(io), 2000);

  server.listen(port, hostname, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
