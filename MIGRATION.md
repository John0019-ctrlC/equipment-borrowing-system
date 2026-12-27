# Moving to BorrowBuddy

## New installation or demo

Use [START-HERE.md](START-HERE.md) for the local demo. New non-demo installs use [db/schema.sql](db/schema.sql) and the README. A working installation already using app_state needs a backup and the existing DB settings, not a second import. Keep uploaded files and the original session secret. The database/ SQL files and npm run db:check -- --legacy describe the historical relational schema.

## Existing relational installation

1. Stop writes. Back up the original database, uploads and private configuration. Restore the backup on an isolated server for rehearsal. Keep the old revision available. Never put dumps or .env files in Git.
2. Confirm the legacy tables match data/schema.js. Run npm ci and npm run db:check -- --legacy with DB_NAME pointing at the legacy copy. Resolve any mismatches before copying. Check that a working administrator account exists.
3. Create a **new** database on the same server, apply db/schema.sql there, and leave app_state empty. In the private .env set LEGACY_DB_NAME to the old schema and DB_NAME to the new schema. Use DB_PASS for the connection. Grant SELECT on the old tables and appropriate access on the new database. Do not start the app until the copy finishes.
4. Run node scripts/import-relational.js for preview counts. Compare them with the backup. Only after review, run node scripts/import-relational.js --apply. It reads the source and inserts into the target in one transaction. It refuses a populated app_state or identical schema names. Only mapped columns are copied. Preserve the original tables for custom fields and reconciliation.
5. Remove access to the old database, clear LEGACY_DB_NAME, use the target service account and start the app. Verify sign-in, stock, open loans, events, registrations, attendance, reports, approvals and uploaded assets. Older approved loans support direct administrator returns. New loans retain the handover and inspection workflow. Reopen My QR for fresh codes. Session and signing secrets stay private.
6. Before switching real traffic, compare totals and test rollback. If verification fails, stop the new app and restore the previous revision and configuration against the unchanged original database. Reconcile any new writes before reverting after cutover.

Only generated test records have been used for the copy test. The team's database has not been moved.
