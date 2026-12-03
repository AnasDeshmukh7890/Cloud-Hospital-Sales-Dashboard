import React from 'react';
import styles from './Header.module.css';

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <img
          src="/logo.svg"
          alt=""
          className={styles.logo}
        />
        <span>Cloud Hospital</span>
      </div>

      <span className={styles.admin}>Admin</span>
    </header>
  );
}
