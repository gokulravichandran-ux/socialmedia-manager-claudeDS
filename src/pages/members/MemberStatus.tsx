import { Chip, type ChipColor, type ChipSize } from '@gokulravichandran-ux/claude-ds';
import type { Status } from '../../data/members';

const colors: Record<Status, ChipColor> = { Active: 'success', Invited: 'warning', Suspended: 'danger' };

export function MemberStatus({ status, size }: { status: Status; size?: ChipSize }) {
  return (
    <Chip color={colors[status]} variant="soft" size={size}>
      {status}
    </Chip>
  );
}
