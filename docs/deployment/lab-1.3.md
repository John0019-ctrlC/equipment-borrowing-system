# Lab 1.3 | Deployment verification and handover

**Local rehearsal only.** The [snapshot](lab-1.3-local.txt) comes from a disposable copy of main 9be78a6 with a local database. It does not establish HTTPS availability, Google sign-in, CAPTCHA completion or a successful external clean clone.

## Repeat on the approved release

Run these commands in PowerShell from the project root. Use the real deployment origin when available. The checker makes anonymous GET requests, rejects non-local HTTP and never prints cookies or page bodies.

```powershell
$base = (Read-Host 'Deployment origin without trailing slash').TrimEnd('/')
node scripts/smoke-check.cjs $base
curl.exe -sS -o NUL -w "GET /health %{http_code}" "$base/health"
curl.exe -sS -o NUL -w "GET /borrowing/mine %{http_code} %{redirect_url}" "$base/borrowing/mine"
```

Expect a healthy response, a redirect to the same site's login and functional login and signup forms. Attach actual output to [smoke testing](smoke-test.md). Do not replace the local baseline. Record release commit, host, date, tester and rollback revision in [the deployment record](deployment-record.md).

## Live evidence register

Check | Evidence needed | Status
---|---|---
Registration | Redacted student dashboard after signup | Pending
Login | Correct role dashboard | Pending
Submission | New borrowing reference | Pending
Admin decision | Matching reference and changed status | Pending
Logout | Protected page redirects to login | Pending
Restart | Existing authenticated session remains valid | Pending

## Turnover

- Review the [audit](audit.txt), [schema](../schema.md), [migration plan](../../MIGRATION.md) and [architecture](../architecture.md).
- Verify the restricted database account, persistent uploads, correct OAuth callback and reCAPTCHA domain using the release host.
- Ask another group to follow the README without coaching. Attach a signed [clean-clone record](clean-clone.md) only after their session.
- Verify the [user guide](user-guide.md) against the hosted version and complete [turnover](turnover.md) with the account owners.
