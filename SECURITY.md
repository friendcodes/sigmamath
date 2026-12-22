# Security Policy

## Supported Versions

SigmaMath is currently maintained on the `main` branch. Security fixes are
applied to the latest version on that branch.

| Version | Supported |
| ------- | --------- |
| `main` (latest) | :white_check_mark: |
| Older commits or unreleased snapshots | :x: |

There are no separately maintained release branches at this time.

## Reporting a Vulnerability

Please do **not** report security vulnerabilities through public GitHub issues,
discussions, pull requests or the in-site question report form. The in-site form is for problems with questions and website content, not security issues.

The preferred way to report a vulnerability is through
[GitHub's private vulnerability reporting](https://github.com/friendcodes/sigmamath/security/advisories/new),
if that option is enabled for this repository. This allows you to send the
details privately to the maintainer.

If private vulnerability reporting is unavailable, use the contact details
published on the repository owner's
[GitHub profile](https://github.com/friendcodes).

When reporting a vulnerability, please include:

- A clear description of the issue and its potential impact.
- The affected page, file, feature, or version.
- Steps to reproduce the issue, or a proof of concept where safe to provide.
- Any suggested mitigation, if you have one.

### What to expect

- You should receive an acknowledgement within **7 days**, do not use this as a guarantee, times may vary since I am a student myself, and I may have exams.
- I will investigate the report and may ask for more information as soon as possible.
- If the vulnerability is confirmed, I will work on a fix and coordinate
  disclosure with you where practical.
- If the report is declined, I will explain why and, where possible, suggest
  an appropriate alternative route for the concern.
- Please allow time for a fix to be released before sharing vulnerability
  details publicly.

Thank you for helping keep SigmaMath and its users safe.


## Security maintenance notes

The offline HTML build validation in `scripts/build-offline.mjs` uses a scanner to remove HTML `script` and `style` raw-text elements before markup filtering, rather than using a regular expression to parse those elements. The fix is present on `main`. A finding should be treated as cleared only after the corresponding CodeQL analysis has rerun and GitHub shows the alert as resolved.
