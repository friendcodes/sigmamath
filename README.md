# SigmaMath

SigmaMath gives you unlimited A Level Maths practice questions with worked solutions. Use it to revise a topic in a short burst, find your weak areas, and check your working step by step. It covers Pure Maths, Statistics and Mechanics for Year 1 and Year 2, with no account needed.

Live site: [sigmamath.me](https://sigmamath.me)

## Run it locally

There is no build step and nothing to install. Run a static file server from the project folder:

```bash
git clone https://github.com/friendcodes/sigmamath.git
cd sigmamath
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser.

Do not open `index.html` directly from the file system. Some browsers block scripts and fonts when you do that.

## How to use it

1. Pick a topic, mixed practice, or a test paper.
2. Choose a difficulty: Warm up, Standard or Challenge.
3. Answer the question. Use the answer box to check it if it appears.
4. Open a hint or a worked example if you get stuck.
5. Reveal the worked solution step by step, or show all of it.
6. Mark the question right or wrong. Wrong questions go to your review list. Press **Explain my mistake** to see the likely slip.
7. Use **Copy question** or **Report** if you find a broken question or solution.

Your progress and review list stay in this browser. Clearing site data resets them.
