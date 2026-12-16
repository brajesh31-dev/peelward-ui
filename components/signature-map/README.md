# Signature Map

Inspect which reading-order pages land on the front and back of each sheet in one saddle-stitch booklet signature. Padded positions stay visible as labelled blanks. This is a geometry preview, not printer-specific duplex or production instructions.

## Contents

- [Install](#install)
- [Start a signature](#start-a-signature)
- [Inspect and apply](#inspect-and-apply)
- [Pairing and blanks](#pairing-and-blanks)
- [State and event](#state-and-event)
- [Limits and verification](#limits-and-verification)

## Install

Use the scoped GitHub Packages archive. Set registry credentials in your user or CI configuration, not inside the repository.

```sh
npm config set @brajesh31-dev:registry https://npm.pkg.github.com
npm install @brajesh31-dev/signature-map
```

Bundle the package import, configure an import map, or download the released `index.js` and use a relative browser module import.

## Start a signature

```html
<pw-signature-map id="booklet"></pw-signature-map>
<script type="module">
  import '@brajesh31-dev/signature-map';
  const map = document.querySelector('#booklet');
  map.settings = { pageCount: 10, direction: 'left' };
  map.addEventListener('signaturemapchange', ({ detail }) => {
    console.log(detail.pageCount, detail.direction);
  });
</script>
```

## Inspect and apply

Change **Page count** (1–64) or **Binding direction** to preview different settings. Use the native **Sheet** selector to move from the outermost to the innermost sheet. Use **Side** to choose Front or Back. The panels and live status describe the physical left and right slots; a blank is labelled explicitly. Selecting another side briefly turns the proof, but with reduced motion the state changes immediately.

Use **Apply map** to commit the draft settings, or **Cancel preview** to restore the last applied settings. Escape from inside the component also cancels a draft. Sheet and side are inspection controls, not committed settings: they stay selected when available, with sheet clamped if a shorter count removes it. Invalid form entries do not change the last valid preview or apply.

## Pairing and blanks

For a reading-order page count `N`, pad to `M = ceil(N / 4) × 4`. With zero-based sheet number `i` counted from the outside and physical slots ordered left then right:

| Left binding | Left position | Right position |
|---|---:|---:|
| Front | M − 2i | 1 + 2i |
| Back | 2 + 2i | M − 1 − 2i |

Right binding swaps both columns on each side. Positions above `N` remain blanks, represented as `null` rather than removed. For ten pages, left-binding sheet 1 front is `[null, 1]`, sheet 1 back is `[2, null]`, and sheet 2 front is `[10, 3]`.

## State and event

| API | Meaning |
|---|---|
| `settings` | Host-assigned applied page count and binding direction. Setting discards the draft without an event. |
| `value` / `preview` | Frozen applied and draft settings snapshots. |
| `sheet` / `side` | Current one-based sheet and front/back inspection side. |
| `panels` | Frozen pair for the current draft, inspected sheet and side. |
| `signaturemapchange` | Bubbles across shadow boundaries only on changed valid Apply. Frozen `{ pageCount, direction }` detail. |

Pure exports `normalizeSignatureSettings`, `getSignatureSheetCount` and `getSignaturePanels` can be imported without browser globals. The pure helpers bound count and sheet indexes, and fall back to left binding, 10 pages and the front side when applicable.

## Limits and verification

The map assumes one folded signature and does not account for creep, stock thickness, gutter compensation, trimming, printer flip-edge settings, or PDF/file export. Verify real production pairing in the host printer or imposition workflow. This component does not open files, contact a printer, store state, or send data.

Run `node --test components/signature-map/test/*.test.js` from the repository root and open the demo through a local server to check keyboard/touch inspection and the motion alternative. Unit coverage verifies every page count from 1 through 64.

Original component and illustrations are licensed under [MIT](LICENSE).
