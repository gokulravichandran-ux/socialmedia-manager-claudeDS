import type { MediaItem } from './usePost';

/** Reads what the previews and checks need: a photo's shape or a video's length. */
export function readMedia(type: MediaItem['type'], src: string): Promise<Partial<MediaItem>> {
  return new Promise((resolve) => {
    if (type === 'image') {
      const image = new Image();
      image.onload = () => resolve({ ratio: image.naturalWidth / image.naturalHeight });
      image.onerror = () => resolve({ isBroken: true, progress: undefined });
      image.src = src;
      return;
    }
    // A browser without the right codec can't open every MP4, so a video that fails is not called broken.
    const video = document.createElement('video');
    const finish = (details: Partial<MediaItem>) => {
      URL.revokeObjectURL(src);
      resolve(details);
    };
    video.preload = 'metadata';
    video.onloadedmetadata = () =>
      finish(Number.isFinite(video.duration) ? { duration: video.duration } : {});
    video.onerror = () => finish({});
    video.src = src;
  });
}
