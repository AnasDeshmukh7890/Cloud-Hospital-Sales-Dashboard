// eslint-disable-next-line import/extensions
import transactions from '../lib/transactions.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      error: 'Method not allowed',
    });
  }

  const mode = req.query.scenario || 'normal';

  if (mode === 'error') {
    return res.status(503).json({
      error: 'Service temporarily unavailable',
    });
  }

  if (!['normal', 'empty', 'slow'].includes(mode)) {
    return res.status(400).json({
      error: 'Unknown scenario',
    });
  }

  const data = mode === 'empty' ? [] : transactions;
  const result = { transactions: data };

  if (mode === 'slow') {
    return setTimeout(() => {
      res.status(200).json(result);
    }, 1500);
  }

  return res.status(200).json(result);
}
