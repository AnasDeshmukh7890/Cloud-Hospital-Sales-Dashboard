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

  const result = {
    gross_paid_inr: data
      .filter((x) => x.status === 'Paid')
      .reduce((sum, x) => sum + x.amount_inr, 0),
    transaction_count: data.length,
    paid_count: data.filter((x) => x.status === 'Paid').length,
    pending_count: data.filter((x) => x.status === 'Pending').length,
  };

  if (mode === 'slow') {
    return setTimeout(() => {
      res.status(200).json(result);
    }, 1500);
  }

  return res.status(200).json(result);
}
