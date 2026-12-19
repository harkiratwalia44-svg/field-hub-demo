# Field Hub (demo)

A crew schedule, safety sheets, toolbox talks and records in one web app. Crews use it on a phone. The office uses the dashboard.

Every company, job, person and record in the demo is invented. The safety content is sample text written for the demo, not advice. Have a safety professional replace it before real use.

## See it

Open this folder from any web server, for example `npx serve .`

- `#welcome` front page
- `#scheduler` office dashboard
- `#` crew app

It runs on one device with no setup. Changes stay in that browser.

## Put it online

**GitHub Pages.** Settings > Pages > Source: *Deploy from a branch*, branch `main`, folder `/ (root)`. The site is public. Pages on a private repository needs a paid GitHub plan.

## Optional: sign-in and shared records

1. Create a Firebase project with a **Firestore** database in the region you need.
2. Turn on **Microsoft** sign-in using a **single tenant** app registration from your IT team. For a quick test, set `signIn` to `"google"` and turn on Google instead.
3. Add your site's address under Authentication > Authorized domains.
4. Put the Firebase web config and tenant ID in `config.js`. These are not secrets. The Microsoft app secret goes only in Firebase.
5. Publish the access rules: `npx firebase-tools deploy --only firestore:rules --project YOUR_PROJECT`
6. In Firestore, create collection `staff` with a document whose ID is the first office person's email in lower case. Give it text fields `role` = `office` and `pid` left blank.
7. Sign in, open **Data and access**, load a schedule and add everyone else.

`test/` checks the access rules on every pull request and every push to `main`. Make sure it passes before storing real records.

## Make it yours

- Colours: the `:root` block at the top of `index.html`, and the `look` styles near the end of its CSS
- Hazards, controls, PPE and talks: `safety-data.js`
- Other forms: `records-data.js`
- PDF layout: `sheet-pdf.js`
- Demo schedule: `demo.json`

## Loading a schedule from Excel

The workbook needs a sheet named `Field Schedule`, with a row marked `Month/Day` in column C holding the dates from column D on, a `Personnel` section (group, name, initials), and a `Crews` section where each truck has rows labelled `Client`, `Job Name`, `Job Number`, `Survey Equipment`, `Project Manager`, `Crew Lead`, `Crew 2` and `Notes`.

## Limits

- Reminders show inside the app. It doesn't send texts, email or chat messages.
- Photos and files are limited to 10 MB each, and need a signal to send.

Outside libraries in `vendor/`: jsPDF (MIT), SheetJS (Apache-2.0), Firebase (Apache-2.0). Typeface: Hanken Grotesk (SIL Open Font License).
