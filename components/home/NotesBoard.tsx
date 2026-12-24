import React, { useEffect, useState } from 'react';
import { LINKS } from '../../lib/links';
import { REDUCED_MOTION } from '../../lib/useMediaQuery';

const DARK = '#3B1330';
const PURPLE = '#4A1E6E';

/** Columns once sorted, and the "Internal tool" goal each one preselects in Goss's plan. */
const COLUMNS = [
  { label: 'Orders', goal: 1, turn: '-1deg' },
  { label: 'Approvals', goal: 0, turn: '0.8deg' },
  { label: 'Reports', goal: 2, turn: '-0.6deg' },
];

interface Note {
  mess: string;
  title: string;
  detail: string;
  paper: string;
  ink: string;
  doodle: string;
  check: string;
  /** Scattered position (% of the board), rotation and stacking. */
  x: number;
  y: number;
  turn: string;
  z: number;
  /** Handwriting on the scattered note: top, size (cqw) and rotation. */
  top: string;
  size: number;
  slant: string;
  /** Top of the sorted text, when the paper's fold needs it lower. */
  sortedTop?: string;
}

// Three per column, top to bottom, in COLUMNS order.
const NOTES: Note[] = [
  { mess: 'Which orders file is FINAL??', title: 'Order received', detail: 'Added by itself', x: -2, y: 2, turn: '-7deg', paper: 'yellow-crumpled', top: '13%', size: 5.1, slant: '-2deg', ink: DARK, z: 2, doodle: 'M15 70c14-3 34-4 52-3M20 75c11-2 26-3 40-1', check: 'M71 85l6 6 14-16' },
  { mess: 'Call supplier back!!', title: 'Order packed', detail: 'Team notified', x: 74, y: 7, turn: '8deg', paper: 'yellow-folded', top: '24%', size: 5.2, slant: '-3deg', ink: PURPLE, z: 6, doodle: 'M13 68c8-5 14 4 22-1s12-5 20 0', check: 'M71 87l6 6 14-16', sortedTop: '25%' },
  { mess: 'Only Sam knows how to ship this', title: 'Order sent', detail: 'Customer updated', x: 5, y: 67, turn: '-5deg', paper: 'yellow-creased', top: '13%', size: 5, slant: '-2deg', ink: PURPLE, z: 9, doodle: 'M41 30c8-3 18-3 25-1', check: 'M71 81l5 7 14-15' },
  { mess: 'Invoice came on WhatsApp', title: 'Invoice matched', detail: 'Ready to approve', x: 25, y: 6, turn: '5deg', paper: 'pink-curled', top: '14%', size: 5.1, slant: '-3deg', ink: PURPLE, z: 5, doodle: 'M13 74c12-3 28-4 50-2', check: 'M50 85l6 6 13-16' },
  { mess: 'Who approved this?', title: 'Approved', detail: 'By the right person', x: 7, y: 34, turn: '6deg', paper: 'pink-crumpled', top: '15%', size: 5.6, slant: '-2deg', ink: DARK, z: 4, doodle: 'M70 58c1-9 15-9 15 0 0 7-8 7-8 14M77 80v1', check: 'M69 83l6 6 15-16' },
  { mess: 'Timesheets: ask everyone AGAIN', title: 'Hours logged', detail: 'No retyping', x: 71, y: 39, turn: '-5deg', paper: 'pink-torn', top: '13%', size: 4.9, slant: '1deg', ink: DARK, z: 8, doodle: 'M12 72c12-2 28-2 44 0M15 77c10-1 22-1 34 1', check: 'M71 81l5 7 14-15' },
  { mess: 'Report numbers don’t match', title: 'Weekly report', detail: 'Always current', x: 50, y: 1, turn: '-4deg', paper: 'mauve-folded', top: '14%', size: 5.1, slant: '1deg', ink: DARK, z: 3, doodle: 'M66 74l14 14M80 74L66 88', check: 'M71 85l6 6 14-16' },
  { mess: 'Stock?? 14 emails, no answer', title: 'Stock check', detail: 'Low items flagged', x: 38, y: 33, turn: '-9deg', paper: 'mauve-crumpled', top: '13%', size: 4.9, slant: '2deg', ink: PURPLE, z: 7, doodle: 'M13 33c-5-9 0-20 14-21s26 4 26 11-14 13-28 11', check: 'M69 83l6 6 15-16' },
  { mess: 'Remind them about the reminder', title: 'Next steps', detail: 'Each has an owner', x: 45, y: 68, turn: '7deg', paper: 'mauve-curled', top: '13%', size: 4.9, slant: '-1deg', ink: DARK, z: 10, doodle: 'M58 84c4 6 14 5 17-2s-3-14-11-13M69 65l-6 4 5 6', check: 'M71 81l5 7 14-15' },
];

const SORTED_TURNS = ['0.6deg', '-0.5deg', '0.3deg'];
const SORT_AFTER_MS = 3800;

