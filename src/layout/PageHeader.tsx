import type { ReactNode } from 'react';
import styles from './PageHeader.module.css';

/** The page title with its status and view tabs on the left and actions on the right. */
export function PageHeader({
  title,
  status,
  tabs,
  actions,
  stackActions = false,
}: {
  title: string;
  /** A Chip next to the title. */
  status?: ReactNode;
  tabs?: ReactNode;
  actions: ReactNode;
  /** On phones, the actions fill the width and the last one, the main action, gets its own row. */
  stackActions?: boolean;
}) {
  return (
    <div className={styles.header}>
      <div className={styles.group}>
        <div className={styles.titleGroup}>
          <h1 className={styles.title}>{title}</h1>
          {status}
        </div>
        {tabs}
      </div>
      <div className={`${styles.actions} ${stackActions ? styles.stacked : ''}`}>{actions}</div>
    </div>
  );
}
