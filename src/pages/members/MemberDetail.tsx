import {
  Avatar,
  Button,
  Card,
  Chip,
  ClockIcon,
  EmptyState,
  EnvelopeIcon,
  Icon,
  ListBoxItem,
  LockIcon,
  PersonIcon,
  Select,
  Separator,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TextField,
  TrashBinIcon,
  toast,
} from '@gokulravichandran-ux/claude-ds';
import { Fragment, type ReactNode, useState } from 'react';
import {
  firstName,
  isEmail,
  permissions,
  teams,
  type Member,
  type PermissionId,
  type Role,
} from '../../data/members';
import { PageHeader } from '../../layout/PageHeader';
import { goTo } from '../../routes';
import styles from './MemberDetail.module.css';
import { MemberStatus } from './MemberStatus';
import { RemoveMemberDialog } from './RemoveMemberDialog';
import { SectionCard } from '../../layout/SectionCard';
import type { MembersStore } from './useMembers';

const permissionIntro = (role: Role, name: string) =>
  role === 'Owner'
    ? 'Owners can always do everything below.'
    : role === 'Admin'
      ? `Admins can do everything below. Turn off what ${name} shouldn’t do.`
      : `Choose what ${name} can do in this workspace.`;

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.fact}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Figma: "Members / 4 · Member detail" (5:3966). */
export function MemberDetail({ member, store }: { member: Member; store: MembersStore }) {
  const [draft, setDraft] = useState(member);
  const [showErrors, setShowErrors] = useState(false);
  const [isRemoving, setRemoving] = useState(false);
  const name = firstName(member);
  const isInvited = member.status === 'Invited';

  const nameError = draft.name.trim() ? '' : 'Enter a name.';
  const emailTaken = store.members.some(
    (m) => m.id !== member.id && m.email === draft.email.trim().toLowerCase(),
  );
  const emailError = !isEmail(draft.email.trim())
    ? 'Enter an email address like name@acme.com.'
    : emailTaken
      ? 'Another member uses this address.'
      : '';

  const save = () => {
    if (nameError || emailError) {
      setShowErrors(true);
      return;
    }
    if (JSON.stringify(draft) === JSON.stringify(member)) {
      toast({ title: 'Nothing to save', description: 'You haven’t changed anything yet.' });
      return;
    }
    const saved = { ...draft, name: draft.name.trim(), email: draft.email.trim().toLowerCase() };
    setDraft(saved);
    setShowErrors(false);
    store.update(saved);
  };

  const setPermission = (id: PermissionId, isOn: boolean) =>
    setDraft({
      ...draft,
      // Kept in the listed order, so switching off and on again counts as no change.
      permissions: permissions
        .map((p) => p.id)
        .filter((p) => (p === id ? isOn : draft.permissions.includes(p))),
    });

  return (
    <Tabs defaultSelectedKey="profile" className={styles.page}>
      <PageHeader
        title={member.name}
        tabs={
          <TabList aria-label="Member details">
            <Tab id="profile">Profile</Tab>
            <Tab id="permissions">Permissions</Tab>
            <Tab id="activity">Activity</Tab>
          </TabList>
        }
        actions={
          <>
            {isInvited ? (
              <Button
                variant="tertiary"
                iconStart={<EnvelopeIcon />}
                onClick={() => store.resendInvite(member)}
              >
                Resend invite
              </Button>
            ) : (
              <Button
                variant="tertiary"
                iconStart={<LockIcon />}
                onClick={() =>
                  toast({
                    status: 'success',
                    title: 'Password reset sent',
                    description: `${name} will get a link at ${member.email}.`,
                  })
                }
              >
                Reset password
              </Button>
            )}
            <Button
              variant="danger-soft"
              iconStart={<TrashBinIcon />}
              isDisabled={member.role === 'Owner'}
              onClick={() => setRemoving(true)}
            >
              Remove member
            </Button>
            <Button onClick={save}>Save changes</Button>
          </>
        }
      />

      <TabPanel id="profile" className={styles.profile}>
        <Card className={styles.summary}>
          <Avatar name={member.name} size="lg" variant="soft" color="accent" aria-hidden="true" />
          <div className={styles.identity}>
            <p className={styles.email}>{member.email}</p>
            <p className={styles.muted}>
              {[member.team, member.location].filter(Boolean).join(' · ') || 'Hasn’t joined yet'}
            </p>
          </div>
          <dl className={styles.facts}>
            <Fact label="Role">
              <Chip color="accent" variant="soft">
                {member.role}
              </Chip>
            </Fact>
            <Fact label="Status">
              <MemberStatus status={member.status} />
            </Fact>
            <Fact label={isInvited ? 'Invite' : 'Last active'}>{member.lastActive}</Fact>
            {member.joined ? <Fact label="Joined">{member.joined}</Fact> : null}
            <Fact label="Two-step sign-in">{member.hasTwoStep ? 'On' : 'Off'}</Fact>
          </dl>
        </Card>

        <div className={styles.columns}>
          <div className={styles.left}>
            <SectionCard
              title="Profile"
              description="Name and contact details shown to the rest of the workspace."
            >
              <div className={styles.fields}>
                <TextField
                  label="Full name"
                  value={draft.name}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                  isInvalid={showErrors && Boolean(nameError)}
                  errorMessage={nameError}
                />
                <TextField
                  label="Email"
                  type="email"
                  value={draft.email}
                  onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                  isInvalid={showErrors && Boolean(emailError)}
                  errorMessage={emailError}
                />
                <TextField
                  label="Job title"
                  value={draft.jobTitle}
                  onChange={(event) => setDraft({ ...draft, jobTitle: event.target.value })}
                />
                <Select
                  label="Team"
                  placeholder="Choose a team"
                  selectedKey={draft.team || null}
                  onSelectionChange={(team) => setDraft({ ...draft, team })}
                >
                  {teams.map((team) => (
                    <ListBoxItem key={team} id={team}>
                      {team}
                    </ListBoxItem>
                  ))}
                </Select>
              </div>
            </SectionCard>

            <SectionCard
              title="Recent activity"
              description={`What ${name} did in this workspace in the last 30 days.`}
            >
              {member.activity.length ? (
                <div className={styles.rows}>
                  {member.activity.map((item, index) => (
                    <Fragment key={item.text}>
                      {index > 0 ? <Separator isDecorative /> : null}
                      <div className={styles.item}>
                        <span className={styles.itemIcon}>
                          <Icon name={item.icon} />
                        </span>
                        <p className={styles.itemText}>{item.text}</p>
                        <p className={styles.muted}>{item.when}</p>
                      </div>
                    </Fragment>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<ClockIcon />} title="No recent activity" />
              )}
            </SectionCard>
          </div>

          <SectionCard title="Permissions" description={permissionIntro(member.role, name)}>
            <div className={styles.rows}>
              {permissions.map((permission, index) => (
                <Fragment key={permission.id}>
                  {index > 0 ? <Separator isDecorative /> : null}
                  <div className={styles.item}>
                    <div className={styles.permission}>
                      <p className={styles.permissionName}>{permission.label}</p>
                      <p className={styles.permissionHint}>{permission.description}</p>
                    </div>
                    <Switch
                      aria-label={permission.label}
                      checked={draft.permissions.includes(permission.id)}
                      isDisabled={member.role === 'Owner'}
                      onChange={(event) => setPermission(permission.id, event.target.checked)}
                    />
                  </div>
                </Fragment>
              ))}
            </div>
          </SectionCard>
        </div>
      </TabPanel>

      {(['permissions', 'activity'] as const).map((id) => (
        <TabPanel key={id} id={id}>
          <Card>
            <EmptyState
              size="lg"
              headingLevel={2}
              icon={id === 'permissions' ? <PersonIcon /> : <ClockIcon />}
              title={
                id === 'permissions' ? 'Detailed permissions are on the way' : 'Full activity is on the way'
              }
              description="This view hasn’t been designed yet. The Profile tab has a summary."
            />
          </Card>
        </TabPanel>
      ))}

      <RemoveMemberDialog
        isOpen={isRemoving}
        member={member}
        onClose={() => setRemoving(false)}
        onConfirm={() => {
          goTo({ page: 'members' });
          store.remove(member);
        }}
      />
    </Tabs>
  );
}
