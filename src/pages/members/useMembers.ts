import { toast } from '@gokulravichandran-ux/claude-ds';
import { useState } from 'react';
import { createInvite, initialMembers, type Member, type Role } from '../../data/members';

const UNDO_TIME = 8000;

/** The member list and what can be done to it. Kept in memory: reloading brings the sample data back. */
export function useMembers() {
  const [members, setMembers] = useState(initialMembers);

  return {
    members,

    invite(emails: string[], role: Role) {
      const invited = emails.map((email) => createInvite(email, role));
      const ids = new Set(invited.map((m) => m.id));
      setMembers((all) => [...all, ...invited]);
      toast({
        status: 'success',
        title: emails.length === 1 ? 'Invitation sent' : `${emails.length} invitations sent`,
        description: 'They’ll get an email to join.',
        timeout: UNDO_TIME,
        action: { label: 'Undo', onAction: () => setMembers((all) => all.filter((m) => !ids.has(m.id))) },
      });
    },

    resendInvite(member: Member) {
      setMembers((all) => all.map((m) => (m.id === member.id ? { ...m, lastActive: 'Sent just now' } : m)));
      toast({ status: 'success', title: 'Invitation sent again', description: member.email });
    },

    update(member: Member) {
      setMembers((all) => all.map((m) => (m.id === member.id ? member : m)));
      toast({ status: 'success', title: 'Changes saved' });
    },

    remove(member: Member) {
      setMembers((all) => all.filter((m) => m.id !== member.id));
      toast({
        status: 'success',
        title: `${member.name} was removed`,
        timeout: UNDO_TIME,
        action: { label: 'Undo', onAction: () => setMembers((all) => [...all, member]) },
      });
    },
  };
}

export type MembersStore = ReturnType<typeof useMembers>;
