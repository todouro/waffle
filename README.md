# waffle

A minimal, dependency-free typing speed test.

## Run locally

The app uses native browser modules, so serve the repository root with any static file server. For example:

\`\`\`sh
python -m http.server 8000
\`\`\`

Then open http://localhost:8000. No build step or install is required.

## Test and check

Requires Node.js 20 or newer.

\`\`\`sh
npm test
npm run check
\`\`\`

## How scoring works

- **WPM:** correctly typed characters divided by five, then divided by elapsed minutes.
- **Accuracy:** correctly typed characters divided by all characters entered.
- The timer starts with the first character. A test ends when its countdown reaches zero or the passage is completed.
- Changing the duration or restarting begins a fresh passage and resets the session.

The interface is plain HTML, CSS, and JavaScript. There are no runtime dependencies.