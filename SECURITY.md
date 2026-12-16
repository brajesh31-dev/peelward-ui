# Security

## Contents

- [Report privately](#report-privately)
- [Security boundary](#security-boundary)
- [Release review](#release-review)

## Report privately

Use GitHub's private vulnerability reporting if it is enabled in the repository's Security tab. If it is unavailable, request a private contact route from the maintainer without disclosing the vulnerability publicly. Do not attach a confidential proof or credential to a public issue or pull request. If a secret was exposed, rotate it through the system that issued it rather than waiting for a repository change.

A useful private report identifies the affected route or archive version, browser, minimum reproduction, and observed impact. Use sample data where possible. Do not test against installations or accounts you do not control.

## Security boundary

Lift Register is local interaction state. Its DOM events are not authenticated assertions and must not directly confer approval or authority in another system. A host must validate any record, user permission, storage action, or network action independently. Keep untrusted data as text in status or identifiers and do not inject proof metadata as arbitrary HTML. See [Privacy](docs/PRIVACY.md).

## Release review

Check the source scope and candidate workflow results for CodeQL, secret and malware scanning, and dependency review or Dependabot as configured. Keep native evidence tied to the candidate revision, and report checks that could not run. Release packages contain only intentionally shipped files and should be installed independently from their checksummed archive before a public installation claim. Use the [release guide](docs/RELEASE.md).
