# Contributing to SigmaMath

Thanks for wanting to help! SigmaMath is a free A Level Maths practice site with no build step and no framework. That makes it a good place for your first open source contribution, whether you are into coding or maths.

You can help in lots of ways:

- Fix a bug or improve the code.
- Add a new topic or question generator.
- Add more question variations to an existing topic.
- Check that worked solutions are correct.
- Improve the docs, accessibility or mobile layout.

If you are not sure where to start, look for issues labelled `good first issue` or `help wanted` on the [issues page](https://github.com/friendcodes/sigmamath/issues).

## Code of conduct

By taking part you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md). Please be kind and patient with other contributors.

## How to clone the repository

1. Fork the repo on GitHub so you have your own copy.
2. Clone your fork:

```bash
git clone https://github.com/YOUR-USERNAME/sigmamath.git
cd sigmamath
```

3. Add the original repo as `upstream` so you can keep your fork up to date:

```bash
git remote add upstream https://github.com/friendcodes/sigmamath.git
```

4. Make a new branch for your change:

```bash
git checkout -b fix/my-change
```

## How to run SigmaMath locally

The main SigmaMath website is static. It uses HTML, CSS and JavaScript, and the libraries (including KaTeX) are already in `assets/`. There is nothing to install to run the main site locally. The report form uses a separate Cloudflare Worker in `workers/reports/`, so changes to the report backend need to be tested and deployed separately.

Start a local web server from the project folder:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

You can also use any other static file server, for example `npx serve .`. Do not open `index.html` directly with `file://`, because some browsers block scripts and fonts that way.

## How the question generation engine works

There is no fixed question bank. Every question is built on demand by a generator function for its topic. The same topic, seed and difficulty level always produce the same question, so questions can be saved and reloaded by their code.

The flow looks like this:

1. The user picks a topic (or a mixed pool), a difficulty level and any year filters.
2. `assets/app.js` creates a random integer seed and calls `MC.generate(topicId, seed, level)`.
3. `assets/engine.js` looks up the topic, normalises the level, calls the topic generator and fills in shared fields: `topicId`, `seed`, `code`, `area`, `group`, `hint`, `formula`, `difficulty` and `needsCalc`.
4. The generator creates a seeded random generator with `U.rng(seed)`. It picks integers with `r.int`, picks from a list with `r.pick`, picks with weights with `r.wpick`, avoids zero with `r.nz` and shuffles with `r.shuffle`.
5. The generator chooses a branch for the requested level, works out the values, the final answer and each worked step, and returns a question object.
6. `app.js` renders the question with KaTeX, then shows the answer, steps and self marking buttons after reveal.

The main files are:

| File | What it does |
| --- | --- |
| `assets/core.js` | Shared helpers: seeded random generator, number formatting, exact fractions, algebra formatting, normal and binomial helpers, question and step constructors (`U.q`, `U.step`). |
| `assets/engine.js` | Topic registry post-processing, year groups, Edexcel spec codes, hints, formulas, calculator defaults and the legacy differentiation topics. |
| `assets/topics-algebra.js` | Pure Maths: algebra, functions, quadratics, sequences, trig, logs and exponential models. |
| `assets/topics-calculus.js` | Pure Maths: differentiation applications, integration, vectors and numerical methods. |
| `assets/topics-stats.js` | Statistics: data, probability, distributions and hypothesis testing. |
| `assets/lds.js` | The Edexcel Large data set topic. |
| `assets/topics-mechanics.js` | Mechanics: kinematics, forces, moments and energy. |
| `assets/legacy.js` | Expression tree and differentiation engine used by the legacy differentiation topics. |
| `assets/problem.js` | Problem solving: linked problems, spot the mistake and which answer is wrong. |
| `assets/graph.js` | Small SVG graph renderer for diagrams in questions and solutions. |
| `assets/app.js` | All interface logic: views, rendering, marking, tests, progress, review list, sidebar and calculator. |
| `assets/styles.css` | All styles. |

