import { Avatar, Checkbox, Chip } from '@gokulravichandran-ux/claude-ds';
import { accounts } from '../../data/accounts';
import { SectionCard } from '../../layout/SectionCard';
import styles from './CreatePost.module.css';
import type { PostStore } from './usePost';

export function AccountPicker({ store }: { store: PostStore }) {
  const { accountIds } = store.post;
  const toggle = (id: string) =>
    store.update({
      accountIds: accountIds.includes(id) ? accountIds.filter((other) => other !== id) : [...accountIds, id],
    });

  return (
    <SectionCard
      title="Post to"
      description={`${accountIds.length} of ${accounts.length} accounts selected. Each one gets its own preview and checks.`}
    >
      <ul className={styles.accounts} aria-label="Accounts">
        {accounts.map((account) => (
          <li key={account.id} className={styles.account}>
            <Checkbox
              checked={accountIds.includes(account.id)}
              isDisabled={account.needsReconnect}
              aria-describedby={account.needsReconnect ? `${account.id}-reconnect` : undefined}
              onChange={() => toggle(account.id)}
            >
              <span className={styles.accountLabel}>
                <Avatar
                  name="Acme Flow"
                  initials="AF"
                  variant="soft"
                  color="accent"
                  size="sm"
                  badge={account.logo}
                  aria-hidden="true"
                />
                <span className={styles.accountText}>
                  <span className={styles.accountName}>{account.name} </span>
                  <span className={styles.accountHandle}>{account.handle}</span>
                </span>
              </span>
            </Checkbox>
            {account.needsReconnect ? (
              <Chip id={`${account.id}-reconnect`} color="warning" variant="soft" size="sm">
                Reconnect
              </Chip>
            ) : null}
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
