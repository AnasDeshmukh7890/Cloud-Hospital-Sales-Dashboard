import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const transactionsFile = new URL(
  '../data/transactions.json',
  import.meta.url,
);

const filePath = fileURLToPath(transactionsFile);

const transactions = JSON.parse(
  readFileSync(filePath, 'utf8'),
);

export default transactions;
