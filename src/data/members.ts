/*
 * Sample data. The seven people on the first page, the totals (18 active, 4 invited, 2 suspended) and
 * Wade Warren's profile are what the Figma screens show. The other names sort after them, so the
 * alphabetical list starts exactly as designed.
 */

export type Role = 'Owner' | 'Admin' | 'Editor' | 'Viewer';
export type Status = 'Active' | 'Invited' | 'Suspended';
export type PermissionId = 'publish' | 'connectors' | 'invite' | 'billing';
export type ActivityIcon = 'arrow-up-from-line' | 'pencil' | 'envelope' | 'lock' | 'person';

export interface Activity {
  icon: ActivityIcon;
  text: string;
  when: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: Status;
  /** "3 days ago", or "Sent 2 days ago" for an invitation. */
  lastActive: string;
  jobTitle: string;
  team: string;
  location: string;
  joined: string;
  joinedThisMonth: boolean;
  hasTwoStep: boolean;
  permissions: PermissionId[];
  activity: Activity[];
}

export const SEATS = 30;
export const roles: Role[] = ['Owner', 'Admin', 'Editor', 'Viewer'];
/** Ownership is transferred, not given by invitation. */
export const invitableRoles: Role[] = ['Admin', 'Editor', 'Viewer'];
export const teams = ['Product design', 'Marketing', 'Content', 'Social', 'Customer success'];

export const roleSummary: Record<Role, string> = {
  Owner: 'Owners can do everything, including billing.',
  Admin: 'Admins can manage members, connectors and posts.',
  Editor: 'Editors can create, schedule and publish posts.',
  Viewer: 'Viewers can see posts and analytics.',
};

export const permissions: { id: PermissionId; label: string; description: string }[] = [
  { id: 'publish', label: 'Publish posts', description: 'Schedule and publish to connected accounts' },
  { id: 'connectors', label: 'Manage connectors', description: 'Connect and remove social accounts' },
  { id: 'invite', label: 'Invite members', description: 'Send invites and change roles' },
  { id: 'billing', label: 'Manage billing', description: 'Change plan, seats and invoices' },
];

const rolePermissions: Record<Role, PermissionId[]> = {
  Owner: ['publish', 'connectors', 'invite', 'billing'],
  Admin: ['publish', 'connectors', 'invite'],
  Editor: ['publish'],
  Viewer: [],
};

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

type Row = [name: string, role: Role, status: Status, lastActive: string, team: string, joined: string];

const rows: Row[] = [
  ['Brooklyn Simmons', 'Viewer', 'Active', '3 days ago', 'Marketing', '4 Feb 2026'],
  ['Cameron Williamson', 'Editor', 'Invited', 'Sent 2 days ago', 'Social', ''],
  ['Esther Howard', 'Editor', 'Active', 'Yesterday', 'Content', '18 Nov 2025'],
  ['Guy Hawkins', 'Viewer', 'Active', '5 days ago', 'Customer success', '9 Jun 2026'],
  ['Jane Cooper', 'Owner', 'Active', 'Just now', 'Marketing', '10 Jan 2025'],
  ['Leslie Alexander', 'Editor', 'Suspended', '2 weeks ago', 'Social', '22 Aug 2025'],
  ['Wade Warren', 'Admin', 'Active', '2 hours ago', 'Product design', '12 Mar 2025'],
  ['Wanda Hill', 'Editor', 'Active', '1 hour ago', 'Content', '2 May 2025'],
  ['Warren Chen', 'Viewer', 'Active', '4 days ago', 'Marketing', '14 Jul 2025'],
  ['Wendy Park', 'Editor', 'Active', 'Yesterday', 'Social', '6 Oct 2026'],
  ['Wes Turner', 'Viewer', 'Invited', 'Sent 6 days ago', 'Customer success', ''],
  ['Whitney Cole', 'Admin', 'Active', '3 hours ago', 'Marketing', '3 Mar 2025'],
  ['Will Grant', 'Editor', 'Active', '2 days ago', 'Content', '27 Sep 2025'],
  ['Willa Stone', 'Viewer', 'Active', '6 days ago', 'Customer success', '12 Oct 2026'],
  ['William Reed', 'Editor', 'Active', '5 hours ago', 'Social', '19 Dec 2025'],
  ['Winnie Shaw', 'Editor', 'Invited', 'Sent 4 days ago', 'Content', ''],
  ['Wyatt Brooks', 'Viewer', 'Active', '1 week ago', 'Marketing', '8 Apr 2026'],
  ['Xander Cruz', 'Editor', 'Active', 'Yesterday', 'Social', '30 Jan 2026'],
  ['Xenia Novak', 'Viewer', 'Active', '3 days ago', 'Product design', '16 Feb 2026'],
  ['Yara Haddad', 'Editor', 'Suspended', '1 month ago', 'Content', '5 Aug 2025'],
  ['Yusuf Khan', 'Editor', 'Active', '4 hours ago', 'Social', '21 Oct 2026'],
  ['Yvonne Martin', 'Viewer', 'Invited', 'Sent 3 days ago', 'Marketing', ''],
  ['Zane Ellis', 'Viewer', 'Active', '2 days ago', 'Customer success', '11 May 2026'],
  ['Zoe Carter', 'Editor', 'Active', 'Yesterday', 'Content', '1 Jul 2026'],
];

