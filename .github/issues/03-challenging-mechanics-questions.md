---
title: Add more challenging mechanics questions
labels: help wanted, new feature
---

## What needs doing

Challenge level questions in Mechanics are a bit limited. Add new harder question types in `assets/topics-mechanics.js`. Some ideas:

- A projectile launched from a height, asking for the time of flight and horizontal range.
- Two connected particles where one hangs and one sits on a rough table.
- A moments question with a non uniform beam or a person standing on a plank.
- A work, energy and power question with resistance on a slope.

Pick one idea that you know well. Keep numbers clean enough for a calculator question and make the rounding clear in the prompt.

## Why it improves SigmaMath

Many students find the Challenge level too easy or too repetitive in Mechanics. Harder, more realistic questions help them prepare for later exam questions that combine ideas. This is a great task for a maths enthusiast who wants to contribute questions rather than interface code.

## Files likely involved

- `assets/topics-mechanics.js`
- `assets/engine.js` (hints and formulas if you add a formula that is not listed yet)

## Expected result

- At least one new Challenge level branch or question type in a mechanics generator.
- A clear prompt, an exact or sensibly rounded answer, and a full worked solution built from the same values.
- No question that gives an impossible result such as negative time, negative mass or a negative square root in the working.
- A check with many seeds at level 3 that nothing throws and the answers make sense.

## Beginner help

Look at an existing level 3 branch in the same file and follow its style. The mechanics file uses `U.step` and `U.q` (often aliased as `mk` and `step`). Run the check script in `CONTRIBUTING.md` after your change.
