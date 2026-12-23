import type { ReactNode } from 'react';
import styles from './PageHeader.module.css';

/** The page title with its view tabs on the left and actions on the right. */
export function PageHeader({ title, tabs, actions }: { title: string; tabs: ReactNode; actions: ReactNode }) {
  return (
    <div className={styles.header}>
      <div className={styles.group}>
        <h1 className={styles.title}>{title}</h1>
        {tabs}
      </div>
      <div className={styles.actions}>{actions}</div>
    </div>
  );
}
