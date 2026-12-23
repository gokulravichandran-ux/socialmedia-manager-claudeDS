import {
  Button,
  Checkbox,
  ListBoxItem,
  Modal,
  Select,
  Tag,
  TagGroup,
  TextField,
} from '@gokulravichandran-ux/claude-ds';
import { type KeyboardEvent, useState } from 'react';
import { SEATS, invitableRoles, isEmail, roleSummary, type Member, type Role } from '../../data/members';
import styles from './InviteDialog.module.css';

/** Figma: "Members / 2 · Invite members" (5:3724). */
export function InviteDialog({
  isOpen,
  members,
  onClose,
  onSend,
}: {
  isOpen: boolean;
  members: Member[];
  onClose: () => void;
  onSend: (emails: string[], role: Role) => void;
}) {
  const [text, setText] = useState('');
  const [emails, setEmails] = useState<string[]>([]);
  const [role, setRole] = useState<Role>('Editor');
  const [error, setError] = useState('');
  const seatsLeft = SEATS - members.length;

  /** Turns the typed text into tags. What can't be added stays in the field with the reason. */
  const add = (typed: string) => {
    const next = [...emails];
    const rejected: string[] = [];
    let reason = '';
    for (const email of typed
      .toLowerCase()
      .split(/[\s,]+/)
      .filter(Boolean)) {
      if (next.includes(email)) continue;
      if (!isEmail(email)) reason = `“${email}” isn’t an email address.`;
      else if (members.some((m) => m.email === email)) reason = `${email} is already a member or invited.`;
      else if (next.length >= seatsLeft) reason = `Only ${seatsLeft} seats are available.`;
      else {
        next.push(email);
        continue;
      }
      rejected.push(email);
    }
    setEmails(next);
    setText(rejected.join(', '));
    setError(reason);
    return reason ? null : next;
  };

  const reset = () => {
    setText('');
    setEmails([]);
    setRole('Editor');
    setError('');
  };

  const cancel = () => {
    reset();
    onClose();
  };

  const send = () => {
    const all = add(text);
    if (!all) return;
    if (all.length) {
      onSend(all, role);
      reset();
    } else setError('Add at least one email address.');
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (text.trim()) add(text);
    else send();
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) cancel();
      }}
      heading="Invite team members"
      footer={
        <>
          <Button variant="tertiary" onClick={cancel}>
            Cancel
          </Button>
          <Button onClick={send}>
            {emails.length === 0
              ? 'Send invites'
              : emails.length === 1
                ? 'Send 1 invite'
                : `Send ${emails.length} invites`}
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <p>They’ll get an email to join Acme Flow. Invites expire after 7 days.</p>
        <TextField
          label="Email addresses"
          description="Separate several addresses with commas or spaces."
          errorMessage={error}
          isInvalid={Boolean(error)}
          inputMode="email"
          autoComplete="off"
          value={text}
          onChange={(event) => {
            const { value } = event.target;
            if (/[\s,]/.test(value)) add(value);
            else {
              setText(value);
              setError('');
            }
          }}
          onKeyDown={onKeyDown}
        />
        {emails.length ? (
          <TagGroup aria-label="People to invite" selectionMode="none">
            {emails.map((email) => (
              <Tag key={email} onRemove={() => setEmails(emails.filter((e) => e !== email))}>
                {email}
              </Tag>
            ))}
          </TagGroup>
        ) : null}
        <Select
          label="Role"
          description={roleSummary[role]}
          selectedKey={role}
          onSelectionChange={(key) => setRole(key as Role)}
        >
          {invitableRoles.map((r) => (
            <ListBoxItem key={r} id={r}>
              {r}
            </ListBoxItem>
          ))}
        </Select>
        <Checkbox defaultChecked>Send a welcome email with a getting-started guide</Checkbox>
      </div>
    </Modal>
  );
}
