# SJCC Media Team

A real Google Form for photo requests, a Google Apps Script automation, and a private Next.js dashboard deployed to Vercel.

## Links

- Website: https://mediateamsjcc.vercel.app
- Private dashboard: https://mediateamsjcc.vercel.app/dashboard
- Student form: https://docs.google.com/forms/d/e/1FAIpQLSfwkKVvDFZKl8OQ9MBoShEUa1IJXKU86r-jiq0aSLz8YarDTA/viewform
- Form editor: https://docs.google.com/forms/d/1O3UJ7jpwEznmy6JQRFJ-OFGfi7tKR8wxDleolmEesnQ/edit
- Response sheet: https://docs.google.com/spreadsheets/d/1raFfVMgPOb9T13c8t9eMFKL9kRq9Fl85nzvdthCT1QM/edit
- Apps Script: https://script.google.com/u/0/home/projects/1e1HVdlYOiovcYE8l4j7o1gy0hFhDcdmZ6PmWXt640X7J4t9OkLeoJAAC/edit

## Form

Required typed fields: full name, registration number, class (example: `2 BBA B`), contact number and electronic signature. The purchase question has Yes/No choices. An optional upload accepts one image, up to 10 MB. Google requires students to sign in to upload.

The installable `saveSubmission` trigger normalizes the class to uppercase and collapses punctuation/spacing, moves the uploaded image into a private class folder in Drive, and appends its details to the `Dashboard records` sheet. The original Google Form response sheet is retained as a backup. No files are made public. If a trigger fails, inspect Apps Script Executions, then run `backfillResponses`; existing recorded response IDs are skipped.

## Dashboard and security

The dashboard groups pictures by class, shows the matching student details, searches names/registration numbers, filters willingness to buy, exports filtered CSV details and downloads image previews. Empty states use real data only.

The admin username is configured with `ADMIN_USERNAME`. Login requires both username and password. An eight-hour HttpOnly, Secure, SameSite=Strict signed cookie protects every data and image request. Passwords are stored as salted scrypt hashes. Login/logout require a matching Origin and Host. Login throttling is best-effort per server instance; use Vercel Firewall for shared enforcement if needed.

The Google web app executes as the owner and accepts requests from the Vercel server. Requests must have an HMAC-SHA256 signature and a timestamp within 60 seconds. The signing secret stays in Script Properties and server-only Vercel environment variables. The server never exposes Google file IDs or API secrets to student visitors. Preview images are resized and stripped of metadata before delivery. Downloaded images are JPEG previews, rather than the original Drive files.

## Local development

1. `npm ci`
2. Copy `.env.example` to `.env.local` and fill in the server configuration.
3. `npm run dev`
4. `npm run check` and `npm run build`

Environment variables: `GOOGLE_FORM_URL`, `GOOGLE_SCRIPT_URL` (deployed `/exec` URL), `GOOGLE_SCRIPT_SECRET` (the `DASHBOARD_SECRET` Script Property), `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` (`salt:hexScryptHash`, Node default parameters, 64 bytes), and `SESSION_SECRET` (at least 32 random bytes).

Do not commit `.env.local`, credentials, student information or pictures. The dashboard password is delivered separately to the owner. Re-deploy the Apps Script web app after changing its code; saving an editor file alone does not update a deployed version. Keep the Google account and Vercel project under the media team's control.

`google-script/Code.gs` contains the readable source for the same automation. `setupForm` is idempotent and refuses to replace existing questions when responses already exist. Google does not expose file-upload creation through the Apps Script Forms service, so that one item is configured in the Form editor.

## Validation

Production build and TypeScript checks pass. Authentication checks cover unauthorized access, Origin rejection, password validation, session flags and logout. The real Google endpoint rejects unsigned requests and accepts signed requests. A mocked submission verifies class normalization, picture-to-student association, private folder routing, duplicate protection and formula escaping without creating production student records. The published form was checked for all five typed fields, Yes/No choices and the single-image limit.

## Admin editing

The authenticated dashboard includes Website editor and Form settings. Website text, branding, an optional announcement and three colour palettes persist in Google Script Properties. Publishing expires the public content cache immediately. Google Form title, description, confirmation message and response availability can be edited directly. Full question and upload settings are linked to the owner’s Google Form editor.

Student details can be corrected in the dashboard while the original Form response remains unchanged. Updating a class moves its image to the corresponding private class folder. Archive and restore are reversible; records and original images are retained. Version checks reject conflicting edits. All mutations require a valid admin session, a matching request Origin and a server-signed payload that includes the full edit. Credentials are configured only in ignored local environment files and Vercel environment settings.

## Submission review

Every submission starts Pending. Admins can approve, reject, or return a request to Pending from its detail view. Review badges, counts and a filter show the current decision. Status and review time are stored with the Google-backed dashboard record. Editing details, changing classes and archiving preserve the review status. Review decisions do not send notifications or change the student’s original Google Form response.

### Application viewer

The server supports administrator and viewer sessions. Configure `VIEWER_USERNAME` and a scrypt `VIEWER_PASSWORD_HASH` in the hosting environment to enable the viewer account. The viewer can read student and faculty applications and photo previews, but cannot access admin settings or call any mutation action. Export/download controls are available to administrators only. Session roles are signed; the browser cannot choose its permissions.

Run `node tests/viewer-access.cjs` to verify role separation, session tampering/expiry, viewer UI controls, and server restrictions.
