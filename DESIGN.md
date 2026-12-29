# Design

The tokens live in `src/styles.css` and the shared control classes in
`src/components/controls.js`. Don't add a value that isn't listed here. If a
new one seems necessary, add it here first and give the reason.

## Spacing

Allowed steps: `1` (4px), `2` (8px), `3` (12px), `6` (24px), `12` (48px).

| Step | Used for                                                 |
| ---- | -------------------------------------------------------- |
| 1    | Text and the line that explains it; the chip's × button  |
| 2    | Items in a row or list (chips, legend, field and button) |
| 3    | Heading to its content; label rows inside a section      |
| 6    | Groups within a section; page edges; columns in a grid   |
| 12   | Between sections, in both columns; page top and bottom   |

`0.5` exists only for the inner padding of the segmented control, so its corners
nest. Rows that hover or highlight hang outside the column with `-mx-3 px-3`, so
their text lines up with everything else.

## Size

- Controls (fields, buttons, segmented): `h-11` (44px) on touch, `h-9` (36px)
  with a mouse. Horizontal padding is `px-3`.
- Section headings sit in a `min-h-11` row, so a control next to the heading
  doesn't shift anything.
- Text that comes and goes (status, errors, hover readout) gets a reserved
  height (`min-h-[1lh]` or `min-h-[2lh]`), so the page never jumps.

## Radius

`lg` 10px for controls, chips and the ends of day bands. Corners nested inside
them: `md` 8px for a 2px gap, `sm` 6px for a 4px gap.

## Borders and fills

- Every 1px edge is `inset-ring-border`. 2px rings show only on hover over a
  clickable day (`inset-ring-background` on solid blue, where grey vanishes).
- Hover is one step stronger: see-through items get `bg-fill`, filled controls
  get `bg-field-hover`, and items already on `bg-fill` get `bg-fill-strong`.
- Selected is stronger than hover, and a selected item doesn't react to hover:
  list rows get `bg-fill-strong`, segments get `bg-field` with a border.
- Disabled is `opacity-50`. Invalid is `inset-ring-danger`.
- Validate on submit, not while typing. Clear the error as soon as the value
  changes. Only disable a submit button when there's nothing to submit.
- Native widgets get flattened: no number spinners, left-aligned dates.
- No opacity modifiers on colours in components. If you need a shade, make it
  a token.

## Colour has one meaning

| Token                       | Means                                           |
| --------------------------- | ----------------------------------------------- |
| `accent`                    | Booked leave, focus, the selected radio         |
| `accent-tint`, `accent-ink` | Suggested leave (lighter, but ≥1.3:1 vs `fill`) |
| `fill`                      | A day you don't work (weekend, holiday)         |
| `holiday`                   | Holiday or moved rest day (text only)           |
| `danger`                    | Errors and going over budget                    |

Buttons are neutral. Blue means leave, so no button is blue. A working Saturday
looks like any other workday, because it is one. Day styles are defined once
in `src/components/tones.js`, and the legend reads from the same place.

## Type

System font only (`system-ui`). It handles optical sizes and Hungarian ő/ű on
every platform.

| Size        | Role                                                  |
| ----------- | ----------------------------------------------------- |
| `2xl` 34px  | Page title (bold), key numbers (semibold)             |
| `base` 17px | Body text (set on `body`), section headings           |
| `sm` 15px   | Secondary text, status lines, month and list headings |
| `xs` 13px   | Day numbers, weekday names                            |

Weights: 400 and 600. 700 only for the page title. Numbers that change or line
up use `tabular-nums`.

## Icons

`src/components/Icon.jsx`: 16px, 1.5px stroke, `currentColor`, always
`aria-hidden`. An icon never stands alone without a label (visible, or
`aria-label` on the button). Add a path there rather than adding an icon
library.
