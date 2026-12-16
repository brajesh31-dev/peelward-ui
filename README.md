<div align="center">

# Peelward UI

**Print-room interactions for browser interfaces.** Lift a seal, align it with a proof, and commit an action that has a clear beginning, a defined destination, and a way back.

[**Try the lift register ↗**](https://brajesh31-dev.github.io/peelward-ui/components/lift-register/demo.html) · [Browse the gallery](https://brajesh31-dev.github.io/peelward-ui/) · [Read the component API](components/lift-register/README.md)

<img src="art/peelward-cover.svg" width="900" alt="Lavender inspection seal set against a warm paper register and clay-toned press board">

</div>

Peelward is a small collection of browser-native Web Components. Its first study, **Lift Register**, practices a noncritical editorial handoff: the inspector transfers one seal from a release liner to a matching proof. The interaction is tactile, but marking a proof never depends on dragging. Buttons perform the same transfer.

## Contents

- [🪪 Explore Lift Register](#explore-lift-register)
- [🎯 Explore Registration Dial](#explore-registration-dial)
- [📐 Explore Trim Gauge](#explore-trim-gauge)
- [🖋️ Explore Ink Limit Card](#explore-ink-limit-card)
- [🗂️ Explore Proof Signoff](#explore-proof-signoff)
- [📄 Explore Paper Stock Folio](#explore-paper-stock-folio)
- [📖 Explore Signature Map](#explore-signature-map)
- [🗃️ Explore Ink Pass Order](#explore-ink-pass-order)
- [🔄 Explore Proof Flip](#explore-proof-flip)
- [🧾 Explore Job Ticket](#explore-job-ticket)
- [📦 Use it in your project](#use-it-in-your-project)
- [⌨️ Input and accessibility](#input-and-accessibility)
- [🧭 Architecture](#architecture)
- [🔍 Verify the interaction](#verify-the-interaction)
- [📚 Documentation and support](#documentation-and-support)
- [⚖️ License and artwork](#license-and-artwork)

## Explore Lift Register

<img src="art/lift-register-plate.svg" width="650" alt="Settled Lift Register study: empty liner at left, lavender inspection seal placed inside matching proof marks at right">

**Fixture:** P-042, one paper proof and its matching matte-film seal. A successful transfer leaves the liner empty and records the seal as placed inside the proof register. An incomplete transfer leaves the prior committed state intact. Use Undo or Reset to practice the other path.

| Need | Method | What it leaves behind |
| --- | --- | --- |
| Learn the gesture | [Try the live demo](https://brajesh31-dev.github.io/peelward-ui/components/lift-register/demo.html) | A local demonstration of seal placement. |
| Build a similar proofing step | [Read the Lift Register API](components/lift-register/README.md) | A component value an application can listen to, label, or store. |
| Review the implementation | [Open the source module](components/lift-register/index.js) | One custom element with a demo outside its package runtime. |
| Record a formal approval | Use your existing authenticated workflow, not this demo. | A production record must come from your app, with the appropriate identity and audit policy. |

Use a regular button for routine or frequent confirmations. Use a persistent task list if the user needs to see many outstanding approvals. The register makes sense when the transfer itself helps explain which item is being checked.

## Explore Registration Dial

[Try Registration Dial](https://brajesh31-dev.github.io/peelward-ui/components/registration-dial/demo.html) · [Read its component API](components/registration-dial/README.md)

Registration Dial is a separate control for aligning two printed ink layers instead of transferring an inspection seal. It displays fixed reference marks and a provisional overprint, lets the operator enter signed horizontal and vertical offsets, and only accepts them when **Apply alignment** is used. Cancel restores the last applied position; resetting to zero returns to the registered origin. The component does not change a printer or write a document.

## Explore Trim Gauge

[Try Trim Gauge](https://brajesh31-dev.github.io/peelward-ui/components/trim-gauge/demo.html) · [Read its component API](components/trim-gauge/README.md)

Trim Gauge inspects safe margins, rather than moving a plate or sealing a proof. Pass marked positions as percentages in a normalized artwork box. A point on the guide is included in the safe area. The visible count and marker list explain what the current preview would flag. Applying a margin updates the local judgment only: it does not physically trim artwork, modify files, or certify a design.

## Explore Ink Limit Card

[Try Ink Limit Card](https://brajesh31-dev.github.io/peelward-ui/components/ink-limit-card/demo.html) · [Read its component API](components/ink-limit-card/README.md)

Ink Limit Card compares a sum of four integer channel percentages against a cap supplied by the host. Above the cap is information, not an automatic block or a recommendation about what a press can handle. Adjust a draft, compare the total and difference, then explicitly Apply or Cancel. The little strips illustrate the contributions to the total; they do not predict printed color.

## Explore Proof Signoff

[Try Proof Signoff](https://brajesh31-dev.github.io/peelward-ui/components/proof-signoff/demo.html) · [Read its component API](components/proof-signoff/README.md)

Proof Signoff collects several review findings into one local decision. The host supplies which checkpoints are required. Each checkbox edits the draft, while **Sign off proof** saves a separate snapshot only once the required checks are marked. Optional checks never hold up a signoff. Unlike Lift Register, this is an inspection checklist, not the transfer of a single mark. The snapshot does not identify the inspector or prove formal approval.

## Explore Paper Stock Folio

[Try Paper Stock Folio](https://brajesh31-dev.github.io/peelward-ui/components/paper-stock-folio/demo.html) · [Read its component API](components/paper-stock-folio/README.md)

Paper Stock Folio is a specimen chooser. The host labels each paper and supplies its weight and finish. Use the native radio group to inspect a stock, then **Apply stock** to set it or **Cancel preview** to return to the saved choice. The simulated textures help distinguish choices; they are not calibrated color samples.

## Explore Signature Map

[Try Signature Map](https://brajesh31-dev.github.io/peelward-ui/components/signature-map/demo.html) · [Read its component API](components/signature-map/README.md)

Signature Map lays out one nested, saddle-stitched booklet, padding the page count to whole four-panel sheets. Inspect a sheet from either side to see both page numbers and explicit blanks. Binding direction switches which panel appears left or right. The map does not control duplex flip, paper feed, creep compensation, or any printer setting. It is a planning diagram, not a print command.

## Explore Ink Pass Order

[Try Ink Pass Order](https://brajesh31-dev.github.io/peelward-ui/components/ink-pass-order/demo.html) · [Read its component API](components/ink-pass-order/README.md)

Ink Pass Order charts the intended order of a set of named passes. Move a pass up or down through the list and see its neighboring layers change. Once the sequence looks right, **Apply order** saves the ordered IDs locally. It does not schedule a machine or recommend a production ink order.

## Explore Proof Flip

[Try Proof Flip](https://brajesh31-dev.github.io/peelward-ui/components/proof-flip/demo.html) · [Read its component API](components/proof-flip/README.md)

Proof Flip compares both sides of the same composed sheet. Choose a landmark and turn around the vertical or horizontal axis. The panel labels and numeric coordinates explain the reflection without making the turning animation essential. This is a geometric comparison, not a prediction of a printer's duplex feed or output.

## Explore Job Ticket

[Try Job Ticket](https://brajesh31-dev.github.io/peelward-ui/components/job-ticket/demo.html) · [Read its component API](components/job-ticket/README.md)

Job Ticket gathers four fields into one local handoff slip. Preview the current valid ticket without writing it, or download the same contents as plain text. No job is submitted, and nothing is uploaded or stored by the element. A production application can listen for the download request without treating it as an order, approval, or proof that a browser saved the file.

## Use it in your project

| Route | Status | Use |
| --- | --- | --- |
| Browser module | Available from the source tree; the gallery offers a standalone JavaScript download. | Copy `components/lift-register/index.js` as `lift-register.js`, then serve it alongside your page. |
| GitHub Pages | The gallery and demo links use the canonical project URLs above. | Use them for interactive examples, not as proof that a package is released. |
| GitHub Packages | Verified `@brajesh31-dev/lift-register@1.0.0`. | Configure the scoped GitHub registry below. |
| GitHub Release | [Lift Register v1.0.0](https://github.com/brajesh31-dev/peelward-ui/releases/tag/lift-register-v1.0.0) includes a checksummed tarball. | Download and verify it, then use `npm install ./brajesh31-dev-lift-register-1.0.0.tgz` if you prefer no registry configuration. |

For the GitHub Packages route, point only this scope at GitHub. If your registry client needs credentials, configure them separately and never commit them.

```ini
@brajesh31-dev:registry=https://npm.pkg.github.com
```

```sh
npm install @brajesh31-dev/lift-register@1.0.0
npm install @brajesh31-dev/registration-dial@1.0.0
npm install @brajesh31-dev/trim-gauge@1.0.0
npm install @brajesh31-dev/ink-limit-card@1.0.0
npm install @brajesh31-dev/proof-signoff@1.0.0
npm install @brajesh31-dev/paper-stock-folio@1.0.0
npm install @brajesh31-dev/signature-map@1.0.0
npm install @brajesh31-dev/ink-pass-order@1.0.0
npm install @brajesh31-dev/proof-flip@1.0.0
npm install @brajesh31-dev/job-ticket@1.0.0
```

### Verified distribution

| Component | GitHub Packages | Standalone release |
| --- | --- | --- |
| Lift Register | [Package 1.0.0](https://github.com/brajesh31-dev/peelward-ui/pkgs/npm/lift-register) | [Archive and checksum](https://github.com/brajesh31-dev/peelward-ui/releases/tag/lift-register-v1.0.0) |
| Registration Dial | [Package 1.0.0](https://github.com/brajesh31-dev/peelward-ui/pkgs/npm/registration-dial) | [Archive and checksum](https://github.com/brajesh31-dev/peelward-ui/releases/tag/registration-dial-v1.0.0) |
| Trim Gauge | [Package 1.0.0](https://github.com/brajesh31-dev/peelward-ui/pkgs/npm/trim-gauge) | [Archive and checksum](https://github.com/brajesh31-dev/peelward-ui/releases/tag/trim-gauge-v1.0.0) |
| Ink Limit Card | [Package 1.0.0](https://github.com/brajesh31-dev/peelward-ui/pkgs/npm/ink-limit-card) | [Archive and checksum](https://github.com/brajesh31-dev/peelward-ui/releases/tag/ink-limit-card-v1.0.0) |
| Proof Signoff | [Package 1.0.0](https://github.com/brajesh31-dev/peelward-ui/pkgs/npm/proof-signoff) | [Archive and checksum](https://github.com/brajesh31-dev/peelward-ui/releases/tag/proof-signoff-v1.0.0) |
| Paper Stock Folio | [Package 1.0.0](https://github.com/brajesh31-dev/peelward-ui/pkgs/npm/paper-stock-folio) | [Archive and checksum](https://github.com/brajesh31-dev/peelward-ui/releases/tag/paper-stock-folio-v1.0.0) |
| Signature Map | [Package 1.0.0](https://github.com/brajesh31-dev/peelward-ui/pkgs/npm/signature-map) | [Archive and checksum](https://github.com/brajesh31-dev/peelward-ui/releases/tag/signature-map-v1.0.0) |
| Ink Pass Order | [Package 1.0.0](https://github.com/brajesh31-dev/peelward-ui/pkgs/npm/ink-pass-order) | [Archive and checksum](https://github.com/brajesh31-dev/peelward-ui/releases/tag/ink-pass-order-v1.0.0) |
| Proof Flip | [Package 1.0.0](https://github.com/brajesh31-dev/peelward-ui/pkgs/npm/proof-flip) | [Archive and checksum](https://github.com/brajesh31-dev/peelward-ui/releases/tag/proof-flip-v1.0.0) |
| Job Ticket | [Package 1.0.0](https://github.com/brajesh31-dev/peelward-ui/pkgs/npm/job-ticket) | [Archive and checksum](https://github.com/brajesh31-dev/peelward-ui/releases/tag/job-ticket-v1.0.0) |

These are GitHub Packages, not public npm registry releases. For a complete new project, open the [repository](https://github.com/brajesh31-dev/peelward-ui), choose **Use this template**, and follow the [starter guide](TEMPLATE.md). For a fixed version, select a starter archive from [GitHub Releases](https://github.com/brajesh31-dev/peelward-ui/releases).

### A minimal integration

Load the module once and give the seal a stable application-facing identifier. Serve the page over HTTP rather than opening the HTML as a local file.

```html
<figure>
  <pw-lift-register id="proof-register"></pw-lift-register>
  <figcaption>Inspection sheet P-042 · editorial proof</figcaption>
</figure>

<script type="module">
  import "./lift-register.js";

  const register = document.querySelector("#proof-register");
  register.sealId = "P-042";

  register.addEventListener("liftregisterchange", ({ detail }) => {
    const { sealId, state, action, source } = detail;
    console.log(sealId, state, action, source);
    // Persist or undo the actual approval in your own application, if needed.
  });
</script>
```

| API | Meaning |
| --- | --- |
| `sealId` | Seal identifier; defaults to `P-042`. |
| `state` | Committed state: `available` or `placed`. A preview does not become a new public state. |
| `value` | The committed pair, `{ sealId, state }`. |
| `liftregisterchange` | Emits the committed change as `{ sealId, state, action, source }`. |
| `action` | `place`, `undo`, or `reset`. |
| `source` | `pointer` for a direct transfer; `button` for the native control path. |

See the [integration guide](docs/INTEGRATION.md) for host application boundaries. The module is presentation and local interaction state, not authorization. A backend or host application must decide what this seal means and whether a state change should persist.

## Input and accessibility

| Input or preference | Equivalent action |
| --- | --- |
| Mouse or touch | Lift the seal from the liner and move it to the proof. Release over the target to place it; a missed or cancelled transfer does not approve the proof. |
| Keyboard or switch | Reach the native Lift and Place buttons by focus and activate them without dragging. Use Undo or Reset to return the seal. |
| Reduced motion | Use the same inputs and read the same committed state without relying on the peel, travel, or settlement animation. |
| Color or contrast changes | Identify the liner and the checked proof by labels and state, not by the lavender film or ochre mark alone. |

Keep the controls reachable in the page’s reading order. Do not hide them behind artwork or make the current state apparent only after an animation plays. In a real application, make text naming the proof available outside the register as well.

## Architecture

```mermaid
flowchart LR
    P["Pointer lift and move"] --> V["Provisional seal pose"]
    B["Lift or Place control"] --> C{"Commit a transfer?"}
    V --> C
    C -->|"Valid placement"| S["Committed state: placed"]
    C -->|"Miss or cancellation"| A["Keep the last committed state"]
    U["Undo or Reset control"] --> R["Committed state: available"]
    S --> E["liftregisterchange"]
    R --> E
    E --> H["Host application integration"]
```

- **Runtime**: [one browser module](components/lift-register/index.js) owns the register and its provisional and committed state.
- **Fixture**: [the separate demo document](components/lift-register/demo.html) demonstrates P-042, with no need to import the gallery into your app.
- **Gallery and artwork**: [the gallery document](index.html), [its stylesheet](studio.css), and [the original cover](art/peelward-cover.svg) are publishing surfaces, not runtime dependencies.

## Verify the interaction

| Scenario | What to observe |
| --- | --- |
| Place the seal on its matching proof | One committed `place` is reported and the state becomes `placed`. |
| Miss the destination or cancel mid-gesture | The committed state is unchanged. No placement event is reported. |
| Lift and Place without a pointer | Button-based placement reaches the same state, with `source: "button"`. |
| Undo, then place again | Undo returns the seal to `available`; a subsequent valid transfer still works. |
| Enable reduced motion or narrow the viewport | The labels and native action path remain available. |

The live gallery, repository source, and distributable artifact are distinct. Before calling a release verified, check the exact source revision, the hosted demo, the downloadable artifact and its checksum, and an install in a clean consumer project.

## Documentation and support

| Need | Start here |
| --- | --- |
| Component-specific attributes and events | [Lift Register API guide](components/lift-register/README.md) |
| See the fixture in action | [Lift Register demo](components/lift-register/demo.html) |
| Compare the illustrated states | [Settled P-042 plate](art/lift-register-plate.svg) |
| Read the interaction model | [Architecture](docs/ARCHITECTURE.md) · [Integration](docs/INTEGRATION.md) |
| Review keyboard, motion, and paint behavior | [Accessibility](docs/ACCESSIBILITY.md) · [Performance](docs/PERFORMANCE.md) |
| Supported input and browser evidence | [Browser support](docs/BROWSER_SUPPORT.md) |
| Reproduce a failure | [Testing guide](docs/TESTING.md) · [Project issues](https://github.com/brajesh31-dev/peelward-ui/issues) |
| Review data handling and report security concerns | [Privacy](docs/PRIVACY.md) · [Security policy](SECURITY.md) |
| Ship a package or start from the source | [Release guide](docs/RELEASE.md) · [Template guide](TEMPLATE.md) |
| Contribute, ask a question, or find the maintainers | [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Maintainers](MAINTAINERS.md) |

When reporting a problem, include the demo URL or source revision, viewport, browser, input method, reduced-motion preference, and the shortest sequence that reproduces it. Label a visual mismatch separately from a wrong committed state or event.

## License and artwork

Original Peelward UI code is distributed under the [MIT License](LICENSE). Covers and proof plates in this repository were created for Peelward UI. The folio graphics illustrate the demo and are not needed when a consumer imports the component module.

Made by [Brajesh Kumar](https://github.com/brajesh31-dev) · `brajesh31` / `brajesh31-dev`
