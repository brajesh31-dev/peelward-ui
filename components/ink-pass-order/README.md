# Ink Pass Order

Arrange the sequence of named printing passes on a tactile local planning rail. It does not recommend a production sequence, send commands to hardware, or configure a machine.

## Contents

- [Installation](#installation)
- [Set up a pass rail](#set-up-a-pass-rail)
- [Move, cancel, apply](#move-cancel-apply)
- [State and events](#state-and-events)
- [Limits and verification](#limits-and-verification)

## Installation

Install the scoped package from GitHub Packages. Keep authentication material in the host's trusted configuration, not checked into source.

```sh
npm config set @brajesh31-dev:registry https://npm.pkg.github.com
npm install @brajesh31-dev/ink-pass-order
```

Resolve the package through a bundler or import map. For a standalone site, download the released `index.js`, serve it next to your application, and use a relative browser module import.

## Set up a pass rail

```html
<pw-ink-pass-order id="passes"></pw-ink-pass-order>
<script type="module">
  import '@brajesh31-dev/ink-pass-order';
  const rail = document.querySelector('#passes');
  rail.passes = [
    { id: 'base', label: 'Base tint', ink: 'ochre' },
    { id: 'detail', label: 'Detail plate', ink: 'teal' },
    { id: 'linework', label: 'Key linework', ink: 'charcoal' }
  ];
  rail.order = ['base', 'detail', 'linework'];
  rail.addEventListener('inkpassorderchange', ({ detail }) => {
    console.log('Applied order:', detail.order);
  });
</script>
```

Use stable IDs and distinguishable labels in the context of your job. Ink is a visual label: `teal`, `plum`, `ochre`, `charcoal`, or `rust`. It does not change the underlying plan semantics.

## Move, cancel, apply

- Use the adjacent **Up** and **Down** buttons. Their accessible names identify the affected pass; the list and status report the resulting position as text.
- The move buttons work with keyboard and touch, and no dragging is required. A button at the first or last position remains focusable but exposes its unavailable direction. Focus stays on the control for the moved pass.
- The slips travel to their new positions when motion is allowed. Reduced motion updates the positions immediately.
- Move changes only the draft meanwhile. **Apply order** commits. **Cancel preview** or Escape while the component has focus restores the applied order.

## State and events

| API | Meaning |
|---|---|
| `passes` | Source records `{ id, label, ink? }`. Setting preserves surviving applied IDs in order, appends new IDs and discards any old draft. |
| `order` | Applied IDs. Setting removes unknown and duplicate IDs, then appends any missing passes in host order. |
| `value` | Frozen applied array of stable IDs. |
| `preview` | Frozen array of the current draft order. |
| `inkpassorderchange` | Bubbling, composed event on changed Apply only. Frozen detail `{ order }` with the frozen applied array. |

Moves, Cancel and host property writes do not send a commit event. A host can use the applied order for its own local planning; printing decisions and controls stay outside this component.

## Limits and verification

The first 16 entries are considered; entries lacking ID or label are skipped and the first valid stable ID wins. Values render as text and unknown ink names fall back to charcoal. The pure functions `normalizeInkPasses`, `resolveInkPassOrder`, and `moveInkPass` are usable without a browser. No requests, background loop, file access or persistence occurs.

Run `node --test components/ink-pass-order/test/*.test.js` from the repository root and serve the demo locally to check native controls, edge handling, Apply and reduced motion.

Original component and illustrations are licensed under [MIT](LICENSE).
