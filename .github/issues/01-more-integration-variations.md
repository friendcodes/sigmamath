---
title: Add more question variations to integration
labels: good first issue, help wanted, new feature
---

## What needs doing

The integration topics in `assets/topics-calculus.js` have a few question types each. Add one or two new question variations. Good ones to start with:

- An indefinite integral of a sum of powers, for example `∫(3x² + 4/x²) dx`, at Warm up level.
- A definite integral where the answer is a fraction, at Standard level.
- A substitution question with a simple linear inner function, for example `∫(2x + 1)⁴ dx`, at Standard level.

You do not need to add all of these. One small, well tested variation is a great pull request.

## Why it improves SigmaMath

Students keep seeing the same few questions when they practise a topic. More variations means less chance of memorising one question, and it makes revision feel fresher. It also gives you a great first look at how generators work.

## Files likely involved

- `assets/topics-calculus.js` (the integration generators)
- `assets/engine.js` (only if you want to add a formula or change a hint)

You may find `assets/core.js` useful for exact fractions such as `rat` and `ratTex`.

## Expected result

- A new branch inside an existing generator, or a small new helper, for the extra variation.
- The question works at the right difficulty level and gives a clear answer with full worked steps.
- Many seeds produce valid questions with no errors (the check script in `CONTRIBUTING.md` helps here).
- The answer and every worked step agree with each other.

## Beginner help

Read the "How to add a new question generator" section of `CONTRIBUTING.md`. Start by copying a nearby branch in the same file and changing the maths. Ask on the issue if anything is unclear.
