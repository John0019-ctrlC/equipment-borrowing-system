# Handover to the next maintainer

Owner and escalation contact missing. Obtain access to the repository, hosting dashboard and database through the group account owner. Transfer secrets privately. Check /health and then access /borrowing/mine anonymously. Expect 200 and a redirect to /login. If startup fails inspect the deploy log, Node version, PORT, DB settings and permissions. Check sessions and a stable secret after restart. For failed sign-in verify reCAPTCHA and proxy HTTPS settings. For stale stock ensure a single Node instance, review audit history and reconcile with physical inventory.

Before a schema change stop writes, take an encrypted database backup and copy uploads. Test restoration in a separate schema. Deploy the reviewed revision, check the logs and run the smoke checklist. On failure restore the previous compatible build, database and uploads, then repeat the checks. Rotate exposed secrets immediately. Maintain a local demo for outages.

## Access and rotation checklist

Repository owner, DB administrator, hosting contact and Google project administrator must each confirm responsibility. Use provider invitations, verify access, then remove outgoing access after handover. Store production values in the host secret settings. Keep .env on developer machines only.

1. Back up app_state and uploads and record the working release and schema version. Restore both to a separate environment to confirm recovery.
2. For DB_PASS, provision a restricted service account, update DB_USER and DB_PASS together, restart and verify reads and a reversible test transaction. Retire the previous account only after verification.
3. For SESSION_SECRET, generate 48 random bytes privately, update the host and restart. Plan a sign-in window because existing sessions will expire.
4. For OAuth, create a replacement secret in the Google project and update GOOGLE_CLIENT_SECRET. Keep the exact callback registered. Verify with an approved school test account, then retire the previous secret.
5. For CAPTCHA, register the actual host domain, switch both keys together and test password login and signup. Retire the old pair only when no environment needs it.
6. Record the date, responsible person, health check and rollback decision. Never record the secret itself. For exposed values revoke promptly and investigate access.
