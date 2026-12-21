---
title: Review the accuracy of worked solutions
labels: help wanted, bug, good first issue
---

## What needs doing

Worked solutions are written by hand in the topic generators. Some of them will have small mistakes: a wrong sign in a step, a rounded value shown too early, a missing `+ c`, a label that does not match the line below, or a final step that does not reach the stated answer.

Pick one topic and check about 20 questions by hand across the three difficulty levels. You can use the question code on each card to record what you found. You do not need to review the whole site at once. One topic per pull request is perfect.

A simple checklist per question:

- Does the prompt give all the values needed to solve it?
- Does each step follow from the one above?
- Does the last step reach the answer shown?
- Are units and rounding handled as the question asks?

## Why it improves SigmaMath

SigmaMath is a revision site, so students trust the worked solutions when they are stuck. A wrong step teaches the wrong method. Fixing even one bad solution makes the site more useful and gives students confidence in it.

## Files likely involved

- `assets/topics-algebra.js`
- `assets/topics-calculus.js`
- `assets/topics-stats.js`
- `assets/topics-mechanics.js`
- `assets/lds.js`
- `assets/legacy.js` (for the differentiation engine)

## Expected result

- A list of any issues found (topic, level, seed, question code and what is wrong), posted on this issue.
- Pull requests for the fixes, with the question code in the description.
- For each fix, the question still generates with no errors and the new working is correct.

## Beginner help

This is a maths task, not a coding one. You can start just by generating questions with a seed and checking the numbers. If you find a bug and do not want to code the fix, post it on the issue and someone else can fix it.
