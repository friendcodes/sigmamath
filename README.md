<img width="214" height="68" alt="image" src="https://github.com/user-attachments/assets/d2e4ea9d-5488-4fec-a3e0-d26da46a6bb8" />


# SigmaMath

A free website for A Level Maths revision. No account or login is needed for this, since everything runs on your device fully locally! No revision bloat, just the content, not locked behind accounts or paywalls! No ads either!

I made this website since I'm an A Level Maths student myself. Sometimes it might be hard understanding whether you truly understand a topic or not, and hence I made this tool to generate questions on the fly across the 3 math modules. It generates quickfire, math-only questions! Note, this does not simulate real exam question practice, since it would be impossible to generate those without depending on tools such as generative AI, so this simply generates infinite questions on topics, focusing only on the core math skills needed for A-level math! Please do continue doing real exam past papers, and textbook practice papers alongside this. 

I wanted to make something that could help me with my own revision (over the holidays :), and also be useful for other students. 
That is why I made this website free for everyone to use.

## What is this website?

SigmaMath is a quickfire practice site for A Level Maths. 
You choose a topic, answer a question, then reveal the answer and the full worked solution. 
The site is designed for short bursts of revision, so every question is generated on demand instead of being copied from a fixed worksheet.

It covers Pure Maths, Statistics and Mechanics, with topics from both Year 1 and Year 2.

## What can you do?
<img width="1187" height="624" alt="image" src="https://github.com/user-attachments/assets/9fc8e93d-e23c-4817-bd0c-cf396bd51f7f" />

### Practise different topics

You can choose from 67 topics across the A Level Maths course. Each topic is aligned to an Edexcel A Level Maths specification section and shows its specification code.

**Pure Maths includes:**
* Algebra
* Functions
* Quadratics
* Trigonometry
* Coordinate geometry
* Sequences
* Differentiation
* Integration
* Vectors
* Numerical methods
* Exponentials and logarithms
<img width="1107" height="669" alt="image" src="https://github.com/user-attachments/assets/0a1f3b21-82ba-431d-a31a-03047fce90c6" />

**Statistics includes:**
* Data presentation
* Probability
* The binomial distribution
* The normal distribution
* Hypothesis testing
* Correlation and regression
* Sampling
* Large data set (Edexcel)
<img width="1110" height="265" alt="image" src="https://github.com/user-attachments/assets/027309cb-eb0c-491f-b4d5-440eaaae2392" />

**Mechanics includes:**
* SUVAT
* Vertical motion
* Projectiles
* Newton's laws
* Connected particles
* Friction
* Inclined planes
* Moments
* Work, energy and power
* Momentum and impulse
* Distance-time and displacement-time graphs
<img width="1120" height="251" alt="image" src="https://github.com/user-attachments/assets/a79d9cc1-930b-4a22-9629-dc02db99cdcd" />

### Get worked solutions and hints

When you answer a question, you can view a worked solution to help you understand the method. 
You can even open a hint before you reveal the answer. The hint explains the method, and when a formula is needed for the question, the formula is shown underneath the hint. Hints don't reduce your streak or affect your score. Try not to use too many though!

The aim is not just to help you get the right answer. It is also to help you understand why that answer is correct.

### Choose your difficulty

You can choose between three difficulty levels:

* Warm up (easy)
* Standard (medium)
* Challenge (hard)

This lets you start with easier questions and work your way up when you feel ready.

### Check your answers

Work the question out, then reveal the answer and full worked solution. Mark yourself right or wrong with the Yes and No buttons. If the working simplified a fraction or surd, the unsimplified form is listed as an alternative too.

On questions with a numeric answer, you can also type your answer into the Check your answer box for quick feedback before revealing the solution. It accepts simple text maths like `3/4`, `2x + 1` or `sqrt(5)`. It does not mark the question or change your progress; your own mark still counts.

### Use the calculator

