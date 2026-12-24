import { useEffect, type RefObject } from 'react';

/** Keeps the visitor's last message at the top of the scrolling box, so replies read from their start. */
export function useFollowConversation(box: RefObject<HTMLElement | null>, ...changes: unknown[]) {
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const mine = el.querySelectorAll<HTMLElement>('[data-mine]');
    const last = mine[mine.length - 1];
    if (last) el.scrollTo({ top: last.offsetTop - 16, behavior: 'smooth' });
  }, changes);
}
