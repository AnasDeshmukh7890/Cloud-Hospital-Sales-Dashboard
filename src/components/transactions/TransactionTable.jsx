import React, { useEffect, useMemo, useState } from 'react';
import styles from './TransactionTable.module.css';

const PAGE_SIZE = 10;

const formatINR = (amount) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(Number(amount) || 0);

export default function TransactionTable() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [channelFilter, setChannelFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date-desc');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();

    const fetchTransactions = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetch('/api/transactions', {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            'Unable to load transactions. Please try again.',
          );
        }

        const data = await response.json();

        if (!Array.isArray(data.transactions)) {
          throw new Error(
            'Invalid transaction data received from API.',
          );
        }

        setTransactions(data.transactions);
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

    fetchTransactions();

    return () => {
      controller.abort();
    };
  }, [retryCount]);

  const filteredTransactions = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    const filtered = transactions.filter((transaction) => {
      const matchesSearch = (
        transaction.id.toLowerCase().includes(searchText)
        || transaction.service.toLowerCase().includes(searchText)
      );

      const matchesStatus = (
        statusFilter === 'All'
        || transaction.status === statusFilter
      );

      const matchesChannel = (
        channelFilter === 'All'
        || transaction.channel === channelFilter
      );

      return matchesSearch && matchesStatus && matchesChannel;
    });

    return filtered.sort((first, second) => {
      if (sortBy === 'date-asc') {
        return first.date.localeCompare(second.date);
      }

      if (sortBy === 'date-desc') {
        return second.date.localeCompare(first.date);
      }

      if (sortBy === 'amount-asc') {
        return first.amount_inr - second.amount_inr;
      }

      return second.amount_inr - first.amount_inr;
    });
  }, [
    transactions,
    search,
    statusFilter,
    channelFilter,
    sortBy,
  ]);

  const totalPages = Math.ceil(
    filteredTransactions.length / PAGE_SIZE,
  );

  const startIndex = (currentPage - 1) * PAGE_SIZE;

  const currentTransactions = filteredTransactions.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const handleChannelChange = (value) => {
    setChannelFilter(value);
    setCurrentPage(1);
  };

  const handleSortChange = (value) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const handleRetry = () => {
    setRetryCount((previous) => previous + 1);
  };

  const getStatusClass = (status) => {
    if (status === 'Paid') return styles.paid;
    if (status === 'Pending') return styles.pending;
    if (status === 'Refunded') return styles.refunded;
    return '';
  };

  return (
    <section
      className={styles.container}
      aria-labelledby="transactions-title"
    >
      <div className={styles.heading}>
        <div>
          <h2 id="transactions-title">Transactions</h2>
          <p>View and manage all sales transactions</p>
        </div>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchBox}>
          <label htmlFor="transaction-search">
            <span>Search</span>
            <input
              id="transaction-search"
              type="search"
              placeholder="Search ID or service..."
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
            />
          </label>
        </div>

        <div className={styles.filterGroup}>
          <label htmlFor="status-filter">
            <span>Status</span>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(event) => handleStatusChange(event.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Refunded">Refunded</option>
            </select>
          </label>
        </div>

        <div className={styles.filterGroup}>
          <label htmlFor="channel-filter">
            <span>Channel</span>
            <select
              id="channel-filter"
              value={channelFilter}
              onChange={(event) => handleChannelChange(event.target.value)}
            >
              <option value="All">All channels</option>
              <option value="Online">Online</option>
              <option value="Partner">Partner</option>
              <option value="Desk">Desk</option>
            </select>
          </label>
        </div>

        <div className={styles.filterGroup}>
          <label htmlFor="sort-filter">
            <span>Sort by</span>
            <select
              id="sort-filter"
              value={sortBy}
              onChange={(event) => handleSortChange(event.target.value)}
            >
              <option value="date-desc">Date: Newest first</option>
              <option value="date-asc">Date: Oldest first</option>
              <option value="amount-desc">Amount: High to low</option>
              <option value="amount-asc">Amount: Low to high</option>
            </select>
          </label>
        </div>
      </div>

      {loading && (
        <p className={styles.message} role="status">
          Loading transactions...
        </p>
      )}

      {!loading && error && (
        <div className={styles.error} role="alert">
          <p>{error}</p>
          <button type="button" onClick={handleRetry}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <p className={styles.resultCount} aria-live="polite">
            Showing
            {' '}
            {filteredTransactions.length === 0 ? 0 : startIndex + 1}
            {' - '}
            {Math.min(
              startIndex + PAGE_SIZE,
              filteredTransactions.length,
            )}
            {' of '}
            {filteredTransactions.length}
            {' '}
            transactions
          </p>

          {currentTransactions.length === 0 ? (
            <div className={styles.empty}>
              <h3>No transactions found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Transaction ID</th>
                    <th scope="col">Date</th>
                    <th scope="col">Service</th>
                    <th scope="col">Channel</th>
                    <th scope="col">Amount</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {currentTransactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td data-label="Transaction ID">
                        {transaction.id}
                      </td>
                      <td data-label="Date">
                        {transaction.date}
                      </td>
                      <td data-label="Service">
                        {transaction.service}
                      </td>
                      <td data-label="Channel">
                        {transaction.channel}
                      </td>
                      <td data-label="Amount">
                        {formatINR(transaction.amount_inr)}
                      </td>
                      <td data-label="Status">
                        <span
                          className={`${styles.status} ${getStatusClass(transaction.status)}`}
                        >
                          {transaction.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
              >
                Previous
              </button>

              <span>
                Page
                {' '}
                {currentPage}
                {' '}
                of
                {' '}
                {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
