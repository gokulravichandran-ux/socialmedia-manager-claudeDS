import type { AlertStatus } from '@gokulravichandran-ux/claude-ds';
import { accounts, type Account } from '../../data/accounts';
import { hasPassed } from './schedule';
import type { Post } from './usePost';

export interface Check {
  id: string;
  status: AlertStatus;
  title: string;
  description?: string;
  /** The post can't be scheduled until this is solved. */
  isBlocking?: boolean;
}

/** LinkedIn shows images at 1.91:1. A difference under 2% isn't visible. */
const LINKEDIN_RATIO = 1.91;
const isCropped = (ratio: number) => Math.abs(ratio / LINKEDIN_RATIO - 1) > 0.02;

export const selectedAccounts = (post: Post) => accounts.filter((a) => post.accountIds.includes(a.id));

/** Characters over the account's limit, or 0. */
export const charactersOver = (account: Account, post: Post) =>
  account.limit === undefined ? 0 : Math.max(0, post.caption.length - account.limit);

const plural = (count: number, one: string, many: string) => (count === 1 ? one : `${count} ${many}`);

function checkAccount(account: Account, post: Post): Check {
  const { id, name } = account;
  const over = charactersOver(account, post);
  if (over > 0) {
    return {
      id,
      status: 'danger',
      title: `${name}: ${over} ${over === 1 ? 'character' : 'characters'} over the limit`,
      description: `Shorten the caption or deselect ${name}.`,
      isBlocking: true,
    };
  }
  const cropped = post.media.filter((item) => item.ratio !== undefined && isCropped(item.ratio)).length;
  if (account.preview === 'linkedin' && cropped > 0) {
    return {
      id,
      status: 'warning',
      title: `LinkedIn will crop ${cropped === 1 ? 'an image' : 'your images'}`,
      description: `${cropped === 1 ? 'It shows' : 'They show'} at 1.91:1. Check the LinkedIn preview.`,
    };
  }
  if (account.limit === undefined) {
    return {
      id,
      status: 'default',
      title: `${name} isn’t checked yet`,
      description: 'You can still schedule this post.',
    };
  }
  return { id, status: 'success', title: `${name} is ready` };
}

const order: AlertStatus[] = ['danger', 'accent', 'warning', 'success', 'default'];

/** Everything the Checks card lists: what blocks scheduling first, then one line for each account. */
export function getChecks(post: Post, now: number): Check[] {
  const needs: Check[] = [];
  const need = (id: string, title: string) => needs.push({ id, status: 'default', title, isBlocking: true });

  const hasContent = post.caption.trim() !== '' || post.media.length > 0;
  if (post.accountIds.length === 0) need('accounts', 'Choose at least one account');
  if (!hasContent) need('content', 'Write a caption or add a photo');
  if (!post.date && !post.time) need('when', 'Pick a date and time');
  else if (!post.date) need('when', 'Pick a date');
  else if (!post.time) need('when', 'Pick a time');

  const found: Check[] = [];
  if (post.date && post.time && hasPassed(post.date, post.time, now)) {
    found.push({
      id: 'when',
      status: 'danger',
      title: 'This time has passed',
      description: 'Pick a later date or time.',
      isBlocking: true,
    });
  }
  const broken = post.media.filter((item) => item.isBroken);
  if (broken.length > 0) {
    found.push({
      id: 'broken',
      status: 'danger',
      title: `${plural(broken.length, broken[0]!.name, 'files')} can’t be opened`,
      description: `Remove ${broken.length === 1 ? 'it' : 'them'} and try another file.`,
      isBlocking: true,
    });
  }
  const uploading = post.media.filter((item) => item.progress !== undefined);
  if (uploading.length > 0) {
    const kind = uploading.every((item) => item.type === 'image')
      ? ['photo', 'photos']
      : uploading.every((item) => item.type === 'video')
        ? ['video', 'videos']
        : ['file', 'files'];
    found.push({
      id: 'uploading',
      status: 'accent',
      title:
        uploading.length === 1 ? `1 ${kind[0]} is uploading` : `${uploading.length} ${kind[1]} are uploading`,
      description: 'Keep this page open until it finishes.',
      isBlocking: true,
    });
  }
  if (hasContent) found.push(...selectedAccounts(post).map((account) => checkAccount(account, post)));

  return [...needs, ...found.sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status))];
}

/** The line under the Checks title. */
export function summarize(checks: Check[], wasAttempted: boolean) {
  const blocking = checks.filter((check) => check.isBlocking);
  if (blocking.length === 0) return 'Everything is ready to schedule.';
  if (blocking.every((check) => check.status === 'accent'))
    return 'You can schedule when the upload finishes.';
  if (wasAttempted) {
    return `Fix ${blocking.length} ${blocking.length === 1 ? 'problem' : 'problems'}, then schedule again.`;
  }
  if (blocking.some((check) => check.status === 'danger')) return 'Fix these before scheduling.';
  return 'What this post still needs.';
}