/** Sticky notes that start as a mess and sort themselves into a board. */
export const NotesBoard: React.FC<{ onPickGoal: (goal: number) => void }> = ({ onPickGoal }) => {
  const [sorted, setSorted] = useState(() => window.matchMedia(REDUCED_MOTION).matches);
  const [picked, setPicked] = useState<number | null>(null);
  // Once the visitor has taken over, the board stops sorting itself.
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (touched) return;
    const timer = setTimeout(() => setSorted(true), SORT_AFTER_MS);
    return () => clearTimeout(timer);
  }, [touched]);

  const toggle = () => {
    setTouched(true);
    setSorted(!sorted);
    setPicked(null);
  };
  const pick = (column: number) => {
    setTouched(true);
    setPicked(column);
    onPickGoal(COLUMNS[column].goal);
  };

  return (
    <div className="min-w-0 flex-[1.35_1_340px]">
      <p className="mb-4 text-[clamp(18px,1.5vw,21px)] leading-[1.35] font-semibold text-lavender">
        {sorted ? 'Same business. One place to look.' : "Your business already has a system. It's just scattered."}
      </p>
      <div className="@container relative aspect-[5/4] min-h-[440px] w-full rounded-[28px] bg-panel">
        {COLUMNS.map(({ label, turn }, i) => {
          const on = i === picked;
          return (
            <div
              key={label}
              // Invisible labels must not be clickable or focusable.
              inert={!sorted}
              className="absolute inset-y-[1.8%] w-[31%] rounded-[20px] transition-[opacity,background-color] duration-500"
              style={{ left: `${2 + i * 32.5}%`, opacity: sorted ? 1 : 0, background: on ? '#43206F' : 'var(--color-plum)' }}
            >
              <button
                type="button"
                onClick={() => pick(i)}
                aria-pressed={on}
                aria-label={`Fix ${label.toLowerCase()} first`}
                className="oa-tape absolute top-[1.2%] left-[12%] z-[2] min-h-11 w-[76%] px-1 text-center font-hand text-[clamp(21px,4.1cqw,29px)] leading-none font-bold"
                style={{ background: on ? 'var(--color-violet-brand)' : '#E6D8FB', color: on ? '#fff' : '#2B1140', transform: `rotate(${turn})` }}
              >
                {label}
              </button>
            </div>
          );
        })}
        {NOTES.map((note, i) => {
          const column = Math.floor(i / 3);
          const row = i % 3;
          const size = sorted ? '22cqw' : '27.5cqw';
          return (
            <div
              key={note.title}
              className="absolute hover:z-20! motion-reduce:transition-none!"
              style={{
                zIndex: sorted ? 3 : note.z,
                left: `${sorted ? 6.5 + column * 32.5 : note.x}%`,
                top: `${sorted ? 12.4 + row * 28.5 : note.y}%`,
                width: size,
                height: size,
                transform: `rotate(${sorted ? SORTED_TURNS[(i + column) % 3] : note.turn})`,
                opacity: sorted && picked !== null && column !== picked ? 0.35 : 1,
                transition: 'left .9s cubic-bezier(.3,.9,.3,1), top .9s cubic-bezier(.3,.9,.3,1), width .9s, height .9s, transform .9s, opacity .3s',
              }}
            >
              <div className="oa-note absolute inset-0">
                <img
                  src={`/home/notes/${note.paper}.webp`}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 size-full"
                  style={{ filter: 'drop-shadow(1px 2px 1px rgba(5,2,8,.45)) drop-shadow(5px 12px 11px rgba(5,2,8,.5))' }}
                />
                <div aria-hidden={sorted} className="absolute inset-0 font-hand font-bold mix-blend-multiply transition-opacity duration-400" style={{ opacity: sorted ? 0 : 1, color: note.ink }}>
                  <p className="absolute right-[9%] left-[11%] origin-top-left leading-[0.98]" style={{ top: note.top, fontSize: `${note.size}cqw`, transform: `rotate(${note.slant})` }}>{note.mess}</p>
                  <Ink d={note.doodle} color={note.ink} width={1.7} />
                </div>
                <div aria-hidden={!sorted} className="absolute inset-0 font-hand font-bold mix-blend-multiply transition-opacity duration-400" style={{ opacity: sorted ? 1 : 0, color: note.ink }}>
                  <p className="absolute right-[8%] left-[11%] text-[4.1cqw] leading-[0.95]" style={{ top: note.sortedTop ?? '14%' }}>
                    {note.title}<br /><span className="mt-[0.8cqw] inline-block text-[3.2cqw]">{note.detail}</span>
                  </p>
                  <Ink d={note.check} color="var(--color-violet-deep)" width={3.4} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex min-h-12 flex-wrap items-center gap-x-5 gap-y-2.5">
        <button type="button" onClick={toggle} className="min-h-[46px] rounded-full border border-line-strong px-5 text-[15px] font-semibold hover:bg-panel">
          {sorted ? 'Show the mess again' : 'Put it in order'}
        </button>
        {sorted && (picked !== null
          ? <a href={LINKS.goss} className="text-base font-semibold text-lavender underline">{COLUMNS[picked].label} first? See the draft plan</a>
          : <span className="text-[17px] text-fog">Which would you fix first? Tap a label.</span>)}
      </div>
    </div>
  );
};

const Ink: React.FC<{ d: string; color: string; width: number }> = ({ d, color, width }) => (
  <svg viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="absolute inset-0 size-full"><path d={d} /></svg>
);
