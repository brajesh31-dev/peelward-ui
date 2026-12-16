# Ink Limit Card

Show the arithmetic sum of four local ink-coverage values against a host-defined cap. It illustrates coverage. It does not transform colours, use an ICC profile, predict ink appearance or recommend a safe press limit.

## Contents

- [Install](#install)
- [Configure the proof](#configure-the-proof)
- [Read and edit the card](#read-and-edit-the-card)
- [State and change event](#state-and-change-event)
- [Bounds and verification](#bounds-and-verification)

## Install

Install from GitHub Packages after configuring your user or CI environment for registry access. Do not commit authentication material.

```sh
npm config set @brajesh31-dev:registry https://npm.pkg.github.com
npm install @brajesh31-dev/ink-limit-card
```

Use a bundler or import map for the package import. For a standalone browser installation, place the released `index.js` beside your app and use a relative module import.

## Configure the proof

```html
<pw-ink-limit-card id="inks"></pw-ink-limit-card>
<script type="module">
  import '@brajesh31-dev/ink-limit-card';
  const card = document.querySelector('#inks');
  card.channels = { cyan: 80, magenta: 68, yellow: 55, key: 44 };
  card.cap = 280;
  card.addEventListener('inklimitcardchange', ({ detail }) => {
    console.log('Applied total:', detail.total, 'Difference:', detail.delta);
  });
</script>
```

That baseline totals 247%, or 33 percentage points below its illustrative 280% cap. Supply your own cap if this card belongs in an established proof workflow; the sample value is not a recommendation.

## Read and edit the card

Enter whole percentages in the four native spinbuttons. The stacking order is always C, M, Y, K. Segments are cumulative on one fixed 0–400% scale; a segment at 100% fills one quarter of that scale. The cap tick is independent of the sum and stays visible at the endpoints. The channel controls have full labels and the total, cap and relationship are readable as text, not inferred from colour.

**Apply coverage** commits the last valid form values. **Cancel preview** or Escape restores the applied channels. If any channel input is invalid, the meter keeps the last valid draft and Apply does not commit. A result above the cap is informational: it can still be applied to record a proof value. The card never sends, prints or saves a file, and no tracking or authorization is implied.

## State and change event

| API | Meaning |
| --- | --- |
| `channels` | Applied channel getter; setting replaces applied and preview channels without an event. |
| `cap` | Host-set cap, independent of channel draft and applied values. |
| `value` | Frozen applied `{ cyan, magenta, yellow, key }` snapshot. |
| `preview` | Frozen last valid draft channels, even when an input is temporarily invalid. |
| `summary` | Frozen analysis of the current preview relative to the current cap. Includes `total`, `cap`, signed `delta` (total minus cap), and `status` (`below`, `at`, or `above`). |
| `inklimitcardchange` | Bubbles and crosses shadow boundaries only when valid Apply changes the committed channels. Its immutable detail combines the new committed channels and their calculated summary. |

The host may listen and store a reading in its own application. Programmatic property writes, cap changes, Cancel, and unchanged Apply do not emit a commit.

## Bounds and verification

Host values accept finite numbers only. Values are rounded to integers and clamped to 0–100 per channel and 0–400 for cap. Malformed channels default to zero; malformed cap values default to 280. In contrast, native fields expose incomplete or out-of-range entries as invalid before committing instead of silently clamping them.

Pure helpers `normalizeInkChannels`, `normalizeInkCap` and `summarizeInkCoverage` import without a DOM. Run `node --test components/ink-limit-card/test/*.test.js` from the repository root. Open the demo via a local static server to exercise the native fields, the meter, cancel/apply, reachability on a narrow screen, and reduced motion. There is no idle animation.

Original component code and artwork are licensed under [MIT](LICENSE).
