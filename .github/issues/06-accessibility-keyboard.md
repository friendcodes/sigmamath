---
title: Improve accessibility and keyboard navigation
labels: good first issue, help wanted
---

## What needs doing

Audit the site with a keyboard and a screen reader (or the accessibility tools in browser dev tools) and fix the gaps. Starting points:

- Check that every button, chip, input and link can be reached with Tab in a sensible order.
- Check focus is visible everywhere, including inside the sidebar, calculator popup and topic picker.
- Make sure the calculator popup keeps focus inside it while open and returns focus to the button that opened it (Tab trapping was recently added, so please test it).
- Check headings go in a sensible order on each view.
- Make sure icon only buttons have clear `aria-label` text.
- Check colour contrast in both light and dark themes.
- Make sure status messages (answer checked, marked right, loading) are announced with an appropriate live region.
- Check that keyboard shortcuts do not fire while typing in the answer box or a select.

## Why it improves SigmaMath

Not everyone can use a mouse. Students with visual impairments, motor difficulties or dyslexia rely on keyboard navigation, clear focus and good contrast. Better accessibility also makes the site easier to use for everyone.

## Files likely involved

- `index.html`
- `assets/app.js`
- `assets/styles.css`

## Expected result

- A short list of the issues found.
- Small focused fixes, with a note on how each one was tested.
- Tab order and focus behaviour checked on Home, a practice question, the calculator popup, Review list and the test builder.
- No regressions to mouse or touch use.

## Beginner help

This is a good first issue for someone who wants to learn accessibility. You can start with one view only, for example the practice question card. Open the issue to ask for help testing with a screen reader. You do not need to fix everything in one pull request.
