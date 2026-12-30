import {
  AtIcon,
  Button,
  Chip,
  FaceSmileIcon,
  HashtagIcon,
  IconButton,
  SparklesIcon,
  Textarea,
} from '@gokulravichandran-ux/claude-ds';
import { useRef } from 'react';
import { notBuiltYet } from '../../layout/notBuiltYet';
import { SectionCard } from '../../layout/SectionCard';
import { charactersOver, selectedAccounts } from './checks';
import styles from './CreatePost.module.css';
import { MediaPicker } from './MediaPicker';
import type { PostStore } from './usePost';

export function ContentCard({ store, wasAttempted }: { store: PostStore; wasAttempted: boolean }) {
  const captionRef = useRef<HTMLTextAreaElement>(null);
  const { post } = store;
  const over = selectedAccounts(post).filter((account) => charactersOver(account, post) > 0);

  const insert = (character: string) => {
    const field = captionRef.current!;
    const { selectionStart: start, selectionEnd: end } = field;
    store.update({ caption: post.caption.slice(0, start) + character + post.caption.slice(end) });
    // After the new caption is shown, so the cursor lands behind the character.
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(start + 1, start + 1);
    });
  };

  return (
    <SectionCard title="Content" description="Write once, then check how it looks on each network.">
      <div className={styles.stack}>
        <Textarea
          ref={captionRef}
          aria-label="Caption"
          aria-describedby="caption-count"
          placeholder="What do you want to share?"
          className={styles.caption}
          value={post.caption}
          isInvalid={wasAttempted && over.length > 0}
          onChange={(event) => store.update({ caption: event.target.value })}
        />
        <div className={styles.toolbar}>
          <IconButton
            aria-label="Add emoji"
            variant="ghost"
            size="sm"
            icon={<FaceSmileIcon />}
            onClick={() => notBuiltYet('The emoji picker')}
          />
          <IconButton
            aria-label="Add hashtag"
            variant="ghost"
            size="sm"
            icon={<HashtagIcon />}
            onClick={() => insert('#')}
          />
          <IconButton
            aria-label="Add mention"
            variant="ghost"
            size="sm"
            icon={<AtIcon />}
            onClick={() => insert('@')}
          />
          <Button
            variant="tertiary"
            size="sm"
            iconStart={<SparklesIcon />}
            onClick={() => notBuiltYet('Write with AI')}
          >
            Write with AI
          </Button>
          <div id="caption-count" className={styles.count}>
            <span>
              {post.caption.length.toLocaleString('en-US')}{' '}
              {post.caption.length === 1 ? 'character' : 'characters'}
            </span>
            {over.map((account) => (
              <Chip key={account.id} color="danger" variant="soft" size="sm">
                {`${account.name}: ${charactersOver(account, post)} over`}
              </Chip>
            ))}
          </div>
        </div>
        <MediaPicker store={store} />
      </div>
    </SectionCard>
  );
}
