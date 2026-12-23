import type { ChartColor, IconName } from '@gokulravichandran-ux/claude-ds';

/*
 * Sample data. "All platforms, last 30 days" is exactly what the Figma screen shows; the other
 * platforms and periods are scaled from it so the filters have something to show.
 */

export type PlatformId =
  | 'all'
  | 'bluesky'
  | 'facebook'
  | 'google'
  | 'instagram'
  | 'linkedin'
  | 'pinterest'
  | 'threads'
  | 'tiktok'
  | 'x';
export type PeriodId = '7d' | '30d' | '90d';
export type RangeId = '3m' | '6m' | '12m';

/** Each platform's part of the total. */
interface Share {
  followers: number;
  impressions: number;
  engagements: number;
  posts: number;
}

export interface Platform {
  id: PlatformId;
  label: string;
  icon?: IconName;
  /** Missing when no account is connected (7 of the 9 networks are, as on the Create post design). */
  share?: Share;
}

export const platforms: Platform[] = [
  { id: 'all', label: 'All platforms', share: { followers: 1, impressions: 1, engagements: 1, posts: 1 } },
  { id: 'bluesky', label: 'Bluesky', icon: 'logo-bluesky' },
  {
    id: 'facebook',
    label: 'Facebook',
    icon: 'logo-facebook',
    share: { followers: 0.14, impressions: 0.1, engagements: 0.08, posts: 0.16 },
  },
  { id: 'google', label: 'Google Business Profile', icon: 'logo-google' },
  {
    id: 'instagram',
    label: 'Instagram',
    icon: 'logo-instagram',
    share: { followers: 0.34, impressions: 0.36, engagements: 0.44, posts: 0.24 },
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    icon: 'logo-linkedin',
    share: { followers: 0.16, impressions: 0.12, engagements: 0.1, posts: 0.18 },
  },
  {
    id: 'pinterest',
    label: 'Pinterest',
    icon: 'logo-pinterest',
    share: { followers: 0.05, impressions: 0.05, engagements: 0.04, posts: 0.06 },
  },
  {
    id: 'threads',
    label: 'Threads',
    icon: 'logo-threads',
    share: { followers: 0.05, impressions: 0.05, engagements: 0.05, posts: 0.1 },
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    icon: 'logo-tiktok',
    share: { followers: 0.18, impressions: 0.24, engagements: 0.22, posts: 0.12 },
  },
  {
    id: 'x',
    label: 'X',
    icon: 'logo-x',
    share: { followers: 0.08, impressions: 0.08, engagements: 0.07, posts: 0.14 },
  },
];

export const periods: { id: PeriodId; label: string; days: number }[] = [
  { id: '7d', label: 'Last 7 days', days: 7 },
  { id: '30d', label: 'Last 30 days', days: 30 },
  { id: '90d', label: 'Last 90 days', days: 90 },
];

export const ranges: { id: RangeId; label: string; months: number; average: number }[] = [
  { id: '3m', label: 'Last 3 months', months: 3, average: 576_000 },
  { id: '6m', label: 'Last 6 months', months: 6, average: 497_000 },
  { id: '12m', label: 'Last 12 months', months: 12, average: 477_000 },
];

const totals: Record<
  PeriodId,
  {
    gained: number;
    impressions: number;
    previousImpressions: number;
    engagements: number;
    rateChange: number;
    posts: number;
    postsChange: number;
  }
> = {
  '7d': {
    gained: 388,
    impressions: 181_000,
    previousImpressions: 170_000,
    engagements: 9_412,
    rateChange: 0.2,
    posts: 19,
    postsChange: 3,
  },
  '30d': {
    gained: 1_712,
    impressions: 734_000,
    previousImpressions: 628_000,
    engagements: 36_510,
    rateChange: 0.4,
    posts: 82,
    postsChange: 12,
  },
  '90d': {
    gained: 3_812,
    impressions: 1_728_000,
    previousImpressions: 1_254_000,
    engagements: 82_944,
    rateChange: 0.3,
    posts: 231,
    postsChange: 28,
  },
};

const FOLLOWERS = 43_520;
const SCHEDULED = 14;
/** The last day in the sample data. */
const LATEST = Date.UTC(2026, 9, 31);
const DAY = 86_400_000;
const MONTH_NAMES = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

export const MAX_PERIODS_BACK = 11;

const months: { label: string; year: number; value: number }[] = [
  { label: 'Nov', year: 2025, value: 280_000 },
  { label: 'Dec', year: 2025, value: 264_000 },
  { label: 'Jan', year: 2026, value: 300_000 },
  { label: 'Feb', year: 2026, value: 330_000 },
  { label: 'Mar', year: 2026, value: 317_000 },
  { label: 'Apr', year: 2026, value: 390_000 },
  { label: 'May', year: 2026, value: 377_000 },
  { label: 'Jun', year: 2026, value: 450_000 },
  { label: 'Jul', year: 2026, value: 427_000 },
  { label: 'Aug', year: 2026, value: 484_000 },
  { label: 'Sep', year: 2026, value: 510_000 },
  { label: 'Oct', year: 2026, value: 734_000 },
];