### Question codes and seeds

Every question gets a code in the form `topicId-seed`, for example `quadratics-3141592653`. Problem solving questions use `topicId-pSEED`. The review list saves a question by topic id and seed, then regenerates it later, so changing a generator changes old saved questions on the same seed. Keep seeds working where you can.

### Exact answers

Do not use floating point for exact answers such as fractions or surds. Use the fraction helpers in `core.js` (`rat`, `ratAdd`, `ratMul`, `ratNeg`, `ratTex`, `ratVal`, `monoRat`, `ratSum`) and the algebra formatters (`polyTex`, `linear`, `linFactor`, `linearFactor`). This keeps answers in simplest form and lets the site list the unsimplified form as `altAnswers` when useful.

### Difficulty levels

Each generator accepts a level:

- `1` is Warm up.
- `2` is Standard.
- `3` is Challenge.

A generator can use different question types or harder numbers for each level. If the `level` argument is missing or invalid, default to `2`.

## How to add a new question generator

This is the best way to contribute, especially if you know the maths well. To add a new question type to an existing topic, open the topic file and extend its `gen(seed, level)` function with another branch. To add a whole new topic, follow the steps below.

### Step 1: pick the topic details

You need:

- A unique `id` in kebab case, such as `trig-graphs`. The id is used in saved progress, question codes and links, so do not rename it later without good reason.
- An `area`: `'pure'`, `'stats'` or `'mechanics'`.
- A `group` label.
- A short `name` and `blurb`.
- A hint (and optional formulas) in `assets/engine.js` under `TOPIC_HINTS` and `TOPIC_FORMULAS`.
- A year (`1` or `2`) in `TOPIC_YEAR` and an Edexcel spec code and title in `TOPIC_SPEC`, both in `assets/engine.js`.
- If questions are non calculator by default, add the id to `NO_CALC_TOPICS` in `assets/engine.js`. A single question can still override this with `calc: true` or `calc: false`.

### Step 2: write the topic

Add the topic to the right file: `topics-algebra.js`, `topics-calculus.js`, `topics-stats.js` or `topics-mechanics.js`. Each file follows the same `topic({ ... })` pattern.

Here is a small, complete example. It generates a straight line equation through two points for level 1 and a perpendicular line for level 2.

```js
// perpendicular lines example topic
topic({
  id: 'lines-extra', area: 'pure', group: 'Coordinate geometry', order: 15,
  name: 'Lines through two points', blurb: 'Find a line equation from two points, or a perpendicular line.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    const x1 = int(r, -4, 4), y1 = int(r, -4, 4);
    let x2 = int(r, -4, 4), y2 = int(r, -4, 4);
    if (x1 === x2 && y1 === y2) x2 += 2;

    if (level === 1) {
      const m = rat(y2 - y1, x2 - x1);
      const c = ratAdd(rat(y1, 1), ratNeg(ratMul(m, rat(x1, 1))));
      const line = 'y = ' + monoRat(m, 1) + (c.n ? (c.n > 0 ? ' + ' : ' - ') + ratTex(rat(Math.abs(c.n), c.d)) : '');
      return mk({
        prompt: 'Find the equation of the line through $(' + x1 + ', ' + y1 + ')$ and $(' + x2 + ', ' + y2 + ')$. Give your answer in the form $y = mx + c$.',
        tex: 'A(' + x1 + ', ' + y1 + '), \\quad B(' + x2 + ', ' + y2 + ')',
        answerTex: line, calc: false, difficulty: 1,
        steps: [
          step('Find the gradient using m = (y2 - y1) / (x2 - x1)', 'm = \\frac{' + y2 + ' - ' + y1 + '}{' + x2 + ' - ' + x1 + '} = ' + ratTex(m)),
          step('Substitute a point into y - y1 = m(x - x1)', 'y - ' + y1 + ' = ' + ratTex(m) + '(x - ' + x1 + ')'),
          step('Expand and write y = mx + c', line),
        ],
      });
    }

    // level 2 or 3: perpendicular line through the midpoint
    const m = rat(y2 - y1, x2 - x1);
    if (m.n === 0) return null;
    const inv = rat(-m.d, m.n);
    const midX = rat(x1 + x2, 2), midY = rat(y1 + y2, 2);
    const c = ratAdd(midY, ratNeg(ratMul(inv, midX)));
    const cPart = c.n > 0 ? ' + ' + ratTex(c) : c.n < 0 ? ' - ' + ratTex({ n: -c.n, d: c.d }) : '';
    const line = 'y = ' + monoRat(inv, 1) + cPart;
    return mk({
      prompt: 'Find the equation of the line perpendicular to $AB$ that passes through the midpoint of $AB$. Give your answer in the form $y = mx + c$.',
      tex: 'A(' + x1 + ', ' + y1 + '), \\quad B(' + x2 + ', ' + y2 + ')',
      answerTex: line, calc: false, difficulty: level,
      steps: [
        step('Find the midpoint of AB', 'M = \\left(' + ratTex(midX) + ', ' + ratTex(midY) + '\\right)'),
        step('The gradient of AB is m, so the perpendicular gradient is the negative reciprocal', 'm_{\\perp} = -\\frac{1}{' + ratTex(m) + '} = ' + ratTex(inv)),
        step('Use the point and perpendicular gradient', 'y - ' + ratTex(midY) + ' = ' + ratTex(inv) + '(x - ' + ratTex(midX) + ')'),
        step('Expand and write y = mx + c', line),
      ],
    });
  },
});
```

