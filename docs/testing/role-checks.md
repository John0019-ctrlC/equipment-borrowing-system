# Role checks

See role-buttons.txt for the 17 Edge scenarios and role-regression.txt for the unit and integration checks. The rollback error in the log is intentional. Layout checks sampled 156 views with zero flags.

Run node tests/role-buttons.cjs with Playwright and Edge installed and an isolated local MariaDB instance selected by DB_PORT. The test creates and drops a random test schema. Leave port 33551 free.

Coverage includes Admin, Student, Officer and Adviser. Print invocation was simulated. External Google OAuth, reCAPTCHA, email delivery and physical printing were not verified. This is scenario coverage, not an exhaustive check of every possible state.

The original test run disabled both providers. For optional demo activation see [local setup](../../START-HERE.md). For normal server startup configure GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI (ending in /auth/google/callback), RECAPTCHA_SITE_KEY and RECAPTCHA_SECRET_KEY privately in .env. Production password login requires reCAPTCHA configuration.
