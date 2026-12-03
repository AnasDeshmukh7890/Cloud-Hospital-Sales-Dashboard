import React from 'react';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
    });
  };

  return (
    <aside className={styles.sidebar}>
      <p className={styles.heading}>WORKSPACE</p>

      <nav className={styles.navigation} aria-label="Main navigation">
        <button
          type="button"
          className={styles.active}
          onClick={() => scrollToSection('overview')}
        >
          Sales overview
        </button>

        <button
          type="button"
          onClick={() => scrollToSection('transactions')}
        >
          Transactions
        </button>
      </nav>
    </aside>
  );
}
