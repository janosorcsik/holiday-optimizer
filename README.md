# Szabioptimalizáló

A small web app that answers one question: where should you take your paid
leave in Hungary to get the longest breaks for the fewest days?

Pick a year, enter how many leave days you have, and choose a strategy (long
weekends, week-long breaks, a long holiday, or a mix). The app suggests which
days to take, using Hungarian public holidays and the government's work
calendar (bridge days and working Saturdays). You can then edit the plan by
clicking days in the year calendar. Plans are saved in the browser.

The UI is in Hungarian. The optimizer runs in a Web Worker, so the page stays
responsive while it searches.

## Development

```sh
pnpm install
pnpm dev
```

Other scripts: `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format`,
`pnpm build`.

Design rules are in [DESIGN.md](DESIGN.md).
