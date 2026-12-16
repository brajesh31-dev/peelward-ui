# Paper Stock Folio

Compare named paper-stock specimens by weight, finish, and a tactile on-screen illustration. One stock is applied locally while the user previews others. This is not a color or substrate simulation.

## Contents

- [Install](#install)
- [Supply stock options](#supply-stock-options)
- [Preview and apply](#preview-and-apply)
- [State and events](#state-and-events)
- [Limits and verification](#limits-and-verification)

## Install

Use the scoped GitHub Package. Store package credentials in normal user or CI environment configuration outside the repository.

```sh
npm config set @brajesh31-dev:registry https://npm.pkg.github.com
npm install @brajesh31-dev/paper-stock-folio
```

A bundler or import map resolves the package import. For a static browser install, download the standalone release `index.js`, then import it using a relative path in a module script.

## Supply stock options

```html
<pw-paper-stock-folio id="paper"></pw-paper-stock-folio>
<script type="module">
  import '@brajesh31-dev/paper-stock-folio';
  const paper = document.querySelector('#paper');
  paper.stocks = [
    { id: 'cotton', label: 'Cotton Rag', weight: 320, finish: 'Uncoated', tint: 'warm' },
    { id: 'vellum', label: 'Cloud Vellum', weight: 110, finish: 'Translucent', tint: 'cool' }
  ];
  paper.selectedId = 'cotton';
  paper.addEventListener('paperstockfoliochange', ({ detail }) => {
    console.log(detail.id, detail.stock.weight);
  });
</script>
```

Each record has a stable ID, label, integer weight in grams per square meter, and a finish label. Tint is one of three illustration styles: `warm`, `cool`, or `natural`. Optional descriptions are rendered as plain text. A tint is a visual preset, not a color measurement. The demo stocks and textures are illustrative.

## Preview and apply

Use native radio behavior: Tab reaches the checked specimen, arrow keys move between choices, and a tap selects a specimen. The specimen fan turns the new sample forward and shows its metadata. **Apply stock** confirms that preview. **Cancel preview** or Escape restores the applied stock. Both actions remain separate from moving among the specimens. On reduced-motion devices, the sample and information update immediately without a page-turn effect.

## State and events

| API | Meaning |
| --- | --- |
| `stocks` | Host option array. Getter returns copies. Replacing the list keeps the applied ID if it exists; otherwise applies the first valid option or none, without an event. |
| `selectedId` | Applied ID or `null`. Setting chooses that ID, falling back to the first valid option if not found, and clears an uncommitted preview. |
| `previewId` | The currently selected radio draft ID or `null`. |
| `value`, `preview` | Frozen copies of the applied and preview records; `null` when none. |
| `paperstockfoliochange` | Bubbling, composed event on changed Apply only. Frozen detail `{ id, stock }` with a frozen stock record. |

Preview, Escape, Cancel and host assignments do not emit a committed change.

## Limits and verification

Input processes the first 16 entries and keeps the first valid stable ID. Valid weights are whole values between 20 and 1000 gsm. Empty ID, label or finish invalidates a record, and unknown tint defaults to natural. The component has no requests, no file access, and no storage. It cannot represent opacity, accurate substrate color, physical tooth or press capability beyond the metadata supplied by a host.

The pure browser-independent `normalizePaperStocks` and `resolvePaperStock` helpers can be tested using `node --test components/paper-stock-folio/test/*.test.js`. Open the demo through a local static server to exercise keyboard radio navigation, touch, Apply and the motion alternative.

Original component and artwork are available under [MIT](LICENSE).