A few rules for good generators:

- Return a fresh question from `mk({...})` (it is `U.q`, a wrapper around the question shape). Always include `prompt`, `answerTex`, `difficulty`, `calc` and `steps`.
- Put the answer in `answerTex` and build `steps` from the same values so the working always matches the question. Each step is `step(lead, tex)`.
- Use `prompt` for words (it supports `$...$` inline maths) and `tex` for a displayed equation. For mechanics topics, `tex` is appended to the prompt as a "Given:" line.
- Use only the seeded generator `r` inside `gen`. Do not call `Math.random()` inside a generator or the same seed will not give the same question.
- Use exact fractions and formatters from `U` instead of raw floats for answers. Use `fmt(x, 2)` or `sig(x, 3)` when the question asks for decimals.
- Throw away bad random draws with a small retry loop or `while`, and return `null` if a draw cannot make a valid question. The app and the engine will retry for you.
- Keep prompts clear about rounding, units and the form wanted for the answer.

### Step 3: add the hint and formula

Open `assets/engine.js` and add an entry to `TOPIC_HINTS` and, if useful, `TOPIC_FORMULAS`. You can also set `hint` on a single question from the generator if the topic hint does not fit.

### Step 4: test it

Run the site locally and check your topic in all three difficulty levels. Then run a quick node check that your generator never throws. See the next section for a ready made script.

## How to test questions and verify worked solutions

There is no automated test suite yet, so test your new or changed generators by hand and with a small script. A good check does three things:

1. Generate many seeds at every level and make sure nothing throws and every question has a prompt, answer and steps.
2. Read several generated questions and work out the answers yourself. Check the values in the steps match the question and the final line matches the answer.
3. Check edge cases: negative numbers, zero, fractions that cancel, repeated roots, division by zero, angles outside the range and anything that could give a negative length, time or probability.

You can load the whole engine in Node without a browser. Run this from the project folder and change the topic id:

