import type { IconName, PostPlatform } from '@gokulravichandran-ux/claude-ds';

export interface Account {
  id: string;
  /** The network's name. */
  name: string;
  handle: string;
  logo: IconName;
  /** Longest caption. Missing until the network's checks are designed. */
  limit?: number;
  /** Set when Claude DS can preview this network. */
  preview?: PostPlatform;
  needsReconnect?: boolean;
}

/** Sample accounts and caption limits from Jira WAT-8. */
export const accounts: Account[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@acmeflow',
    logo: 'logo-instagram',
    limit: 2200,
    preview: 'instagram',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: 'Acme Flow · page',
    logo: 'logo-linkedin',
    limit: 3000,
    preview: 'linkedin',
  },
  { id: 'x', name: 'X', handle: '@acmeflow', logo: 'logo-x', limit: 280, preview: 'x' },
  { id: 'facebook', name: 'Facebook', handle: 'Acme Flow', logo: 'logo-facebook' },
  { id: 'threads', name: 'Threads', handle: '@acmeflow', logo: 'logo-threads' },
  { id: 'tiktok', name: 'TikTok', handle: '@acmeflow', logo: 'logo-tiktok', needsReconnect: true },
  { id: 'pinterest', name: 'Pinterest', handle: 'Acme Flow', logo: 'logo-pinterest' },
];

export const MAX_MEDIA = 10;
export const MAX_FILE_SIZE = 100 * 1024 * 1024;
export const MEDIA_TYPES = ['image/jpeg', 'image/png', 'video/mp4'];
