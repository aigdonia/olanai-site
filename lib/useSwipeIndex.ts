import { useState, type UIEvent } from 'react';

const GAP = 14; // .oa-swipe gap in home.css

/** Which card of an .oa-swipe row is in front. Stays put on desktop, where rows don't scroll. */
export function useSwipeIndex(count: number) {
  const [index, setIndex] = useState(0);

  const onScroll = (e: UIEvent<HTMLElement>) => {
    const row = e.currentTarget;
    const card = row.firstElementChild as HTMLElement | null;
    if (!card || row.scrollWidth <= row.clientWidth + 4) return;
    const atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4;
    setIndex(atEnd ? count - 1 : Math.min(count - 1, Math.round(row.scrollLeft / (card.offsetWidth + GAP))));
  };

  return { index, onScroll };
}