```bash
node -e '
const fs = require("fs"), vm = require("vm");
const ctx = { console, Math, Set, Map, Number, String, Array, Object, JSON, Error, isFinite, parseInt, parseFloat };
ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx;
vm.createContext(ctx);
for (const f of ["core.js", "graph.js", "topics-algebra.js", "topics-calculus.js", "topics-stats.js", "lds.js", "topics-mechanics.js", "legacy.js", "engine.js"]) {
  vm.runInContext(fs.readFileSync("assets/" + f, "utf8"), ctx, { filename: f });
}
const MC = ctx.MC;
const id = "lines-extra";
for (let lvl = 1; lvl <= 3; lvl++) {
  for (let s = 1; s <= 100; s++) {
    const q = MC.generate(id, (s * 2654435761) >>> 0, lvl);
    if (!q.prompt || !q.answerTex || !q.steps.length) throw new Error("bad question " + id + " " + s);
  }
}
console.log("all good");
'
```

If you want to inspect questions as text, print `q.prompt`, `q.answerTex` and each `st.lead` and `st.tex` inside the loop.

For the legacy differentiation engine (`assets/legacy.js`), the topics are tested through `legacy.js` and `engine.js`, so the same script works with `diff-essentials`, `diff-single-rule` and so on.

If you find a wrong worked solution, please open a bug report with the question code (shown on the card, such as `quadratics-1234567890`) and what the correct answer should be. That makes it easy to reproduce.

## How to submit a pull request

1. Make your changes on a branch in your fork.
2. Run the site locally and test your change. For generator changes, run the check script above.
3. Keep your pull request focused on one thing. Small pull requests are easier to review and get merged faster.
4. Check your diff with `git diff` and commit with a clear message:

```bash
git add .
git commit -m "add a lines through two points topic"
git push origin fix/my-change
```

5. Open a pull request against `main` on the original repository. Fill in the pull request template: say what changed, how you tested it and any question codes or screenshots that help.
6. Be ready for a little feedback. Maintainers may ask for small tweaks before merging.

A few style notes:

- Follow the style of the file you are editing. The code is plain ES2017 JavaScript in IIFE modules with no build tools.
- Keep comments short, lowercase and in a casual human voice. Do not use long separator comments or em dashes.
- Do not commit generated files, editor settings or `node_modules`.
- Never paste real keys, tokens or personal data into GitHub. The report service uses Cloudflare secrets for its private keys. Keep those values in Cloudflare and never commit them to the repository.
- The report backend is separate from the static website. If you change files in `workers/reports/`, test and deploy that Worker separately. Do not deploy it using the main website's Worker configuration.
- The main website's Cloudflare Worker deploys from `main`. Be careful when merging into `main`, because a merge can trigger a live website deployment.

## The report form and backend

I added a report form so students can tell me when a question, answer or page has a problem. The form is part of the frontend in `assets/app.js`, `assets/styles.css` and `index.html`. The frontend sends submissions to `https://reports.sigmamath.me`.

The report service runs as its own Cloudflare Worker. It checks the CAPTCHA, saves report details in a Cloudflare D1 database and sends an email notification. It is not part of the main static site deployment.

If you work on the report service:

1. Make your changes inside `workers/reports/`.
2. Keep all secret values in Cloudflare. Do not add `.env` files, API keys or CAPTCHA secrets to Git.
3. Check the Worker configuration before deploying. It should target the separate `sigmamath-reports` Worker, not the main `alevelmaths` Worker.
4. Test the health endpoint and submit a clearly labelled test report from the preview site.
5. Check that the report is received before calling the change finished.

The report service currently accepts the website's production domains and the preview site. If you add another frontend domain, remember to update the Worker CORS allowlist as well.

Thanks again for helping make free maths practice better for students.


## Security-sensitive changes

When changing HTML handling or the iPad offline build, keep parsing and validation separate: do not use a regular expression as an HTML parser. The offline build uses `stripRawTextElements` in `scripts/build-offline.mjs` to remove `script` and `style` raw-text elements before its markup checks. Preserve the scanner's tag-boundary handling and add focused regression cases if you change it. Run the offline build locally with:

```bash
SOURCE_SHA="$(git rev-parse HEAD)" node scripts/build-offline.mjs
```

Do not describe a security alert as resolved solely because a code change was pushed. Confirm the relevant CodeQL analysis has completed and inspect the alert status in GitHub.
