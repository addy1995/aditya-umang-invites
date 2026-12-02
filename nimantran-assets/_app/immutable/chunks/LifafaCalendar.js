import {
  Ct as push,
  H as svg,
  L as setText,
  O as each,
  Ot as reset,
  St as pop,
  V as html,
  W as text,
  Y as get,
  _ as classes,
  b as addStyles,
  g as setClass,
  ht as state,
  j as branch,
  k as index,
  lt as textChild,
  pt as set,
  rt as effect,
  st as firstChild,
  ut as sibling,
  v as action,
  vt as derived,
  z as append,
} from './OJ6VSZUq.js';
import { n as reveal, t as observeViewport } from './B2QcOPt0.js';

const weekdayTemplate = html('<span class="wd svelte-1nobx00"> </span>');
const ringTemplate = svg(`<svg class="ring svelte-1nobx00" viewBox="0 0 60 60" aria-hidden="true">
  <path d="M30 6c14 0 25 10 24 24-1 15-12 24-25 24C15 54 5 44 6 30 7 16 18 7 33 7c6 0 11 2 14 5" pathLength="1"></path>
</svg>`);
const dayTemplate = html('<span><!> <!></span>');
const calendarTemplate = html(
  '<div><p class="month svelte-1nobx00"> </p> <div class="grid svelte-1nobx00" role="presentation"><!> <!></div></div>',
);

const calendarStyles = {
  hash: 'svelte-1nobx00',
  code: `
    .cal.svelte-1nobx00 {
      width: min(100%, 380px);
      margin-inline: auto;
      padding: 1.2rem 1rem 1rem;
      background: #fffaf2;
      border: 1px solid rgba(180, 138, 60, 0.45);
      outline: 1px solid rgba(180, 138, 60, 0.25);
      outline-offset: 4px;
      border-radius: 2px;
      box-shadow: 0 18px 36px -26px rgba(74, 13, 24, 0.45);
    }
    .month.svelte-1nobx00 {
      text-align: center;
      font: 400 0.92rem/1 var(--f-caps);
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: var(--maroon);
      margin-bottom: 0.9rem;
    }
    .grid.svelte-1nobx00 {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      row-gap: 0.25rem;
      text-align: center;
    }
    .wd.svelte-1nobx00 {
      font: 600 0.66rem/2 var(--f-body);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--gold-deep);
    }
    .d.svelte-1nobx00 {
      position: relative;
      display: grid;
      place-items: center;
      aspect-ratio: 1;
      font: 500 0.95rem/1 var(--f-display);
      color: var(--ink);
      font-variant-numeric: lining-nums;
    }
    .dot.svelte-1nobx00::after {
      content: '';
      position: absolute;
      bottom: 12%;
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--gold);
    }
    .main.svelte-1nobx00 {
      font-weight: 700;
      font-size: 1.15rem;
      color: var(--maroon);
    }
    .ring.svelte-1nobx00 {
      position: absolute;
      inset: -14%;
      width: 128%;
      height: 128%;
      fill: none;
      stroke: var(--maroon);
      stroke-width: 2.2;
      stroke-linecap: round;
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      transform: rotate(-12deg);
    }
    .on.svelte-1nobx00 .ring:where(.svelte-1nobx00) {
      stroke-dashoffset: 0;
      transition: stroke-dashoffset 1.4s cubic-bezier(0.6, 0, 0.3, 1) 0.4s;
    }
    @media (prefers-reduced-motion: reduce) {
      .ring.svelte-1nobx00 { stroke-dashoffset: 0; }
    }
  `,
};

const timeZone = 'Asia/Kolkata';
const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

function dateParts(value) {
  const fields = Object.fromEntries(dateFormatter.formatToParts(new Date(value))
    .map(({ type, value }) => [type, Number(value)]));
  return [fields.year, fields.month, fields.day];
}

