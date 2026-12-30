import { Dropzone, MediaThumbnail, type DropzoneProps } from '@gokulravichandran-ux/claude-ds';
import { useEffect, useRef, useState } from 'react';
import { MAX_FILE_SIZE, MAX_MEDIA, MEDIA_TYPES } from '../../data/accounts';
import styles from './CreatePost.module.css';
import type { PostStore } from './usePost';

type Rejections = Parameters<NonNullable<DropzoneProps['onReject']>>[0];

function explain(rejections: Rejections) {
  const [first] = rejections;
  const name = rejections.length === 1 ? first!.file.name : `${rejections.length} files`;
  const reasons = new Set(rejections.map((rejection) => rejection.reason));
  if (reasons.size > 1) return `${name} can’t be added. Use up to 10 JPG, PNG or MP4 files under 100 MB.`;
  if (reasons.has('size')) return `${name} can’t be added. Use files up to 100 MB.`;
  if (reasons.has('count')) return `${name} can’t be added. A post can have up to 10 files.`;
  return `${name} can’t be added. Use JPG, PNG or MP4.`;
}

export function MediaPicker({ store }: { store: PostStore }) {
  const { media } = store.post;
  const [error, setError] = useState<string | null>(null);
  const [dragged, setDragged] = useState<number | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Adding, moving and removing re-draw the thumbnails, so keyboard focus is put back where the person was.
  const focusNext = useRef<number | null>(null);
  useEffect(() => {
    if (focusNext.current === null) return;
    const thumbnails = rootRef.current?.querySelectorAll<HTMLElement>('[data-slot=media-thumbnail]');
    const next = thumbnails?.[Math.min(focusNext.current, thumbnails.length - 1)];
    (next ?? rootRef.current?.querySelector('button'))?.focus();
    focusNext.current = null;
  }, [media]);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= media.length || from === to) return;
    focusNext.current = to;
    store.moveMedia(from, to);
  };
  const endDrag = () => {
    setDragged(null);
    setTarget(null);
  };

  return (
    <div ref={rootRef} className={styles.stack}>
      <p className={styles.label}>{`Media · ${media.length} of ${MAX_MEDIA}`}</p>
      {media.length > 0 ? (
        <ol className={styles.media} aria-label="Media">
          {media.map((item, index) => (
            <li
              key={item.id}
              className={styles.mediaItem}
              data-dragged={dragged === index || undefined}
              data-target={(target === index && dragged !== index) || undefined}
              draggable={media.length > 1}
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', item.name);
                setDragged(index);
              }}
              onDragOver={(event) => {
                if (dragged === null) return;
                event.preventDefault();
                setTarget(index);
              }}
              onDrop={(event) => {
                if (dragged === null) return;
                event.preventDefault();
                move(dragged, index);
                endDrag();
              }}
              onDragEnd={endDrag}
            >
              <MediaThumbnail
                type={item.type}
                src={item.src}
                name={item.name}
                label={`${item.type === 'video' ? 'Video' : 'Photo'} ${index + 1} of ${media.length}, ${item.name}${
                  media.length > 1 ? '. Press Alt and an arrow key to move it' : ''
                }`}
                duration={item.duration}
                progress={item.progress}
                isInvalid={item.isBroken}
                errorMessage={item.isBroken ? 'This file can’t be opened' : undefined}
                onRemove={() => {
                  focusNext.current = index;
                  setError(null);
                  store.removeMedia(item.id);
                }}
                onMove={(direction) => move(index, index + direction)}
              />
            </li>
          ))}
        </ol>
      ) : null}
      <Dropzone
        size={media.length > 0 ? 'sm' : 'md'}
        accept={MEDIA_TYPES}
        maxSize={MAX_FILE_SIZE}
        maxFiles={MAX_MEDIA}
        currentCount={media.length}
        isInvalid={error !== null}
        errorTitle={media.length > 0 ? error : undefined}
        errorMessage={error}
        onDrop={(files) => {
          setError(null);
          // The large drop area, and the button in it, make room for the thumbnails.
          if (media.length === 0) focusNext.current = 0;
          store.addFiles(files);
        }}
        onReject={(rejections) => setError(explain(rejections))}
      />
    </div>
  );
}
