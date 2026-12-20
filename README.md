# Field Hub (demo)

A company dashboard for field crews: schedule, safety, equipment, trucks, staff, certifications and training in one web app. Crews use it on a phone. The office uses the dashboard.

Every company, job, person and record in the demo is invented. The safety content is sample text written for the demo, not advice. Have a safety professional replace it before real use.

## See it

Open this folder from any web server, for example `npx serve .`

- `#welcome` front page
- `#scheduler` office dashboard
- `#` crew app

It runs on one device with no setup. Changes stay in that browser.

## The dashboard

| Page | What it shows | What the office can change |
|---|---|---|
| Dashboard | Crews, staff, trucks, equipment and safety sheets for the day, plus what needs attention | |
| Schedule | Board, time off, grid and week overview | Crews, jobs, gear, time off |
| Safety | Who has signed, toolbox talks, records, corrective actions, documents, forms | Add, assign, check off or reopen corrective actions on any sheet or record |
| Equipment | Out, available, out of service, use, calibration due | Add, edit, retire, take out of service |
| Trucks | Out, available, inspections, service due | Add, edit, retire, take out of service |
| Staff | In the field, off, days worked, missing tickets | Add and remove people, set who can sign in |
| Certifications | Who is current on each required ticket | Required tickets, expiry dates |
| Training | Courses, who is going, who still needs one | Book courses, take attendance. Attendance updates tickets |

A safety sheet can hold any number of toolbox talks. Each has its own topic, site-specific factors, comments and signatures, and more can be added after the sheet is signed.

What the office adds here is kept when a newer Excel schedule is loaded. People and trucks are matched by name.

## Put it online

**For a demo: GitHub Pages.** Settings > Pages > Source: *Deploy from a branch*, branch `main`, folder `/ (root)`. The site is public and nothing is shared between devices.

**For real use: Firebase.** Firebase Hosting serves the app, Firestore keeps the shared records, and staff sign in with their work Microsoft account. Keep the code in a private repository.

1. Create the Firebase project with a company account, not a personal one, and give a second person owner access.
2. Create a **Firestore** database. Pick the region carefully, it can't be changed later. `northamerica-northeast1` is Montreal.
3. Turn on **Microsoft** sign-in using a **single tenant** app registration from your IT team. For a quick test, set `signIn` to `"google"` and turn on Google instead.
4. Put the Firebase web config and tenant ID in `config.js`. These are not secrets. The Microsoft app secret goes only in Firebase.
5. Publish the app and its access rules: `npx firebase-tools deploy --only hosting,firestore:rules --project YOUR_PROJECT`
6. Add your own address (for example `hub.yourcompany.com`) under Hosting, and under Authentication > Authorized domains.
7. In Firestore, create collection `staff` with a document whose ID is the first office person's email in lower case. Give it text fields `role` = `office` and `pid` left blank.
8. Sign in, open **Data and access**, load a schedule, then give people access from the **Staff** page.
9. Before relying on it: move to the Blaze plan, set a budget alert, and turn on scheduled Firestore backups.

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