Some topics include a calculator hint and access to an embedded NumWorks graphing calculator. Each question has its own calculator tag, so calculator and non-calculator questions can appear in the same topic.

### Try mixed practice

If you do not want to focus on one topic, you can try mixed practice. You can choose to practise all areas of the course, Pure Maths, Statistics or Mechanics.

### Problem solving

The problem solving section has three formats:

* Linked problem: one problem in two parts. Part (a) gives a result that you use in part (b).
* Spot the mistake: a worked solution has one line changed so that it is wrong. Find the wrong line.
* Which answer is wrong?: four short questions from different topics, each with a claimed answer. Exactly one claimed answer is wrong.

### Keep track of your progress

The website keeps track of your progress by topic. This can help you see which areas you understand and which ones may need more work.

Your progress is saved in your browser with `localStorage`, so it should still be there when you come back using the same browser. It is not stored on a server, so it will not automatically move between different devices.

### Save questions to revisit

You can save questions that you want to come back to later. This is useful if you find a question difficult or want to try it again after revising the topic.

### Make your own practice

You can create a custom mix of topics and choose how you want them organised. The test maker also has an Infinite mode, which keeps giving you new questions from the topics you picked until you stop.

### Change the layout

You can switch between light and dark mode. On a desktop screen you can resize the topics panel or collapse it. On a smaller screen the topics panel opens as a menu.

## How to use it
<img width="1177" height="145" alt="image" src="https://github.com/user-attachments/assets/6347105d-6bdc-4bdf-a74d-7792b2c0d241" />

1. Open the website.
2. Choose Pure Maths, Statistics, Mechanics or mixed practice.
3. Pick a topic.
4. Choose your difficulty.
5. Answer the question.
6. Open a hint if you want one.
7. Reveal the answer and read the solution.
8. Mark yourself right or wrong.
9. Keep practising and track your progress.

You do NOT need to create an account to use the website.

## How the code was made

### Tools and structure

The website is a static site with no build step and no framework. It uses plain HTML, CSS and JavaScript. KaTeX is bundled in `assets/katex.js` and `assets/katex.css` for maths notation. The NumWorks calculator is loaded in an iframe from NumWorks. Progress is stored locally in the browser.

The main files are:

* `index.html`: the page shell, sidebar, top bar, view containers, calculator modal and script tags.
* `assets/core.js`: shared helpers. This includes the seeded random number generator, number formatting, exact fraction helpers, algebra formatting, normal and binomial helpers, and the question constructor.
* `assets/engine.js`: the topic registry and question pipeline. It stores topic metadata, year groups, Edexcel specification codes and titles, hints, formulas and calculator defaults. It also adds the legacy differentiation topics.
* `assets/topics-algebra.js`: Pure Maths topics for algebra, coordinate geometry, sequences, trigonometry, logarithms and exponential models.
* `assets/topics-calculus.js`: Pure Maths topics for differentiation applications, integration, vectors and numerical methods.
* `assets/topics-stats.js`: Statistics topics for data, probability, distributions and hypothesis testing.
* `assets/lds.js`: the Large data set (Edexcel) topic. It stores cleaned summary statistics for 1987 and 2015 (temperatures, rainfall, visibility and pressure) and builds past-paper style questions across all three difficulty levels.
* `assets/topics-mechanics.js`: Mechanics topics for kinematics, forces, moments and energy.
* `assets/legacy.js`: the expression tree and differentiation engine used by the legacy differentiation topics.
* `assets/graph.js`: small SVG graph renderer for questions and solutions that include a diagram.
* `assets/problem.js`: the problem solving generator for linked problems, spot the mistake and which answer is wrong.
* `assets/app.js`: all interface logic, including views, question rendering, answer revealing, self-marking, infinite tests, progress, review list, loading cards, sidebar controls and specification code display.
* `assets/styles.css`: all layout, colour, animation and responsive styles.

### How a question is generated

There is no fixed question bank. Each topic has a generator function that builds a question from random parameters.

