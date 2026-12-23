import {
  ArrowDownToLineIcon,
  Avatar,
  BriefcaseIcon,
  Button,
  Card,
  ChevronLeftIcon,
  ChevronRightIcon,
  Dropdown,
  EllipsisVerticalIcon,
  EmptyState,
  EnvelopeIcon,
  IconButton,
  Link,
  ListBoxItem,
  MenuItem,
  MenuSeparator,
  PersonIcon,
  PersonsIcon,
  PlusIcon,
  SearchField,
  SearchIcon,
  Select,
  StatCard,
  Tab,
  TabList,
  TabPanel,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tabs,
  Tag,
  TagGroup,
  TrashBinIcon,
  type SortDescriptor,
} from '@gokulravichandran-ux/claude-ds';
import { useState } from 'react';
import { SEATS, pendingSummary, roles, type Member, type Status } from '../../data/members';
import { exportCsv } from '../../exportCsv';
import { PageHeader } from '../../layout/PageHeader';
import { goTo, hrefTo } from '../../routes';
import { InviteDialog } from './InviteDialog';
import { MemberStatus } from './MemberStatus';
import styles from './Members.module.css';
import { RemoveMemberDialog } from './RemoveMemberDialog';
import type { MembersStore } from './useMembers';

const PAGE_SIZE = 7;
const statuses: Status[] = ['Active', 'Invited', 'Suspended'];
type SortKey = 'name' | 'email' | 'role' | 'status';

