# Consent (working title)

An experiential website about consent fatigue: a continuously scrolling poetic text,
increasingly interrupted by consent pop-ups, ending in an itemized receipt.
See [docs/project-brief.md](docs/project-brief.md).

**Stack:** Svelte 5 + Vite, plain JavaScript and CSS. Static site: no server, no database.
Everything happens in the participant's browser and nothing is collected.

## Run it

```sh
npm install
npm run dev       # http://localhost:5173
npm run build     # outputs static files to dist/
npm run preview   # serve the built dist/ locally
```

## Project map

```
content/                  ← the files you edit most
  requests.csv            consent requests × 8 tones (exported from the spreadsheet)
  scroll-text.md          the underlying text; paragraphs separated by blank lines
  receipt-statement.md    the statement on the left of the receipt screen
scripts/
  build-content.js        CSV → src/lib/data/requests.json (runs before dev/build)
src/
  App.svelte              switches between intro → experience → receipt
  lib/
    state/session.svelte.js   all session state + actions (open, respond, finish)
    engine/
      intensity.js        scroll progress → frequency, max windows, blur, scale, level  ← tune pacing here
      scheduler.js        jittered timer that spawns windows
      selection.js        which request + which tone (currently: random tone)
      autoscroll.js       auto-scrolling that the participant can nudge
    components/
      Intro.svelte        entry screen
      Experience.svelte   text + pop-up layer, starts the scheduler
      ScrollText.svelte   renders content/scroll-text.md
      PopupLayer.svelte   holds the open windows
      ConsentWindow.svelte  the shared window (Figma "Group 60"): title bar, request, 3 buttons
      PillButton.svelte   pill label + circled icon (WITHDRAW, ACCEPT, ACCEPT ALL, DECLINE)
      Icon.svelte         draws an icon from icons.js in the current text color
      Receipt.svelte      split screen (Figma "Consent Site 28"): statement + itemized receipt
    data/tones.js         the 8 tone ids/labels
    icons.js              icon set (SVGs in src/assets/icons/, exported from Figma)
  styles/
    tones.css             typeface + palette per tone ([data-tone="…"]); colors are placeholders
    fonts.css             @font-face for self-hosted fonts in public/fonts/
    print.css             print / save-as-PDF styling for the receipt
```

## Editing the requests

`content/requests.csv` is the **Consent Voice Library** sheet exported as CSV, one row per request:

| column | meaning |
| --- | --- |
| `Request ID` | unique id (`23/24` becomes `23-24`) |
| `Permission` | window title-bar text and the line item on the receipt |
| `Category` | escalation level, **in the order categories first appear in the sheet**: Consent fatigue = 1 … Bodily autonomy = 8. Later levels unlock as the reader progresses |
| `Neutral / familiar` … `Enticing` | the request copy in each of the 8 tones |
| `Receipt label` *(optional)* | the receipt line, e.g. `Access to camera`. Falls back to `Permission` |

To update: in Google Sheets choose File → Download → CSV, save over `content/requests.csv`, then run
`npm run content` (dev/build also run it automatically). It prints the requests per level and
warns about any missing copy or duplicate ids. Reorder the categories in the sheet to change
the escalation order.

## Deploying to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel, choose **Add New → Project**, import the repo, and keep the detected **Vite** preset
   (build: `npm run build`, output: `dist`).
3. Every push to `main` redeploys.

## Embedding in Webflow

Add an **Embed** element in Webflow:

```html
<iframe
  src="https://YOUR-PROJECT.vercel.app"
  title="Consent"
  style="width:100%;height:100vh;border:0;display:block"
  allow="camera; microphone; geolocation; fullscreen"
></iframe>
```

**`allow="camera; microphone; geolocation"` is required**: without it the browser silently
blocks the real camera / microphone / location requests inside the iframe (see `src/lib/data/permissions.js`).

The experience scrolls inside its own container rather than the page, so it behaves the
same inside an iframe. Printing from inside the iframe prints only the iframe's content.
If you later want to stop other sites embedding it, add a `vercel.json` with a
`Content-Security-Policy: frame-ancestors` header listing your Webflow domain(s).

## Open design decisions

- **Responses**: ACCEPT closes the window; ACCEPT ALL jumps to the receipt listing every
  request ×5; DECLINE sends the participant back to the intro screen.
- **End condition**: currently ends when the text reaches the bottom. Could instead
  require all windows to be cleared, or keep going.
- **Window behavior**: dragging, close buttons, windows that respawn when declined, etc.
- **Fonts**: tones.css uses system-font placeholders. Put licensed webfonts in
  `public/fonts/` and declare them with `@font-face`.

## Credits

- City names for the location card: [GeoNames](https://www.geonames.org) (CC BY 4.0),
  bundled in `src/lib/data/cities.json` (rebuild with `scripts/build-cities.js`). The nearest
  city is worked out in the browser; the participant's location is never sent anywhere.
