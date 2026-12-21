---
title: Improve mobile responsiveness
labels: good first issue, help wanted
---

## What needs doing

Try SigmaMath on a narrow phone screen (around 360px wide) and on a tablet, and fix layout problems you find. Things worth checking:

- Long equations in the question plate and worked steps should scroll sideways instead of pushing the card off screen.
- The sidebar should open and close smoothly and close when a topic is picked.
- Buttons in the question actions and mark panel should wrap nicely and not overflow.
- The calculator popup should fit the screen and be easy to close.
- Small text and tap targets should be big enough to read and tap.
- The footer and home page cards should stack cleanly.

You can test with your browser's device toolbar, or simply resize the window.

## Why it improves SigmaMath

Many students revise on their phones on the bus or at break. If a page is awkward on a small screen, they stop using it. Small CSS fixes here make a big difference to a lot of users.

## Files likely involved

- `assets/styles.css` (most of the work is media queries near the bottom)
- `index.html` (layout containers if something needs a wrapper)
- `assets/app.js` (only if a menu or popup behaviour needs a small change)

## Expected result

- A list or screenshots of the problems you found.
- CSS changes that fix them without breaking the desktop layout.
- Checked at a few widths: 360px, 480px, 760px and 1280px.
- No horizontal page scroll at phone width.

## Beginner help

This is a good first issue if you know a little CSS. Open the browser dev tools, pick a phone size, and go through the main views: Home, a topic, Review list, Test maker, Progress and Problem solving. Small, focused pull requests are welcome.
