---
title: Add more problem solving templates
labels: help wanted, new feature
---

## What needs doing

The linked problem format in `assets/problem.js` has six templates. Each one creates part (a), then uses its result in part (b). Add more templates, for example:

- Differentiation then stationary points: part (a) finds `dy/dx`, part (b) solves `dy/dx = 0` and classifies the point.
- Binomial expansion then an approximation: part (a) expands, part (b) substitutes a small value.
- Normal distribution then probability: part (a) standardises a value, part (b) finds a probability or uses the tables.
- Logs then a linear model: part (a) takes logs, part (b) finds a constant.

Each template is a function in the `LINKED` array. Follow the shape of the existing ones: use the shared seeded `r`, call `makeQ` for each part, and return `{ a, b, lead }`. Return `null` if a random draw cannot make a valid problem so the picker can try again.

## Why it improves SigmaMath

Problem solving questions test whether students can join ideas together, which is closer to real exam questions. More templates mean the format stays fresh and covers more of the course. This is a good task for someone who enjoys making up joined up maths questions.

## Files likely involved

- `assets/problem.js`
- `assets/engine.js` (only if a new topic or hint is needed)

## Expected result

- One or more new templates in the `LINKED` array.
- Part (b) clearly uses the answer from part (a).
- Both parts include prompts, answers and worked steps, all consistent.
- The problem generates many times in a row with no errors and no missing values.
- A short note in your pull request showing a sample generated problem.

## Beginner help

Read through the existing templates in `assets/problem.js`. Copy the nearest one and swap the maths. Use `U.rat`, `U.ratTex` and `U.ratAdd` for exact fractions, and `U.fmt` or `U.sig` for rounded decimals. Open the Problem solving page, choose Linked problem and press New problem a few times to test.