1. The user picks a topic or mixed pool, a difficulty level and any year filters.
2. `app.js` creates a random integer seed and calls `MC.generate(topicId, seed, level)`.
3. `engine.js` finds the topic, normalises the level, calls the topic generator, and fills in shared fields: topic id, seed, question code, area, group, hint, formula, calculator tag and difficulty.
4. The topic generator creates a seeded random generator with `U.rng(seed)`. It chooses integers with `r.int`, picks from a list with `r.pick`, picks with weights with `r.wpick`, and avoids zero with `r.nz`.
5. The generator chooses a branch for the requested level, calculates the values, the final answer and each worked step. It returns a question object with `prompt`, `tex`, `answerTex`, `steps`, `difficulty` and any optional fields such as `altAnswers`, `calc`, `marks` or `solutionGraph`.
6. `app.js` renders the question with KaTeX. After the answer is revealed, it asks the user to mark the question right or wrong.

### The random generator and question codes

`core.js` uses a seeded pseudo-random generator. The same topic, seed and level always produce the same question. This makes questions reproducible and lets the review list save a question by topic id and seed instead of storing the whole question.

Each generated question gets a code in the form `topicId-seed`, for example `quadratics-3141592653`. Problem solving questions use a code ending in `-p` before the seed.

The generator does not use floating point values for exact answers when a fraction or surd is needed. It uses the exact fraction helpers in `core.js`, such as `rat`, `ratAdd`, `ratMul` and `ratTex`, and formats algebra with helpers such as `polyTex`, `linFactor` and `linearFactor`. This keeps answers in simplest form and lets the site list the unsimplified form as an alternative when needed.

### Difficulty levels

Each topic generator accepts level 1, 2 or 3:

* Level 1 is Warm up.
* Level 2 is Standard.
* Level 3 is Challenge.

A generator can choose different question types or harder numbers for each level. When the user allows several levels and adaptive difficulty is on, the app tries the target level first and falls back to another allowed level if needed.

### Hints, formulas and calculator tags

Every topic has a short method hint in `engine.js`. A topic can also have a list of formulas in `TOPIC_FORMULAS`. The formula list is attached to each generated question as `formula`, and `app.js` renders it under the hint text. A question can override the topic hint or formula if it needs its own version.

Calculator tagging uses two layers. A question can set `calc: true` or `calc: false`. If it does not set a value, `needsCalculator` checks the topic against the `NO_CALC_TOPICS` set. This lets individual questions override the topic default.

### Worked solutions

Topic generators build the solution steps at the same time as the question. Each step has an optional `lead` sentence and a LaTeX line in `tex`. The answer is calculated first, then the steps show the method using the same values. Some questions also include a solution graph generated by `graph.js`.

### Large data set questions

The Large data set topic uses `assets/lds.js`. It stores summary statistics from the Edexcel large data set for May to October in 1987 and 2015, plus exact tables and values used in past-paper questions. Each difficulty level picks from a weighted pool of question types:

* Warm up: units, cleaning data (`tr`, `n/a`, 0.05 rounding), visibility, Beaufort scale, sampling types and data set facts.
* Standard: mean and standard deviation from summary statistics, outliers from IQR and mean ± 3 SD, coding, grouped data, interpolation, comparing locations, interpretation and qualitative questions.
* Challenge: outlier boundaries, grouped `Sxx`, hypothesis test for correlation, normal models for cloud cover and sunshine, box plot reasoning, wind direction by month and two-variable normal questions.

Worked solutions show the method with the same values, and many questions include a data table.

### Problem solving generator

`problem.js` has six linked problem templates. Each template builds part (a), builds part (b) using the result from part (a), and returns both parts with a short explanation of the link. The app renders them as one problem with two parts.

Spot the mistake uses a normal generated question with at least three steps. It masks text inside LaTeX text blocks, finds numbers in the steps, and changes one number in one line. The user picks the wrong line, then reveals the correct version.

