import http from 'node:http';
import { readFileSync } from 'node:fs';

const rows = JSON.parse(
  readFileSync(new URL('./transactions.json', import.meta.url), 'utf8'),
);

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const mode = url.searchParams.get('scenario') || 'normal';

  const send = (status, data) => {
    res.writeHead(status, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    });

    res.end(JSON.stringify(data));
  };

  if (req.method !== 'GET') {
    send(405, { error: 'Method not allowed' });
    return;
  }

  if (!['/api/summary', '/api/transactions'].includes(url.pathname)) {
    send(404, { error: 'Not found' });
    return;
  }

  if (mode === 'error') {
    send(503, { error: 'Service temporarily unavailable' });
    return;
  }

  if (!['normal', 'empty', 'slow'].includes(mode)) {
    send(400, { error: 'Unknown scenario' });
    return;
  }

  const data = mode === 'empty' ? [] : rows;

  const result = url.pathname === '/api/transactions'
    ? { transactions: data }
    : {
      gross_paid_inr: data
        .filter((x) => x.status === 'Paid')
        .reduce((sum, x) => sum + x.amount_inr, 0),
      transaction_count: data.length,
      paid_count: data.filter((x) => x.status === 'Paid').length,
      pending_count: data.filter((x) => x.status === 'Pending').length,
    };

  setTimeout(() => {
    send(200, result);
  }, mode === 'slow' ? 1500 : 100);
});

server.listen(
  Number(process.env.PORT || 4174),
  '127.0.0.1',
  () => {
    process.stdout.write('Local reference API ready\n');
  },
);
