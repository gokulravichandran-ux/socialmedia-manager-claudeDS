import { useEffect, useState } from 'react';
import { readMedia } from './readMedia';

export interface MediaItem {
  id: string;
  name: string;
  type: 'image' | 'video';
  src?: string;
  /** Width divided by height, once the photo is read. */
  ratio?: number;
  /** Seconds, once the video is read. */
  duration?: number;
  /** 0 to 100 while uploading. */
  progress?: number;
  /** The file has an accepted type but can't be opened. */
  isBroken?: boolean;
}

export interface Post {
  accountIds: string[];
  caption: string;
  media: MediaItem[];
  date: string | null;
  time: string | null;
}

interface State {
  post: Post;
  draft: { post: Post; savedAt: number } | null;
}

const emptyPost: Post = { accountIds: [], caption: '', media: [], date: null, time: null };
const empty: State = { post: emptyPost, draft: null };

const contentOf = ({ media, ...rest }: Post) => JSON.stringify({ ...rest, media: media.map((m) => m.id) });
const isSame = (a: Post, b: Post) => contentOf(a) === contentOf(b);

let nextId = 0;

/** The post being written, its saved draft and its uploads. In memory only: there is no backend yet. */
export function usePost() {
  const [state, setState] = useState(empty);
  const { post, draft } = state;

  const update = (change: Partial<Post>) =>
    setState((current) => ({ ...current, post: { ...current.post, ...change } }));

  const updateMedia = (change: (media: MediaItem[]) => MediaItem[]) =>
    setState((current) => ({ ...current, post: { ...current.post, media: change(current.post.media) } }));

  // Sample upload: about a second for each batch.
  const isUploading = post.media.some((item) => item.progress !== undefined);
  useEffect(() => {
    if (!isUploading) return;
    const timer = setInterval(
      () =>
        updateMedia((media) =>
          media.map((item) => {
            if (item.progress === undefined) return item;
            return { ...item, progress: item.progress >= 90 ? undefined : item.progress + 10 };
          }),
        ),
      120,
    );
    return () => clearInterval(timer);
  }, [isUploading]);

  const addFiles = (files: File[]) => {
    const added = files.map((file): MediaItem => {
      const type = file.type.startsWith('video/') ? 'video' : 'image';
      const id = `media-${++nextId}`;
      const src = URL.createObjectURL(file);
      void readMedia(type, src).then((details) =>
        updateMedia((media) => media.map((item) => (item.id === id ? { ...item, ...details } : item))),
      );
      return { id, name: file.name, type, src: type === 'image' ? src : undefined, progress: 0 };
    });
    updateMedia((media) => [...media, ...added]);
  };

  const removeMedia = (id: string) => updateMedia((media) => media.filter((item) => item.id !== id));

  const moveMedia = (from: number, to: number) =>
    updateMedia((media) => {
      const next = [...media];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });

  return {
    post,
    draft,
    isEmpty: isSame(post, emptyPost),
    hasUnsavedChanges: draft !== null && !isSame(post, draft.post),
    update,
    addFiles,
    removeMedia,
    moveMedia,
    saveDraft: () =>
      setState((current) => ({ ...current, draft: { post: current.post, savedAt: Date.now() } })),
    /** Empties the page and returns a function that brings everything back. */
    clear: () => {
      setState(empty);
      return () => setState(state);
    },
  };
}

export type PostStore = ReturnType<typeof usePost>;
