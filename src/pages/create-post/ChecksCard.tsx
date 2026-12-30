import { Alert } from '@gokulravichandran-ux/claude-ds';
import { SectionCard } from '../../layout/SectionCard';
import { summarize, type Check } from './checks';
import styles from './CreatePost.module.css';

const elementId = (check: Check) => `check-${check.id}`;

export const focusCheck = (check: Check) => document.getElementById(elementId(check))?.focus();

export function ChecksCard({ checks, wasAttempted }: { checks: Check[]; wasAttempted: boolean }) {
  return (
    <SectionCard
      title="Checks"
      description={<span aria-live="polite">{summarize(checks, wasAttempted)}</span>}
    >
      <ul className={styles.checks} aria-label="Checks">
        {checks.map((check) => (
          <li key={check.id}>
            <Alert
              id={elementId(check)}
              className={styles.check}
              status={check.status}
              title={check.title}
              description={check.description}
              // Checks change on every key press. Only the line above is announced, not each of them.
              role="group"
              aria-label={[check.title, check.description].filter(Boolean).join('. ')}
              tabIndex={-1}
            />
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
