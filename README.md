# waffle

A focused typing speed test built with React, Vite, and Tailwind CSS.

## Run locally

Requires Node.js 20.19+.

```sh
npm ci
npm run dev
```

## Build and check

```sh
npm run check
npm test
```

## Themes and motion

Six built-in themes share one role-based palette in `src/themes.css`: Classic,
Sky, Ocean, Cloud, Forest, Rose and Paper. The selection is stored in
`localStorage` and applied before first paint.

The Sky theme vendors the MIT-licensed [ascii-sky](https://github.com/unvalley/ascii-sky)
renderer in `src/sky/` and its artwork in `public/ascii-sky/`. It is lazy
loaded, pauses while the page is hidden or off screen, draws a single still
frame for reduced-motion users, and only mounts while the Sky theme is active.

WPM is based on correctly typed characters divided by five and elapsed minutes. Accuracy compares correct characters with all entered characters. Timed tests end when the countdown reaches zero or the passage is completed; word tests end at the selected word count.