function monthView(main, days, locale) {
  const [year, month, weddingDay] = dateParts(main);
  const leadingDays = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const ceremonyDays = new Set(days.map(dateParts)
    .filter(([dateYear, dateMonth]) => dateYear === year && dateMonth === month)
    .map(([, , day]) => day));
  const cells = Array.from({ length: leadingDays }, () => ({ day: 0, main: false, dot: false }));

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ day, main: day === weddingDay, dot: day !== weddingDay && ceremonyDays.has(day) });
  }

  const title = new Intl.DateTimeFormat(locale, { timeZone, month: 'long', year: 'numeric' })
    .format(new Date(main));
  return { cells, title };
}

export function renderCalendar(anchor, props) {
  push(props, true);
  addStyles(anchor, calendarStyles);

  const view = derived(() => monthView(props.main, props.days, props.locale));
  const inView = state(false);
  const calendar = calendarTemplate();
  const month = firstChild(calendar);
  const title = textChild(month, true);
  const grid = sibling(month, 2);
  const weekdays = firstChild(grid);

  each(weekdays, 16, () => props.weekdays, label => label, (anchor, label) => {
    const weekday = weekdayTemplate();
    const name = textChild(weekday, true);
    effect(() => setText(name, label));
    append(anchor, weekday);
  });

  each(sibling(weekdays, 2), 17, () => get(view).cells, index, (anchor, cell) => {
    const day = dayTemplate();
    const numberAnchor = firstChild(day);
    branch(numberAnchor, show => {
      if (get(cell).day) {
        show(anchor => {
          const number = text();
          effect(() => setText(number, get(cell).day));
          append(anchor, number);
        });
      }
    });
    branch(sibling(numberAnchor, 2), show => {
      if (get(cell).main) show(anchor => append(anchor, ringTemplate()));
    });
    reset(day);
    effect(() => {
      const { day: number, main, dot } = get(cell);
      setClass(day, 1, classes(['d', main && 'main', dot && 'dot', !number && 'empty']), 'svelte-1nobx00');
    });
    append(anchor, day);
  });

  reset(grid);
  reset(calendar);
  action(calendar, () => observeViewport(visible => {
    if (visible) set(inView, true);
  }, '-15% 0px'));
  effect(() => {
    setClass(calendar, 1, classes(['cal', get(inView) && 'on']), 'svelte-1nobx00');
    setText(title, get(view).title);
  });
  append(anchor, calendar);
  pop();
}

const blockTemplate = html(
  '<div class="lifafa-calendar-block"><div data-reveal="zoom"><!></div> <p class="lifafa-calendar-legend"> </p></div>',
);
const blockStyles = {
  hash: 'lifafa-calendar-block',
  code: `
    .lifafa-calendar-block {
      --maroon: #6e1423;
      --gold: #b48a3c;
      --gold-deep: #8f6a28;
      --ink: #3b2a24;
      --ink-soft: #4a3818;
      --f-display: 'Cormorant Garamond', Georgia, serif;
      --f-caps: 'Marcellus', 'Cormorant Garamond', serif;
      --f-body: 'Mukta', system-ui, sans-serif;
      width: min(100%, 380px);
      margin: 1.2rem auto 0;
    }
    .lifafa-calendar-block .month { margin: 0 0 0.9rem; }
    .lifafa-calendar-block .lifafa-calendar-legend {
      max-width: 34ch;
      margin: 0.7rem auto 1rem;
      font: italic 500 0.95rem/1.4 var(--f-display);
      color: var(--ink-soft);
    }
  `,
};

export function renderCalendarBlock(anchor, props) {
  push(props, true);
  addStyles(anchor, blockStyles);

  const block = blockTemplate();
  const calendar = firstChild(block);
  renderCalendar(firstChild(calendar), props);
  reset(calendar);
  action(calendar, reveal);
  const legend = textChild(sibling(calendar, 2), true);
  effect(() => setText(legend, props.legend));
  reset(block);
  append(anchor, block);
  pop();
}
