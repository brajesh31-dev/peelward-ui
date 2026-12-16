# Proof Flip

Turn one finished proof and compare the same landmark across its two viewed faces. The module illustrates flat, normalized coordinates under a manual flip. It does not impose booklet pages, read an uploaded proof or configure a printer.

## Contents

- [Install](#install)
- [Supply landmarks](#supply-landmarks)
- [Use the proof](#use-the-proof)
- [Coordinate rules](#coordinate-rules)
- [State and events](#state-and-events)
- [Limits and verification](#limits-and-verification)

## Install

Install from GitHub Packages. Keep authentication material in normal user or CI configuration outside tracked files.

```sh
npm config set @brajesh31-dev:registry https://npm.pkg.github.com
npm install @brajesh31-dev/proof-flip
```

Resolve the bare import through your bundler or import map. For a build-free page, serve the released standalone `index.js` with the application and use a relative module import.

## Supply landmarks

```html
<pw-proof-flip id="check"></pw-proof-flip>
<script type="module">
  import '@brajesh31-dev/proof-flip';
  const proof = document.querySelector('#check');
  proof.landmarks = [
    { id: 'caption', label: 'Caption edge', x: 24, y: 72 },
    { id: 'plate', label: 'Plate mark', x: 76, y: 23 }
  ];
  proof.addEventListener('proofflipchange', ({ detail }) => {
    console.log(detail.action, detail.side, detail.landmark);
  });
</script>
```

Each host landmark needs a stable ID, a meaningful label and normalized front positions. The paper illustration is original and fixed; assigning landmarks does not replace it or load any file.

## Use the proof

Choose a **Turn axis** and **Landmark** with native selects, then activate **Flip proof**. The visible wording indicates the next face. The current face, axis and selected coordinates are announced in text as well as displayed by the point marker. Changing the axis while on the back projects the same landmark on the new axis immediately. Flips animate the outgoing face toward its hinge and reveal the reverse; reduced motion switches directly.

Axis and landmark controls can be reached via Tab and operated with their standard native keyboard commands or touch. Flipping is an inspection action, not a save or commit; there is no draft form.

## Coordinate rules

X increases rightward and Y downward from the upper-left of each currently viewed face. Values are percentages of that face’s width and height.

| View | Output coordinate |
|---|---|
| Front, either axis | `(x, y)` |
| Back, long edge / vertical axis | `(100 - x, y)` |
| Back, short edge / horizontal axis | `(x, 100 - y)` |

Caption edge at `(24,72)` becomes `(76,72)` on the long-axis back and `(24,28)` on the short-axis back. Axis names describe this fixed diagram’s manual flip, not printer long-edge or short-edge duplex behavior.

## State and events

- `landmarks` returns a defensive copy and accepts host records. Replacing records retains the current ID if it exists, otherwise selects the first, or none.
- `axis`, `side` and `selectedId` get or set the current inspection state. Invalid selections fall back to the first known record.
- `value` is frozen `{ axis, side, landmark }`; landmark is a frozen projected record or `null`.
- `proofflipchange` bubbles across a shadow boundary on actual user actions only. The frozen detail extends value with `action: 'flip' | 'axis' | 'landmark'`. Host property assignments do not emit it.

## Limits and verification

The component considers the first 24 entries, requires finite 0–100 coordinates, ignores blank IDs/labels and later duplicate IDs, and displays labels as text. It does not verify a real back design, mirroring of independent backside artwork, pressure, creep, page order or orientation settings. It requests no network resource and stores no files or persistent data.

Run `node --test components/proof-flip/test/*.test.js` from the repository root. Pure exports `normalizeProofLandmarks` and `projectProofLandmark` work without a DOM. Serve the demo locally to check the hinge animation, axis math, keyboard/touch controls and reduced motion.

Original code and illustrations are licensed under [MIT](LICENSE).
