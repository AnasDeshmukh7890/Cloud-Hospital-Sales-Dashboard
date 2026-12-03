import React, { useEffect, useState } from 'react';
import styles from './App.module.css';

import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import SummaryCard from './components/dashboard/SummaryCard';
import TransactionTable from './components/transactions/TransactionTable';

const formatINR = (amount) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(Number(amount) || 0);

export default function App() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchSummary = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetch('/api/summary', {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            'Unable to load dashboard summary. Please try again.',
          );
        }

        const data = await response.json();

        setSummary(data);
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError(
            fetchError.message || 'Something went wrong.',
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSummary();

    return () => {
      controller.abort();
    };
  }, [retryCount]);

  const handleRetry = () => {
    setRetryCount((previousCount) => previousCount + 1);
  };

  return (
    <div className={styles.app}>
      <Header />

      <div className={styles.workspace}>
        <Sidebar />

        <main className={styles.main}>
          <section
            id="overview"
            className={styles.overview}
          >
            <div className={styles.heading}>
              <h1>Sales overview</h1>
              <p>Sales workspace · November 2026</p>
            </div>

            {loading && (
              <p className={styles.message} role="status">
                Loading dashboard summary...
              </p>
            )}

            {!loading && error && (
              <div className={styles.error} role="alert">
                <p>{error}</p>

                <button
                  type="button"
                  onClick={handleRetry}
                >
                  Retry
                </button>
              </div>
            )}

            {!loading && !error && summary && (
              <div className={styles.summaryGrid}>
                <SummaryCard
                  title="Gross paid"
                  value={formatINR(summary.gross_paid_inr)}
                  subtitle="Total amount from paid transactions"
                />

                <SummaryCard
                  title="Total transactions"
                  value={summary.transaction_count}
                  subtitle="All transaction records"
                />

                <SummaryCard
                  title="Paid transactions"
                  value={summary.paid_count}
                  subtitle="Successfully paid transactions"
                />

                <SummaryCard
                  title="Pending transactions"
                  value={summary.pending_count}
                  subtitle="Transactions awaiting payment"
                />
              </div>
            )}
          </section>

          <section
            id="transactions"
            className={styles.transactions}
          >
            <TransactionTable />
          </section>
        </main>
      </div>
    </div>
  );
}
