import { Card, CardDescription, CardHeader, CardTitle } from '@gokulravichandran-ux/claude-ds';
import type { ReactNode } from 'react';
import styles from './SectionCard.module.css';

/** A Claude DS Card with the larger title and padding used for page sections. */
export function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card className={styles.card}>
      <CardHeader className={styles.cardHeader}>
        <CardTitle className={styles.cardTitle}>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {children}
    </Card>
  );
}
