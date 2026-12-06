# ascii-sky (vendored)

The Sky theme renders the ASCII sky from [unvalley/ascii-sky](https://github.com/unvalley/ascii-sky).

- License: MIT, © 2026 unvalley. The full license text sits next to the assets
  in `public/ascii-sky/LICENSE`.
- Files: `src/sky/*.ts` are the upstream sources, copied verbatim except for the
  two adaptations listed below.
- Assets: `public/ascii-sky/` holds the upstream artwork (`sky.txt` and the
  `.webp` layers) the renderer samples its colours and clouds from.

## Local adaptations

1. `SkyConfig` and `MountOptions` gained an `interactive` option. When it is
   `false` the engine registers no pointer listeners, so the sky stays calm and
   the browser does no extra work while the pointer moves over the app. Waffle
   mounts the sky with `interactive: false`.
2. Both files carry a short header comment pointing back to this document.

Nothing else was changed. The upstream engine already:

- stops its animation loop while the document is hidden,
- stops drawing when the canvas leaves the viewport,
- draws a single still frame when `prefers-reduced-motion` is set,
- drops to a slower frame rate when frames become expensive.
