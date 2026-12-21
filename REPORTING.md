# Reporting problems on SigmaMath

I added a report form so people can let me know when something on SigmaMath is wrong.

## What the form is for

You can use it to report things like:

- A question that does not make sense.
- An incorrect answer or worked solution.
- A problem with a topic or difficulty level.
- A page or feature that is not working properly.

Please include the question code if there is one. It helps me find the exact question again. Do not include passwords or other private information.

## How it works

1. Open the report form from the website.
2. Choose the type of problem.
3. Explain what happened.
4. Complete the CAPTCHA.
5. Submit the report.

The frontend sends the report to `https://reports.sigmamath.me`. A separate Cloudflare Worker checks the CAPTCHA, stores the report in a Cloudflare D1 database and sends an email notification so I can review it.

The report service is separate from the main website. Your revision progress and saved questions continue to be stored in your browser.

## Website addresses

The report service is set up for these website domains:

- https://sigmamath.me
- https://math.learnuk.org
- https://sigmamath.us.ci

The preview website is also allowed for testing:

- https://sigmamath-preview.cinderallem.workers.dev

## Security reports

Please do not use the normal report form to send security vulnerabilities. Follow the private process in [SECURITY.md](SECURITY.md) instead.

## Developer notes

The frontend report form is in `index.html`, `assets/app.js` and `assets/styles.css`.

The backend is in `workers/reports/`:

- `src/index.js` handles the report API and CAPTCHA checks.
- `schema.sql` defines the D1 database tables.
- `wrangler.toml` contains the Worker and database configuration.

I keep private keys and service tokens in Cloudflare secrets. They must never be committed to GitHub.

The report Worker is deployed separately from the main website Worker. Check the Worker name and configuration before deploying so a report backend change does not accidentally target the live website Worker.
