# Lab 1.2 | Borrowing route coverage and inspection

[Suite](../../tests/lab.spec.mjs) · [Two successful runs](lab-1.2-runs.txt) · [Earlier mutation evidence](mutation-check.md) · [Inspection record](inspection-report.md)

The added tests run with two fictitious accounts on a disposable database. Each successful run reported 43 Vitest tests and 10 Node test results. A repeat attempt between these runs stopped at database setup with ECONNRESET. A fresh isolated MariaDB instance completed the rerun without changing the code. The rollback case intentionally logs a write error.

## Additional checks

Input | Expected response | State to verify
---|---|---
501 characters in notes | 422 | Request count and stock unchanged
1.5 units | 422 | No partial unit reservation
Missing rules acknowledgment | 422 | No request saved
Zero units | 422 | Inventory unchanged
500 copies of ñ and a padded purpose with an apostrophe | 303 | One pending request, trimmed purpose, full notes and unchanged stock. The owner receives 200 and the other student 404.

## Team follow-up

1. Run npm test in a disposable checkout with a test-only database account. The suite refreshes local evidence files.
2. During the 15-minute walkthrough, trace the handler in routes/borrowing.js, validation and storage. Compare the resulting record with the expectations above.
3. Confirm the [Group 5 revision](inspection-report.md) with their author before the 35-minute inspection. Record roles, observations and findings in the inspection report. Open issues for actual findings received.

No counterpart inspection, human test or merged-main rerun of these five new checks is claimed here.