const jobTitles: Record<string, string> = {
  'Product design': 'Product designer',
  Marketing: 'Marketing manager',
  Content: 'Content writer',
  Social: 'Social media manager',
  'Customer success': 'Customer success manager',
};

export const initialMembers: Member[] = rows.map(([name, role, status, lastActive, team, joined]) => ({
  id: slug(name),
  name,
  email: `${name.split(' ')[0]!.toLowerCase()}@acme.com`,
  role,
  status,
  lastActive,
  jobTitle: name === 'Wade Warren' ? 'Senior product designer' : jobTitles[team]!,
  team,
  location: 'London',
  joined,
  joinedThisMonth: joined.endsWith('Oct 2026'),
  hasTwoStep: status === 'Active',
  permissions: rolePermissions[role],
  activity:
    name === 'Wade Warren'
      ? [
          {
            icon: 'arrow-up-from-line',
            text: 'Published “Spring launch teaser” to Instagram and Threads',
            when: '2 hours ago',
          },
          { icon: 'pencil', text: 'Edited the post “Q4 roadmap recap”', when: 'Yesterday' },
          { icon: 'envelope', text: 'Invited cameron@acme.com as Editor', when: '2 days ago' },
          { icon: 'lock', text: 'Turned on two-step sign-in', when: '12 Mar 2025' },
        ]
      : status === 'Active'
        ? [{ icon: 'person', text: 'Signed in to Acme Flow', when: lastActive }]
        : [],
}));

/** Full names for the three people invited in the Figma flow. Anyone else is named after their address. */
const directory: Record<string, string> = {
  'maria@acme.com': 'Maria Lopez',
  'devon@acme.com': 'Devon Lane',
  'kristin@acme.com': 'Kristin Watson',
};

const nameFrom = (email: string) =>
  directory[email] ??
  email
    .split('@')[0]!
    .split(/[._+-]+/)
    .filter(Boolean)
    .map((part) => part[0]!.toUpperCase() + part.slice(1))
    .join(' ');

export const createInvite = (email: string, role: Role): Member => ({
  id: slug(email),
  name: nameFrom(email),
  email,
  role,
  status: 'Invited',
  lastActive: 'Sent just now',
  jobTitle: '',
  team: '',
  location: '',
  joined: '',
  joinedThisMonth: false,
  hasTwoStep: false,
  permissions: rolePermissions[role],
  activity: [],
});

export const isEmail = (text: string) => /^[^\s@,]+@[^\s@,]+\.[^\s@,.]+$/.test(text);

export const firstName = (member: Member) => member.name.split(' ')[0]!;

/** "Oldest sent 6 days ago", or "3 sent just now" straight after inviting. */
export function pendingSummary(members: Member[]) {
  const sent = members.filter((m) => m.status === 'Invited').map((m) => m.lastActive);
  const justNow = sent.filter((s) => s === 'Sent just now').length;
  if (justNow) return `${justNow} sent just now`;
  if (!sent.length) return 'No invites waiting';
  const oldest = Math.max(...sent.map((s) => Number(s.match(/\d+/)?.[0] ?? 0)));
  return `Oldest sent ${oldest} days ago`;
}
