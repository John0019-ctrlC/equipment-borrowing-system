# Detailed installation and technical reference

## Rehearse on Windows

**[Start here – localhost, Google sign-in and reCAPTCHA](../START-HERE.md)**. Copy .env.localhost.example to .env on a fresh install for port 3001. Without a port setting the basic demo uses 3000.

Start MySQL in XAMPP. Open PowerShell inside the project folder. Use Node.js 24 and npm. The extracted working copy already has dependencies. For the portable source ZIP, run `npm.cmd ci` first.

Run `npm.cmd run demo` and open [the local sign-in page](http://localhost:3001/login). Use separate browser profiles or a private window for the two accounts.

The demo starts on loopback, generates a temporary session secret and uses the separate equipment_round2_demo schema. Demo login details appear in the local sign-in page. Its records persist between launches. Never store real personal data there. It assumes local root with a blank password unless DB_USER, DB_PASS and DB_PORT are configured. The database user must be able to create the demo schema. Stop Node with Ctrl+C.

## Configure a separate installation

1. Create an empty MySQL or MariaDB database with utf8mb4. Use a dedicated database account with access to this schema. The server creates app_state automatically. No SQL dump import is needed.
2. Copy .env.example to .env and set DB_NAME, DB_USER, DB_PASS, DB_HOST and DB_PORT. Set SESSION_SECRET to the output of `node -p "require('crypto').randomBytes(32).toString('hex')"`. Set ADMIN_EMAIL and a unique ADMIN_PASSWORD of 12–72 ASCII characters for the first launch. Keep DEMO_MODE and IMPORT_LEGACY at 0.
3. Run `npm.cmd start`. Once the account has been created, remove ADMIN_PASSWORD from .env. Sign in and create inventory. Students register under Campus. Set the server timezone to campus local time. Keep .env private.
4. Existing installations should back up app_state and uploads first. Test a copy before switching databases. Existing credentials are retained. Replace any old demo or shared credentials before the presentation. The optional legacy import reads data/store.json only when explicitly enabled on an empty database. The source ZIP omits that snapshot and the original SQL dump.
5. For production set NODE_ENV=production and configure both reCAPTCHA keys. Google sign-in is optional and needs its own client and exact callback URL. Use HTTPS and only set TRUST_PROXY=1 behind a trusted single proxy. The default bind address is loopback. Before campus-wide use, add rate limiting and arrange backups and an administrator recovery procedure.

## Student guide

Choose Equipment, select an item, enter dates, quantity and purpose, and accept the rules. My Borrowings shows pending requests and pickup actions. Cancel before recorded handover. Confirm receipt only after receiving equipment. Active loans allow a request for 1–7 additional days per extension. The current date stays in effect until approval. Overdue reminders refresh daily in Notifications on page load. They are in-app only.

For returns, choose the condition and explain any damage or missing units. Report incidents to staff promptly. Submit the report and wait for inspection. For password recovery, present campus ID at the office and enter the code under Forgot password within 15 minutes.

## Staff guide

Review requests, approve or decline, then record handover. Approval reserves units. Operations lists extensions and returns. For a three-unit loan with one broken and one missing, enter 1 damaged and 1 lost and confirm exceptions. One unit becomes available, one enters service and one leaves the total. Choose All units good only after verifying all returned units. Restore repaired stock under Maintenance. The dashboard shows allocated units as a share of current inventory, excluding service units from the numerator.

Operations also prints or exports all loans and displays the most recent 1,000 administrator changes. Keep exports confidential. After verifying identity, issue a code to an active non-admin account for activation or recovery. Give it to the verified person privately and refresh the screen. Issuing a replacement invalidates the old code. Password reset ends previous signed-in access.

## Technical notes

Express routes render EJS templates. middleware/auth.js checks active accounts, session versions and roles. services/borrowing.js derives lifecycle status. services/notifications.js creates notifications. routes/control.js holds operations, CSV and recovery. routes/borrowing.js handles lifecycle transitions. MySQL app_state stores JSON collections under unique collection names. Users and equipment are linked by ID from borrowings. Each change to stock and borrowing state commits in one InnoDB transaction.

Use one Node process per database. POST handlers and the Google callback work on private snapshots. Successful mutations commit on redirect or a successful attendance JSON response. Rendering a validation error discards the draft. A concurrent stale draft receives 409 and a failed save returns 503. Sign in and retry after reviewing current state. File uploads and sessions are outside SQL transactions. Do not edit the database while the server is running. For larger deployments migrate to normalized rows and row-level concurrency control. Activity history is operational, not tamper-proof. Conditions are counted per equipment type, without individual serial numbers.

See [test evidence](../TESTING.md) and [presentation guide](round2/ROUND-2.md).

## Clean clone

1. Install Node 24, Git and MySQL. Clone this repository and enter the folder containing package.json. Check out the intended integration revision.
2. Run `npm ci`. Copy .env.example to .env and .env.test.example to .env.test. Keep both private.
3. Follow Configure a separate installation above or use the local rehearsal command. Apply db/schema.sql to a new database using the MySQL client's SOURCE command. Never import a demo snapshot into production.
4. Check /health and sign in. Run `npm test` with a local account permitted to create temporary schemas and triggers. Vitest creates a new random equipment_test_ schema and uses real CSRF tokens. The Node workflow suite follows. Use npm run test:watch during development.

## Environment variables

Variable | Purpose
---|---
NODE_ENV, PORT, HOST | Mode, assigned port, optional bind address
DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME | Database connection. Use a scoped account.
DB_SSL | Enable verified TLS where required
QR_SECRET | Optional stable QR signing secret. Defaults to SESSION_SECRET. Regenerate QR codes after rotation.
SESSION_SECRET, TRUST_PROXY | Stable random session key and trust for one configured proxy
ADMIN_EMAIL, ADMIN_PASSWORD | First-start credentials only
DEMO_MODE, IMPORT_LEGACY | Local fixtures and legacy import. Disable both on host.
RECAPTCHA_SITE_KEY, RECAPTCHA_SECRET_KEY | Production form verification
GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI | Optional Google OAuth

## Routes

Method and path | Access and purpose
---|---
GET/POST /events | Event registration, staff scheduling and event management
GET/POST /attendance | Personal QR, officer and administrator check-in and CSV export
GET/POST /reports | Staff event reports and officer submission
GET /compliance | Adviser and administrator oversight
GET /health | Public process health
GET/POST /signup, /login, /recover | Account access
POST /logout | End session
GET /equipment, /borrowing/mine | Authenticated inventory and personal loans
GET /borrowing/mine/:id | Owner only
POST /borrowing/new/:equipmentId | Submit a loan
GET /borrowing/requests, /operations, /operations/report.csv | Administrator review and reports
GET /approvals | Officer, adviser or administrator

## Deployment

The public site is hosted on Render. Use npm ci and npm start with a managed MySQL database and stable environment settings. Apply reviewed schema changes once after backup. Check hosting logs and [turnover procedure](deployment/turnover.md) before rollback. [Database](schema.md) · [Architecture](architecture.md) · [Guide](deployment/user-guide.md).

## Student dashboard and registration

Students can like a published announcement, remove their own like and see recent inventory additions and restocks. The Terms dialog is available from the landing page and registration forms. The terms remain a draft for institutional review. The 3D homepage loads Three.js from the locked npm dependency. Run npm ci after updating this branch.
