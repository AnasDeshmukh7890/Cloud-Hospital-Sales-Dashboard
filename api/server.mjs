import http from 'node:http';
import {
  existsSync,
  readFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(currentDir, '..');
const distDir = path.join(projectDir, 'dist');

const rows = JSON.parse(
  readFileSync(
    path.join(currentDir, 'transactions.json'),
    'utf8',
  ),
);

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');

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

  if (['/api/summary', '/api/transactions'].includes(url.pathname)) {
    const mode = url.searchParams.get('scenario') || 'normal';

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

    return;
  }

  if (!existsSync(distDir)) {
    res.writeHead(503, {
      'Content-Type': 'text/plain; charset=utf-8',
    });
    res.end('Production build not found. Run npm run build.');
    return;
  }

  const requestedPath = decodeURIComponent(url.pathname);
  const relativePath = requestedPath === '/'
    ? 'index.html'
    : requestedPath.replace(/^\/+/, '');

  const filePath = path.resolve(distDir, relativePath);

  if (!filePath.startsWith(`${distDir}${path.sep}`) && filePath !== path.join(distDir, 'index.html')) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const extension = path.extname(filePath).toLowerCase();

  res.writeHead(200, {
    'Content-Type': mimeTypes[extension] || 'application/octet-stream',
  });
  res.end(readFileSync(filePath));
});

server.listen(
  Number(process.env.PORT || 4174),
  '0.0.0.0',
  () => {
    process.stdout.write('Cloud Hospital server is running\n');
  },
);
