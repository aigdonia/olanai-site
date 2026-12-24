import React, { useEffect, useRef } from 'react';
import { Conversation, type ConversationProps } from './Conversation';

interface GossChatProps extends ConversationProps {
  open: boolean;
  onClose: () => void;
}

/** The chat on phones: the whole screen. */
export const GossChat: React.FC<GossChatProps> = ({ open, ...conversation }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // A native modal: focus stays inside, Escape closes, and focus returns to the opener.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open === open) return;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Chat with OlanAI"
      onClose={conversation.onClose}
      className="oa-chat-full fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col bg-deep leading-normal text-white open:flex"
    >
      {open && <Conversation {...conversation} />}
    </dialog>
  );
};
