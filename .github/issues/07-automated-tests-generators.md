---
title: Add automated tests for question generators
labels: help wanted, new feature
---

## What needs doing

There is no automated test suite yet. Add a small test runner that checks every topic generator in Node, with no new dependencies if possible. The tests should:

- Load `core.js`, `graph.js`, the topic files, `lds.js`, `legacy.js`, `engine.js` and `problem.js` in a Node `vm` in the same order as `index.html`.
- Generate many seeds (for example 100) for every topic at levels 1, 2 and 3.
- Assert that generation does not throw, and that `prompt`, `answerTex` (or a legacy solution), `difficulty` and `steps` are present.
- Check that no displayed string contains `NaN`, `undefined` or `Infinity`.
- Optionally check that `MC.generate` gives the same question for the same topic, seed and level (reproducibility).
- Print a clear summary and exit with a non zero code when something fails.

Put it in a `tests/` folder, for example `tests/generators.test.js`, and add a short note to `CONTRIBUTING.md` and `README.md` on how to run it (`node tests/generators.test.js`). If you want, add a GitHub Actions workflow in `.github/workflows/` to run it on pull requests.

## Why it improves SigmaMath

The site has over 60 topics and lots of random branches. A small bug can break one seed out of hundreds and no one notices until a student hits it. Automated tests catch that early and give contributors confidence to add new generators. It also makes reviewing pull requests much quicker.

## Files likely involved

- New file: `tests/generators.test.js` (or a similar name)
- `CONTRIBUTING.md`
- `README.md`
- Optional: `.github/workflows/tests.yml`
- `assets/core.js`, `assets/engine.js` (only if you need a small helper to run them in Node)

## Expected result

- A test script that runs with plain `node` and passes on the current code.
- Clear failure messages that name the topic, level and seed that failed.
- Docs updated with the test command.
- No changes to the website behaviour.

## Beginner help

Copy the engine loader snippet from `CONTRIBUTING.md` as your starting point. It already shows how to load the scripts into a Node `vm` context. Start with the "does not throw" check, then add the other checks one by one. A simple script is much better than a fancy one that nobody can run.
