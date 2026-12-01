// SVG icons in the SenangStart Icons style (https://bookklik-technologies.github.io/senangstart-icons/), MIT License.
// BUTTON, ICON_BUTTON, ICON_LABEL_BUTTON, PROGRESS_BAR, CIRCLE_LOADER, CIRCLE_TIMER and the FLEX_* icons are custom; the rest come from the icon set.
const svg = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"></path></svg>`;

const XRGuiIcon = {
  // Custom icons follow the set's control proportions: wide controls are a
  // 20x12 pill (same outline as toggle-on), round controls an r9 circle
  // (same outline as radio-checked).
  // Pill button with a centred label line.
  BUTTON: svg('M8 6h8a6 6 0 0 1 0 12H8a6 6 0 0 1 0-12zM8.5 12h7'),
  // Round button holding an icon (check).
  ICON_BUTTON: svg('M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM8.25 12l2.5 2.5 5-5'),
  // Pill button with an icon (check) and a label line.
  ICON_LABEL_BUTTON: svg(
    'M8 6h8a6 6 0 0 1 0 12H8a6 6 0 0 1 0-12zM6 12l1.75 1.75 3.25-3.25M13.5 12h4'
  ),
  // font
  LABEL: svg('M4 20.3h4M6 20.25l6-16.5 6 16.5M8 15h8M16 20.3h4'),
  // text-input
  INPUT: svg(
    'M4.5 6h15a2.25 2.25 0 0 1 2.25 2.25v7.5a2.25 2.25 0 0 1 -2.25 2.25h-15a2.25 2.25 0 0 1 -2.25 -2.25v-7.5a2.25 2.25 0 0 1 2.25 -2.25ZM9 3.75h4.5M11.25 3.75v16.5M9 20.25h4.5M6 10.5v3'
  ),
  // toggle-on
  TOGGLE: svg(
    'M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6zM19 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'
  ),
  // radio-checked
  RADIO: svg(
    'M21 12a9 9 0 11-18 0 9 9 0 0118 0zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'
  ),
  // checkbox-checked
  CHECKBOX: svg('M4 4h16v16H4zM7.5 12l3 3 6-6'),
  // sliders-horizontal
  SLIDER: svg(
    'M13.5 6H3.75m9.75 0a1.5 1.5 0 0 1 3 0m-3 0a1.5 1.5 0 0 0 3 0m3.75 0H16.5m-3 12H3.75m9.75 0a1.5 1.5 0 0 1 3 0m-3 0a1.5 1.5 0 0 0 3 0m3.75 0H16.5m-9-6H3.75m3.75 0a1.5 1.5 0 0 1 3 0m-3 0a1.5 1.5 0 0 0 3 0m9.75 0H10.5'
  ),
  // sliders-vertical
  VERTICAL_SLIDER: svg(
    'M6 13.5V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m12-3V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m-6-9V3.75m0 3.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 9.75V10.5'
  ),
  // Custom: thin 20x8 track (thinner than the button pill) with a
  // left-aligned fill at ~60%.
  PROGRESS_BAR: svg('M6 8h12a4 4 0 0 1 0 8H6a4 4 0 0 1 0-8zM6 12h7'),
  // Custom: progress ring, a 3/4 arc on the r9 circle with the remaining
  // track shown as two dots.
  CIRCLE_LOADER: svg('M12 3a9 9 0 1 1-9 9M4.21 7.5h0M7.5 4.21h0'),
  // Custom: stopwatch, an r7.5 face (y 6-21) with a stem, top button and a
  // hand pointing to 2 o'clock.
  CIRCLE_TIMER: svg(
    'M19.5 13.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0zM12 6V4M10 3h4M12 13.5l2.5-2.5'
  ),
  // layout
  // Custom: rounded frame (3-21, r3) with items stacked top-to-bottom.
  FLEX_COLUMN: svg(
    'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM8 8.5h8M8 12h8M8 15.5h8'
  ),
  // Custom: the same frame with items laid out left-to-right.
  FLEX_ROW: svg(
    'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM8.5 8v8M12 8v8M15.5 8v8'
  ),
  // crosshair
  CURSOR: svg(
    'M12 9l0-6M12 15l0 6M15 12l6 0M9 12l-6 0M12 6A1 1 0 0012 18 1 1 0 0012 6'
  )
};

export default XRGuiIcon;
