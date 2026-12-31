import { Button, Chip, toast } from '@gokulravichandran-ux/claude-ds';
import { useEffect, useState } from 'react';
import { notBuiltYet } from '../../layout/notBuiltYet';
import { PageHeader } from '../../layout/PageHeader';
import { goTo } from '../../routes';
import { AccountPicker } from './AccountPicker';
import { getChecks } from './checks';
import { ChecksCard, focusCheck } from './ChecksCard';
import { ContentCard } from './ContentCard';
import styles from './CreatePost.module.css';
import { PreviewCard } from './PreviewCard';
import { formatWhen, timeAgo } from './schedule';
import { ScheduleCard } from './ScheduleCard';
import type { PostStore } from './usePost';

/** The current time, refreshed so that suggested times and past-time checks stay right on an open page. */
function useNow() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10_000);
    return () => clearInterval(timer);
  }, []);
  return [now, setNow] as const;
}

/** Jira WAT-8. Figma: "Create post flow" section (33:3963). */
export function CreatePost({ store }: { store: PostStore }) {
  const [now, setNow] = useNow();
  const [wasAttempted, setAttempted] = useState(false);
  const { post, draft } = store;
  const checks = getChecks(post, now);

  // Once everything is solved, a later problem starts fresh.
  if (wasAttempted && !checks.some((check) => check.isBlocking)) setAttempted(false);

  const schedule = () => {
    const pressedAt = Date.now();
    setNow(pressedAt);
    const problem = getChecks(post, pressedAt).find((check) => check.isBlocking);
    if (problem) {
      setAttempted(true);
      // After the check is on the page: the time may have passed just now.
      requestAnimationFrame(() => focusCheck(problem));
      return;
    }
    const undo = store.clear();
    toast({
      status: 'success',
      title: 'Post scheduled',
      description: formatWhen(post.date!, post.time!),
      timeout: 10_000,
      action: {
        label: 'Undo',
        onAction: () => {
          undo();
          goTo({ page: 'create-post' });
        },
      },
    });
  };

  const saveDraft = () => {
    if (store.isEmpty) {
      toast({ title: 'Nothing to save yet', description: 'Choose an account or start writing first.' });
      return;
    }
    store.saveDraft();
    setNow(Date.now());
    toast({ status: 'success', title: 'Draft saved' });
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Create post"
        stackActions
        status={
          draft ? (
            <Chip variant="soft">
              {store.hasUnsavedChanges
                ? 'Draft · unsaved changes'
                : `Draft · saved ${timeAgo(draft.savedAt, now)}`}
            </Chip>
          ) : null
        }
        actions={
          <>
            <Button variant="tertiary" onClick={saveDraft}>
              Save draft
            </Button>
            <Button variant="secondary" onClick={() => notBuiltYet('Request approval')}>
              Request approval
            </Button>
            <Button onClick={schedule}>Schedule post</Button>
          </>
        }
      />
      <div className={styles.columns}>
        <div className={styles.left}>
          <AccountPicker store={store} />
          <ContentCard store={store} wasAttempted={wasAttempted} />
          <ScheduleCard store={store} now={now} />
        </div>
        <div className={styles.right}>
          <PreviewCard post={post} />
          <ChecksCard checks={checks} wasAttempted={wasAttempted} />
        </div>
      </div>
    </div>
  );
}
