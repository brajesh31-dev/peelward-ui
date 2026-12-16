# Job Ticket

Author a small local print-job handoff, preview the actual text, and request a deterministic plain-text download. No data is sent or stored by the component.

## Contents

- [Install](#install)
- [Start a ticket](#start-a-ticket)
- [Preview and download](#preview-and-download)
- [Fields and export format](#fields-and-export-format)
- [State and event](#state-and-event)
- [Verification](#verification)

## Install

Install the scoped release through GitHub Packages with your normal authorized registry access. Credentials belong outside the repository.

```sh
npm config set @brajesh31-dev:registry https://npm.pkg.github.com
npm install @brajesh31-dev/job-ticket
```

Use your bundler or an import map with the bare package import. For a static site, host the released standalone `index.js` and import it by relative URL.

## Start a ticket

```html
<pw-job-ticket id="handoff"></pw-job-ticket>
<script type="module">
  import '@brajesh31-dev/job-ticket';
  const handoff = document.querySelector('#handoff');
  handoff.ticket = {
    id: 'PW-042',
    title: 'Headland trail cards',
    copies: 120,
    stock: 'Cotton Rag'
  };
  handoff.addEventListener('jobticketdownload', ({ detail }) => {
    console.log('Browser download requested:', detail.filename);
  });
</script>
```

## Preview and download

Enter the four bounded fields with the labelled native controls. **Preview ticket** opens or hides the receipt; Escape hides an open receipt. You can preview while editing. Invalid or incomplete fields show a visible explanation and do not allow a download. **Download ticket** requests a browser save using a temporary in-memory text Blob. Its URL is revoked shortly after the request. Browser or embed rules still decide whether a file is actually saved; the component does not observe completion. Where Blob downloads are unavailable, the disclosure still provides selectable plain text for manual copying.

The receipt releases briefly on disclosure. Reduced motion shows it immediately without animation. Tab, Enter, Space, and native touch activation remain available.

## Fields and export format

| Field | Validation |
| --- | --- |
| Job ID | 1–32 ASCII letters, digits, hyphens, or underscores; starts with an ASCII letter or digit. Trimmed and written in uppercase in the ticket. |
| Job title | Nonempty text up to 120 code units. |
| Copies | Whole number from 1 to 9999. |
| Paper stock | Nonempty text up to 80 code units. |

Title and stock collapse whitespace and remove control/format characters as separators so they cannot inject a new ticket line. Markup-like text stays literal. Valid output is UTF-8 plain text with a stable line order and final LF:

```text
PEELWARD JOB TICKET
Job ID: PW-042
Title: Headland trail cards
Copies: 120
Paper stock: Cotton Rag
```

The filename is derived only from the validated ID, e.g. `peelward-job-pw-042.txt`. Invalid data has no filename or export text.

## State and event

`ticket` accepts host-provided fields and returns the current normalized ticket, or `null` for invalid input. `value` returns the same frozen snapshot; `exportText` is the exact valid output string or an empty string. Setting host fields, editing or toggling a preview does not initiate download.

`jobticketdownload` bubbles and crosses shadow boundaries only after the browser download action is requested. Frozen detail includes `ticket`, `filename`, and exact `text`; the ticket snapshot is frozen as well. The component does not send this data off-device, but host listeners are responsible for any behavior they add.

## Verification

Run `node --test components/job-ticket/test/*.test.js` from the repository root. The pure helpers `normalizeJobTicket`, `formatJobTicket`, and `jobTicketFilename` work without browser globals. Serve the demo to verify keyboard and touch, reduced motion, and matching preview and downloaded bytes. The ticket does not schedule work or communicate with printers.

Original component and illustrations are licensed under [MIT](LICENSE).
