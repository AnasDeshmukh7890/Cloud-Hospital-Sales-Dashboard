import React from 'react';
import PropTypes from 'prop-types';
import styles from './SummaryCard.module.css';

export default function SummaryCard({ title, value, subtitle }) {
  return (
    <article className={styles.card}>
      <p className={styles.title}>{title}</p>
      <h2 className={styles.value}>{value}</h2>

      {subtitle && (
        <p className={styles.subtitle}>{subtitle}</p>
      )}
    </article>
  );
}

SummaryCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.number,
  ]).isRequired,
  subtitle: PropTypes.string,
};

SummaryCard.defaultProps = {
  subtitle: '',
};