/** Figma: "Members / 1 · List" (5:3624) and "Members / 3 · Invites sent" (5:3841). */
export function Members({ store }: { store: MembersStore }) {
  const { members } = store;
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState<SortDescriptor>({ column: 'name', direction: 'ascending' });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [isInviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState<Member | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const count = (s: Status) => members.filter((m) => m.status === s).length;
  const joined = members.filter((m) => m.joinedThisMonth).length;

  const needle = query.trim().toLowerCase();
  const direction = sort.direction === 'ascending' ? 1 : -1;
  const matches = members
    .filter(
      (m) =>
        (role === 'all' || m.role === role) &&
        (status === 'all' || m.status === status) &&
        (!needle || m.name.toLowerCase().includes(needle) || m.email.includes(needle)),
    )
    .sort((a, b) => {
      const key = sort.column as SortKey;
      return direction * a[key].localeCompare(b[key]) || a.name.localeCompare(b.name);
    });
  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = matches.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  // People who were removed, or are hidden by a filter, don't count as selected.
  const chosen = matches.filter((m) => selected.includes(m.id));

  const clearFilters = () => {
    setQuery('');
    setRole('all');
    setStatus('all');
    setPage(1);
  };

  const exportMembers = () => {
    const people = chosen.length ? chosen : matches;
    exportCsv(
      'members.csv',
      [
        ['Name', 'Email', 'Role', 'Status', 'Last active'],
        ...people.map((m) => [m.name, m.email, m.role, m.status, m.lastActive]),
      ],
      people.length === 1 ? '1 member exported' : `${people.length} members exported`,
    );
  };

  return (
    <Tabs defaultSelectedKey="members" className={styles.page}>
      <PageHeader
        title="Members"
        tabs={
          <TabList aria-label="Member views">
            <Tab id="members">Members</Tab>
            <Tab id="invitations">Invitations</Tab>
            <Tab id="roles">Roles</Tab>
          </TabList>
        }
        actions={
          <>
            <IconButton
              aria-label="Export as CSV"
              variant="tertiary"
              icon={<ArrowDownToLineIcon />}
              onClick={exportMembers}
            />
            <Button iconStart={<PlusIcon />} onClick={() => setInviting(true)}>
              Invite members
            </Button>
          </>
        }
      />

      <TabPanel id="members" className={styles.list}>
        <div className={styles.stats}>
          <StatCard
            title="Total members"
            icon={<PersonsIcon />}
            value={members.length}
            delta={joined ? `+${joined}` : undefined}
            trend="up"
            caption={joined ? `+${joined} joined this month` : 'Nobody joined this month'}
          />
          <StatCard
            title="Active"
            icon={<PersonIcon />}
            value={count('Active')}
            delta="+2"
            trend="up"
            caption={`${Math.round((count('Active') / members.length) * 100)}% of all members`}
          />
          <StatCard
            title="Pending invites"
            icon={<EnvelopeIcon />}
            value={count('Invited')}
            caption={pendingSummary(members)}
          />
          <StatCard
            title="Seats used"
            icon={<BriefcaseIcon />}
            value={`${members.length} / ${SEATS}`}
            caption={`${SEATS - members.length} seats available`}
          />
        </div>

        <div className={styles.filters}>
          <SearchField
            aria-label="Search members"
            placeholder="Search by name or email"
            className={styles.search}
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
          />
          <Select
            aria-label="Role"
            className={styles.role}
            selectedKey={role}
            onSelectionChange={(key) => {
              setRole(key);
              setPage(1);
            }}
          >
            {[
              <ListBoxItem key="all" id="all">
                All roles
              </ListBoxItem>,
              ...roles.map((r) => (
                <ListBoxItem key={r} id={r}>
                  {r}
                </ListBoxItem>
              )),
            ]}
          </Select>
          <TagGroup
            aria-label="Status"
            size="lg"
            variant="surface"
            className={styles.statuses}
            selectedKeys={[status]}
            onSelectionChange={([key]) => {
              setStatus(key ?? 'all');
              setPage(1);
            }}
          >
            <Tag id="all">{`All ${members.length}`}</Tag>
            {statuses.map((s) => (
              <Tag key={s} id={s}>{`${s} ${count(s)}`}</Tag>
            ))}
          </TagGroup>
        </div>

        <Table
          aria-label="Members"
          className={styles.table}
          selectionMode="multiple"
          selectedKeys={chosen.map((m) => m.id)}
          onSelectionChange={(keys) => {
            // The table only knows this page's rows: keep what is selected on the others.
            const elsewhere = chosen.filter((m) => !visible.includes(m)).map((m) => m.id);
            setSelected([...elsewhere, ...visible.filter((m) => keys.has(m.id)).map((m) => m.id)]);
          }}
          sortDescriptor={sort}
          onSortChange={(next) => {
            setSort(next);
            setPage(1);
          }}
          footer={
            <>
              <span>
                {chosen.length
                  ? `${chosen.length} of ${matches.length} selected`
                  : `${matches.length} ${matches.length === 1 ? 'member' : 'members'}`}
                {` · Page ${current} of ${pageCount}`}
              </span>
              <div className={styles.pages}>
                <IconButton
                  aria-label="Previous page"
                  variant="ghost"
                  size="sm"
                  icon={<ChevronLeftIcon />}
                  isDisabled={current === 1}
                  onClick={() => setPage(current - 1)}
                />
                <IconButton
                  aria-label="Next page"
                  variant="ghost"
                  size="sm"
                  icon={<ChevronRightIcon />}
                  isDisabled={current === pageCount}
                  onClick={() => setPage(current + 1)}
                />
              </div>
            </>
          }
        >
          <TableHeader>
            <TableColumn id="name" width="calc(var(--spacing) * 65)" allowsSorting>
              Member
            </TableColumn>
            <TableColumn id="email" width="minmax(calc(var(--spacing) * 50), 1fr)" allowsSorting>
              Email
            </TableColumn>
            <TableColumn id="role" width="calc(var(--spacing) * 32.5)" allowsSorting>
              Role
            </TableColumn>
            <TableColumn id="status" width="calc(var(--spacing) * 32.5)" allowsSorting showDivider={false}>
              Status
            </TableColumn>
            <TableColumn id="lastActive" width="calc(var(--spacing) * 37.5)" showDivider={false}>
              Last active
            </TableColumn>
            <TableColumn
              id="actions"
              width="calc(var(--spacing) * 16)"
              aria-label="Actions"
              showDivider={false}
            />
          </TableHeader>
          <TableBody
            emptyState={
              <EmptyState
                icon={<SearchIcon />}
                title="No members match"
                description="Try another name, role or status."
                action={
                  <Button variant="tertiary" size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                }
              />
            }
          >
            {visible.map((member) => (
              <TableRow
                key={member.id}
                id={member.id}
                textValue={member.name}
                className={styles.row}
                onClick={(event) => {
                  // The row opens the member. Its checkbox, link and menu keep their own jobs.
                  if ((event.target as HTMLElement).closest('button, a, input, label, [role=menu]')) return;
                  event.preventDefault();
                  goTo({ page: 'member', id: member.id });
                }}
              >
                <TableCell>
                  <Avatar name={member.name} size="sm" variant="soft" color="accent" aria-hidden="true" />
                  <Link href={hrefTo({ page: 'member', id: member.id })}>{member.name}</Link>
                </TableCell>
                <TableCell type="muted">{member.email}</TableCell>
                <TableCell>{member.role}</TableCell>
                <TableCell>
                  <MemberStatus status={member.status} size="sm" />
                </TableCell>
                <TableCell type="muted">{member.lastActive}</TableCell>
                <TableCell type="actions">
                  <Dropdown
                    trigger={
                      <IconButton
                        aria-label={`Actions for ${member.name}`}
                        variant="ghost"
                        size="sm"
                        icon={<EllipsisVerticalIcon />}
                      />
                    }
                    onAction={(id) => {
                      if (id === 'view') goTo({ page: 'member', id: member.id });
                      if (id === 'resend') store.resendInvite(member);
                      if (id === 'remove') {
                        setRemoving(member);
                        setIsRemoving(true);
                      }
                    }}
                  >
                    <MenuItem id="view" icon={<PersonIcon />}>
                      View profile
                    </MenuItem>
                    {member.status === 'Invited' ? (
                      <MenuItem id="resend" icon={<EnvelopeIcon />}>
                        Resend invite
                      </MenuItem>
                    ) : null}
                    <MenuSeparator />
                    <MenuItem
                      id="remove"
                      variant="danger"
                      icon={<TrashBinIcon />}
                      isDisabled={member.role === 'Owner'}
                    >
                      Remove member
                    </MenuItem>
                  </Dropdown>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TabPanel>

      {(['invitations', 'roles'] as const).map((id) => (
        <TabPanel key={id} id={id}>
          <Card>
            <EmptyState
              size="lg"
              headingLevel={2}
              icon={id === 'roles' ? <PersonsIcon /> : <EnvelopeIcon />}
              title={id === 'roles' ? 'Roles are on the way' : 'Invitations are on the way'}
              description="This view hasn’t been designed yet."
            />
          </Card>
        </TabPanel>
      ))}

      <InviteDialog
        isOpen={isInviting}
        members={members}
        onClose={() => setInviting(false)}
        onSend={(emails, newRole) => {
          store.invite(emails, newRole);
          setInviting(false);
          clearFilters();
        }}
      />
      <RemoveMemberDialog
        isOpen={isRemoving}
        member={removing}
        onClose={() => setIsRemoving(false)}
        onConfirm={(member) => {
          store.remove(member);
          setIsRemoving(false);
        }}
      />
    </Tabs>
  );
}
