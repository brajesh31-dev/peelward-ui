# Trim Gauge

Preview how much of a local print proof stays inside a chosen safe margin. The gauge flags named point markers outside the inset without changing or cropping any artwork.

## Contents

- [Install](#install)
- [Set up a proof](#set-up-a-proof)
- [Review and apply a margin](#review-and-apply-a-margin)
- [State and event](#state-and-event)
- [Geometry and verification](#geometry-and-verification)

## Install

Install the scoped package through GitHub Packages. Store registry credentials outside your repository when authentication is required.

```sh
npm config set @brajesh31-dev:registry https://npm.pkg.github.com
npm install @brajesh31-dev/trim-gauge
```

Use a bundler or an import map for a package import. A static page can host the downloaded standalone `index.js` from the release and import it by relative URL.

## Set up a proof

```html
<pw-trim-gauge id="trim"></pw-trim-gauge>
<script type="module">
  import '@brajesh31-dev/trim-gauge';
  const gauge = document.querySelector('#trim');
  gauge.markers = [
    { id: 'folio', label: 'Folio number', x: 8, y: 87 },
    { id: 'title', label: 'Title block', x: 49, y: 24 }
  ];
  gauge.margin = 10;
  gauge.addEventListener('trimgaugechange', ({ detail }) => {
    console.log('Approved local preview margin:', detail.margin);
  });
</script>
```

The component’s drawn Headland Trails proof is an illustrative plate, not an input file. Provide markers from any relevant proof via the API; use stable IDs for host integration, and labels readers can recognize.

## Review and apply a margin

1. Move the native **Safe margin** slider by keyboard arrows, Home/End, pointer, or touch.
2. Read the applied and preview percentages and the at-risk tally. The numbered markers correspond to a text list that says **At risk** or **Safe**.
3. Select **Apply margin** to keep the preview, or **Cancel preview** to return to the applied margin. Escape from within the component also cancels a changed draft.

The guide moves while the slider is used, but the applied value remains stable until Apply. Reduced motion disables the short guide settling transition. There is no idle animation.

## State and event

| API | Contract |
| --- | --- |
| `markers` | Accepts and returns marker arrays; getters provide copies. |
| `margin` | Gets the committed margin; setter sets both committed and preview margin without sending an event. |
| `value` | Frozen `{ margin }` snapshot of the committed setting. |
| `previewMargin` | Current visible draft percentage. |
| `range` | Frozen `{ min: 0, max: 24, step: 1 }`. |
| `trimgaugechange` | Bubbles across shadow boundaries on a changed **Apply margin**, with immutable `{ margin }` detail. |

Cancel, slider changes, property assignment, and repeated Apply at the current setting do not dispatch the commit event.

## Geometry and verification

Coordinates are finite percentages from 0 to 100: positive X points right and positive Y points down. For margin `m`, each marker is safe if its point satisfies `m <= x,y <= 100-m`; exactly on the line is safe. Margin applies independently to width and height, so it is a percentage of each axis, not a physical millimetre measurement. A point marker cannot prove that the complete extent of an object fits; provide points at its relevant corners or check extents independently.

The first 32 source entries are considered. Invalid coordinates or empty IDs/labels are skipped; the first valid stable ID wins. Values are rendered as literal text. The pure exports `normalizeTrimMargin`, `normalizeTrimMarkers`, and `classifyTrimMarkers` can be used in Node without browser globals. Run `node --test components/trim-gauge/test/*.test.js` from the repository root and serve the demo to check the keyboard, accepted boundaries, and a narrow touch viewport.

This does not trim, delete, save or send any file or navigate. Original code and illustrations are licensed under [MIT](LICENSE).
