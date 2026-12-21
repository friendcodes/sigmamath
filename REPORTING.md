# Reporting problems on SigmaMath

I added a report form so people can let me know when something on SigmaMath is wrong.

## What the form is for

You can use it to report things like:

- A question that does not make sense.
- An incorrect answer or worked solution.
- A problem with a topic or difficulty level.
- A page or feature that is not working properly.

Please include the question code if there is one. It helps me find the exact question again. Do not include passwords or other private information (common sense, but decided to keep it here :D)

## How it works

1. Open the report form from the website.
2. Choose the type of problem.
3. Explain what happened.
4. Complete the CAPTCHA.
5. Submit the report.

The report service is separate from the main website. Your revision progress and saved questions continue to be stored in your browser. Note that except the captcha/report system, the entire website runs offline. 

## Security reports

Please do not use the normal report form to send security vulnerabilities. Follow the private process in [SECURITY.md](SECURITY.md) instead.

## Developer notes

The frontend report form is in `index.html`, `assets/app.js` and `assets/styles.css`.

The backend is in `workers/reports/`:

- `src/index.js` handles the report API and CAPTCHA checks.
- `schema.sql` defines the D1 database tables.
- `wrangler.toml` contains the Worker and database configuration.
