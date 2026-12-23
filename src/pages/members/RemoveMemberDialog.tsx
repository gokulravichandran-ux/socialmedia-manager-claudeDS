import { Button, Modal } from '@gokulravichandran-ux/claude-ds';
import { firstName, type Member } from '../../data/members';

/** Figma: "Members / 5 · Remove member" (5:4072). */
export function RemoveMemberDialog({
  isOpen,
  member,
  onClose,
  onConfirm,
}: {
  isOpen: boolean;
  member: Member | null;
  onClose: () => void;
  onConfirm: (member: Member) => void;
}) {
  return (
    <Modal
      isOpen={isOpen && member !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      role="alertdialog"
      size="sm"
      heading={`Remove ${member?.name}?`}
      footer={
        <>
          <Button variant="tertiary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => member && onConfirm(member)}>
            Remove member
          </Button>
        </>
      }
    >
      {member ? firstName(member) : ''} loses access to Acme Flow straight away. Posts they scheduled stay in
      the calendar, and you can invite them again later.
    </Modal>
  );
}