Which answer is wrong? picks four questions from different topics. It changes a number in one answer to make it wrong, then shows four claimed answers. The user picks the one that is wrong.

### Self-marking and progress

Before a question is revealed, questions with a numeric answer show an optional Check your answer box. It compares what you typed with the final answer and says whether it matches. Some answers, such as worded explanations, cannot be checked automatically and do not show the box.

After a question is revealed, the site shows the answer, the worked solution and two buttons: Yes, got it right and No, needs practice. There is no account and no server side checker, so your self mark is what counts.

A right mark increases the right count and streak. A wrong mark increases the wrong count, resets the streak and adds the question to the review list. Topic accuracy controls the green, amber and red topic colours. Progress, saved questions, filters, theme, custom topics and sidebar width are saved in `localStorage` under the key `alevel_maths_v1`.

### Infinite test mode and loading cards

The test maker can build a fixed test or an infinite test. In infinite mode, the test stores `testCount = 'inf'` and adds a new question only when the user moves past the current one. The test can be finished at any time.

Question loads show a short loading card with a maths joke. The card is controlled in `app.js` and uses CSS animations from `styles.css`.

## How to run the site locally

The site is static, so any static file server works. For example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in a browser.

## Problem reports and human check

The report button on each question needs a small server. It serves the site, issues and checks [Cap](https://trycap.dev) challenges, and sends reports to the developer. The Cap widget is pinned to `cap-widget@0.1.69` in `index.html`.

1. Install the server dependency:

```bash
cd server && npm install
```

2. Copy `server/.env.example` to `server/.env` and fill in:

* `CAP_SECRET`: at least 16 random bytes, for example `openssl rand -hex 32`. The secret stays on the server.
* At least one report delivery channel: `GITHUB_TOKEN` (opens an issue in `friendcodes/sigmamath`), `REPORT_WEBHOOK_URL`, or `RESEND_API_KEY` with `REPORT_EMAIL_TO`.

3. Start the server from the `server` folder:

```bash
npm start
```

Then open `http://localhost:3000/`. Reports are also saved to `server/data/reports.jsonl`, and every token is checked once on the server before a report is saved or sent.

The pages call the same-origin endpoints `/cap/` and `/api/report` by default. To keep the site on static hosting and run the server elsewhere, set `window.SIGMAMATH_CONFIG` in `index.html` to the server's full HTTPS URLs and set `ALLOWED_ORIGINS` in `server/.env` to the site's origin.

## Contributing

Contributions are very welcome, whether it is code, a new question generator, a checked worked solution or a docs fix. Read [CONTRIBUTING.md](CONTRIBUTING.md) for:

- how to clone the repo and run SigmaMath locally
- how the question generation engine works
- how to add a new topic or question generator, with a full example
- how to test questions and verify worked solutions
- how to submit a pull request

Please also follow our [Code of Conduct](CODE_OF_CONDUCT.md). If you are not sure where to begin, look at the issues labelled `good first issue` or `help wanted`. There are also draft issues in [`.github/issues/`](.github/issues) with ideas that are ready to file on GitHub.

## Contributors

Thank you to everyone who helps make SigmaMath better! Every bug report, new question, solution fix and docs tweak is appreciated.

<a href="https://github.com/friendcodes/sigmamath/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=friendcodes/sigmamath" alt="Contributors to SigmaMath" />
</a>

Want to see your name here? Pick an issue and open a pull request. Start with something small, like adding one question variation or fixing a worked step.

## Why I made it

As an A Level Maths student, I wanted a simple way to get more practice without having to search through lots of different websites.

I also wanted other students to be able to use it. Everyone learns at a different pace, and sometimes you just need a few more questions on a topic before it starts to make sense.

This project is something I made to help with my own learning, but I hope it can help other A Level Maths students too.

## Have a go!

The website is free to use, so feel free to give it a try.

I hope it helps with your revision!