export const formatCount = (n: number) => Math.round(n).toLocaleString('en-US');

export const formatShort = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 10_000) return `${Math.round(n / 1000)}K`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return formatCount(n);
};

const growth = (now: number, before: number) => `+${((now / before - 1) * 100).toFixed(1)}%`;

const formatDay = (time: number) => {
  const day = new Date(time);
  return `${day.getUTCDate()} ${MONTH_NAMES[day.getUTCMonth()]}`;
};

/** "2 Sep – 1 Oct 2026" for the period `back` steps before the latest one. */
export function periodDates(period: PeriodId, back: number) {
  const { days } = periods.find((p) => p.id === period)!;
  const end = LATEST - back * days * DAY;
  return `${formatDay(end - (days - 1) * DAY)} – ${formatDay(end)} ${new Date(end).getUTCFullYear()}`;
}

export function getOverview(period: PeriodId, back: number, share: Share) {
  const { days } = periods.find((p) => p.id === period)!;
  const total = totals[period];
  // Going back in time, each period is smaller by the same ratio as the latest one grew.
  const trend = (total.previousImpressions / total.impressions) ** back;
  const gained = total.gained * trend * share.followers;
  let followers = FOLLOWERS * share.followers;
  for (let step = 0; step < back; step++) {
    followers -= total.gained * (total.previousImpressions / total.impressions) ** step * share.followers;
  }
  const impressions = total.impressions * trend * share.impressions;
  const previous = total.previousImpressions * trend * share.impressions;
  const engagements = Math.round(total.engagements * trend * share.engagements);
  const posts = Math.max(1, Math.round(total.posts * trend * share.posts));
  const postsChange = Math.max(1, Math.round(total.postsChange * trend * share.posts));

  const comments = Math.round((engagements * 4_380) / 36_510);
  const saves = Math.round((engagements * 3_660) / 36_510);
  const shares = Math.round((engagements * 3_650) / 36_510);
  const breakdown: { label: string; value: number; color: ChartColor }[] = [
    { label: 'Likes', value: engagements - comments - saves - shares, color: 1 },
    { label: 'Comments', value: comments, color: 3 },
    { label: 'Saves', value: saves, color: 2 },
    { label: 'Shares', value: shares, color: 5 },
  ];

  return {
    stats: {
      followers: {
        value: formatCount(followers),
        delta: growth(followers, followers - gained),
        caption: `+${formatCount(gained)} in ${days} days`,
      },
      impressions: {
        value: formatShort(impressions),
        delta: growth(impressions, previous),
        caption: `vs ${formatShort(previous)} last period`,
      },
      engagement: {
        value: `${((engagements / impressions) * 100).toFixed(1)}%`,
        delta: `+${total.rateChange} pts`,
        caption: `${formatCount(engagements)} engagements`,
      },
      posts: {
        value: formatCount(posts),
        delta: `+${postsChange}`,
        caption:
          back === 0
            ? `${Math.max(1, Math.round(SCHEDULED * share.posts))} scheduled next 7 days`
            : `vs ${Math.max(0, posts - postsChange)} last period`,
      },
    },
    engagements,
    breakdown,
  };
}

export function getImpressions(range: RangeId, share: Share) {
  const { months: count, average } = ranges.find((r) => r.id === range)!;
  const scaled = months.map((m) => ({ ...m, value: m.value * share.impressions }));
  const { impressions, previousImpressions } = totals['30d'];
  return {
    bars: scaled.slice(-count),
    average: formatShort(average * share.impressions),
    current: formatShort(impressions * share.impressions),
    delta: growth(impressions, previousImpressions),
  };
}

/** The numbers on screen as CSV, for the export button. */
export function toCsv(
  platform: Platform,
  dates: string,
  overview: ReturnType<typeof getOverview>,
  impressions: ReturnType<typeof getImpressions>,
) {
  const { stats, breakdown } = overview;
  const rows: (string | number)[][] = [
    ['Platform', platform.label],
    ['Period', dates],
    [],
    ['Metric', 'Value', 'Change'],
    ['Followers', stats.followers.value, stats.followers.delta],
    ['Impressions', stats.impressions.value, stats.impressions.delta],
    ['Engagement rate', stats.engagement.value, stats.engagement.delta],
    ['Posts published', stats.posts.value, stats.posts.delta],
    [],
    ['Engagement', 'Count'],
    ...breakdown.map((b) => [b.label, b.value]),
    [],
    ['Month', 'Impressions'],
    ...impressions.bars.map((b) => [`${b.label} ${b.year}`, Math.round(b.value)]),
  ];
  return rows.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
}
