# Proof Signoff

An inspection slip for a local print-proof review. Check independently labelled requirements, then deliberately confirm the current marks together. It is not a signature, authorization, or compliance statement.

## Contents

- [Installation](#installation)
- [Configure an inspection](#configure-an-inspection)
- [Review, cancel, and reset](#review-cancel-and-reset)
- [Snapshots and event contract](#snapshots-and-event-contract)
- [Validation and testing](#validation-and-testing)

## Installation

Install the scoped package from GitHub Packages. Keep credentials outside the repository.

```sh
npm config set @brajesh31-dev:registry https://npm.pkg.github.com
npm install @brajesh31-dev/proof-signoff
```

Load the bare import through a bundler or import map. To serve it without build tools, download the released standalone `index.js` and use a relative module import.

## Configure an inspection

```html
<pw-proof-signoff id="review"></pw-proof-signoff>
<script type="module">
  import '@brajesh31-dev/proof-signoff';
  const review = document.querySelector('#review');
  review.checkpoints = [
    { id: 'registration', label: 'Registration aligned', required: true },
    { id: 'trim', label: 'Trim guides reviewed', required: true },
    { id: 'ink', label: 'Ink coverage noted' }
  ];
  review.addEventListener('proofsignoffchange', ({ detail }) => {
    // Use this local snapshot in a host-controlled review history if desired.
    console.log(detail.action, detail.value);
  });
</script>
```

Checkpoint IDs should be stable and unique. The component considers the first 12 entries, trims IDs and labels, ignores records with missing IDs/labels, and retains the first valid occurrence of each ID. Only `required: true` creates a required checkpoint. Labels are rendered as text.

## Review, cancel, and reset

Tab to a checkpoint and press Space, or tap it. The running count and unmet required labels are shown in the status. **Sign off proof** is available when at least one checkpoint exists and none of the required ones is missing. An unchanged earlier signoff cannot be submitted twice. Optional marks may remain unchecked.

After signoff, its coupon shows the committed labels. Further toggles update only the draft. **Cancel preview** or Escape restores the signed checkpoint selection, or clears the draft if nothing was signed. **Reset inspection** clears the draft and signoff; it emits a reset event only if a committed snapshot actually existed.

There is no date, name, signature or certification collected. No network activity or persistent storage occurs.

## Snapshots and event contract

| API | Contract |
| --- | --- |
| `checkpoints` | Host list of literal `{ id, label, required? }` entries. Setting a new schema clears all local marks and prior signoff without dispatching an event. |
| `checked` | Defensive copy of draft marked IDs. Setting accepts valid IDs, reordered by schema. |
| `preview` | Frozen current `{ checked, missingRequired, total }` snapshot, including frozen arrays. |
| `value` | Same shape as preview for the most recent committed signoff, or `null`. It does not update in response to draft edits. |
| `proofsignoffchange` | Bubbles and crosses shadow boundaries on successful changed signoff or clearing an existing signoff. Frozen `{ action, value }` detail; action is `signoff` or `reset`. |

The component does not assert that the conditions are true or verify who ticked them. The host is responsible for authorizing, storing or clearing any real inspection result.

## Validation and testing

The module exports `normalizeProofCheckpoints` and `summarizeProofSignoff` for deterministic standalone tests without a browser. Run `node --test components/proof-signoff/test/*.test.js` from the repository root. Serve the gallery demo to check keyboard and touch controls, required and optional marking, cancel/undo of drafts, and the no-motion alternative. There are no continuous effects; reduced motion skips the short signoff coupon settle.

Original component and art are licensed under the [MIT License](LICENSE).
