import {
  EmptyState,
  PictureIcon,
  PostPreview,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  type PostPlatform,
} from '@gokulravichandran-ux/claude-ds';
import { useState } from 'react';
import { SectionCard } from '../../layout/SectionCard';
import { charactersOver, selectedAccounts } from './checks';
import styles from './CreatePost.module.css';
import { formatDay, formatTime } from './schedule';
import type { Post } from './usePost';

/** The line under the account's name. It says when the post goes out, because this isn't an ad. */
function metaFor(platform: PostPlatform, { date, time }: Post) {
  const day = date ? formatDay(date) : 'Not scheduled yet';
  // X has one short line: “@acmeflow · 24 Dec”.
  if (platform === 'x') return date ? `@acmeflow · ${day.split(', ')[1]}` : '@acmeflow';
  if (platform === 'linkedin') return `1,204 followers · ${day} ·`;
  return date && time ? `${day} · ${formatTime(time)}` : day;
}

export function PreviewCard({ post }: { post: Post }) {
  const [tab, setTab] = useState<string | null>(null);
  const selected = selectedAccounts(post);
  const current = selected.find((account) => account.id === tab) ?? selected[0];
  const hasContent = post.caption.trim() !== '' || post.media.length > 0;

  const nothingYet = (
    <EmptyState
      icon={<PictureIcon />}
      title="Nothing to preview yet"
      description={
        current ? 'Start writing to see your post.' : 'Choose an account and start writing to see your post.'
      }
      headingLevel={4}
    />
  );

  return (
    <SectionCard title="Preview" description="Approximate. Networks may crop or cut text differently.">
      {current ? (
        <Tabs variant="secondary" selectedKey={current.id} onSelectionChange={setTab}>
          <TabList aria-label="Preview by network" className={styles.tabs}>
            {selected.map((account) => (
              <Tab key={account.id} id={account.id}>
                {charactersOver(account, post) > 0 ? `${account.name} · 1 issue` : account.name}
              </Tab>
            ))}
          </TabList>
          {selected.map((account) => (
            <TabPanel key={account.id} id={account.id}>
              {!account.preview ? (
                <EmptyState
                  icon={<PictureIcon />}
                  title={`The ${account.name} preview is coming`}
                  description={`You can still schedule this post for ${account.name}.`}
                  headingLevel={4}
                />
              ) : hasContent ? (
                <PostPreview
                  className={styles.preview}
                  platform={account.preview}
                  account={{ name: 'Acme Flow', handle: '@acmeflow', initials: 'AF' }}
                  caption={post.caption}
                  media={post.media.map(({ src }) => ({ src }))}
                  showMedia={post.media.length > 0}
                  meta={metaFor(account.preview, post)}
                  // The built-in message offers a version for X only, which this page doesn't have. Checks explains it.
                  limit={Infinity}
                />
              ) : (
                nothingYet
              )}
            </TabPanel>
          ))}
        </Tabs>
      ) : (
        nothingYet
      )}
    </SectionCard>
  );
}
