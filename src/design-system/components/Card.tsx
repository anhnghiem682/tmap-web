import React from 'react';
import clsx from 'clsx';
import styles from './Card.module.css';

export interface CardProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
  children?: React.ReactNode;
}

export function Card({
  title,
  subtitle,
  actions,
  padding = 'md',
  className,
  children,
}: CardProps) {
  return (
    <div className={clsx(styles.card, styles[`card--padding-${padding}`], className)}>
      {(title || actions) && (
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            {title && <div className={styles.title}>{title}</div>}
            {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
          </div>
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      )}
      {children && <div className={styles.body}>{children}</div>}
    </div>
  );
}

export default Card;
