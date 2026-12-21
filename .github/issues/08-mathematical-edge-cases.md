---
title: Review mathematical edge cases in existing generators
labels: help wanted, bug, good first issue
---

## What needs doing

Random generators can land on awkward values. Go through one or two topics and look for edge cases that break the question or make it silly. Examples to look out for:

- A denominator that becomes zero.
- A quadratic with no real roots when the question asks for roots, or a repeated root when it asks for two.
- A probability or count that goes above 1 or below 0.
- Negative lengths, times, speeds or masses.
- An angle that falls outside the stated range or a trig equation with missing solutions.
- Fractions that cancel to a value the question does not expect, or a decimal that rounds to 0.
- Very large or very ugly numbers that should have been avoided by a retry loop.

Use the check script in `CONTRIBUTING.md` with a high seed count, then print any suspicious questions. Fix the generator with a retry loop, a different random range or a guard that returns `null` when the draw is bad.

## Why it improves SigmaMath

Edge case questions confuse students and make the site look unreliable. They are also hard to find by hand because they depend on the random seed. Fixing a class of edge cases in one generator improves hundreds of future questions. This is a good first issue for someone who likes spotting patterns in numbers.

## Files likely involved

- `assets/topics-algebra.js`
- `assets/topics-calculus.js`
- `assets/topics-stats.js`
- `assets/topics-mechanics.js`
- `assets/lds.js`
- `assets/legacy.js`

## Expected result

- A short note on the issue describing the edge cases you found (topic, level, seed, question code and the bad values).
- Pull requests that fix them, with the seed in the description.
- After the fix, generation still works and the question is sensible for that seed.
- No question changes for other seeds unless needed to fix the bug.

## Beginner help

Pick one topic you know well and one difficulty level first. Run the generator over a few hundred seeds and print the answers. You do not need to read every worked step to start; looking for impossible values like negative time or probability above 1 is a quick way to find bugs.
