# Live Render retest • 28 December 2026, 13:03 UTC

The earlier health failure below cleared on retest. The hosting revision was not exposed by the endpoint.

```text
curl.exe -sS -w " GET /health HTTP %{http_code}" https://equipment-borrowing-system-huoq.onrender.com/health
{"status":"ok"} GET /health HTTP 200
curl.exe -sS -o NUL -w "GET /borrowing/mine HTTP %{http_code} %{redirect_url}" https://equipment-borrowing-system-huoq.onrender.com/borrowing/mine
GET /borrowing/mine HTTP 302 https://equipment-borrowing-system-huoq.onrender.com/login

node scripts/smoke-check.cjs https://equipment-borrowing-system-huoq.onrender.com
2026-12-28T13:03:50.152Z HTTPS CHECK https://equipment-borrowing-system-huoq.onrender.com
PASS GET /health 200
PASS GET /borrowing/mine 302 to /login
PASS GET /login 200
PASS GET /signup 200
```

Five authenticated browser steps still require live evidence. On an approved test account, capture registration, login, a request reference, the matching admin decision and the post-logout redirect. Redact personal data.

## Earlier Render HTTPS checks • 28 December 2026, 03:18 UTC

[Deployment](https://equipment-borrowing-system-huoq.onrender.com) • anonymous requests from Windows. Release revision unknown.

- curl GET /health returned 404, expected 200. The automated smoke script stopped at this check.
- curl GET /borrowing/mine returned 302 to https://equipment-borrowing-system-huoq.onrender.com/login as expected.
- Separate GET checks returned 200 on /, /login and /signup. Titles identify CCS OrgHub. Login HTML contained g-recaptcha but no /auth/google link.

Confirm the Render build against the intended BorrowBuddy release. The later HTTP checks are recorded above. Authentication and venue access have not been verified.

# Local smoke test • 27 December 2026

This is local Edge evidence from tests/rehearse.cjs using temporary MariaDB and invented data. [curl output](curl.txt) shows GET /health 200 and GET /borrowing/mine 302 with Location /login. Cookies omitted.

Task | Local observation | Evidence
---|---|---
Create an account | Registration opened the dashboard | [Student](signup.png)
Log in | Admin reached dashboard | [Admin](admin.png)
Submit a request | Confirmation displayed BR-0001 | [Reference](submit.png)
Review as admin | Approval appeared in the student's action list | [Review](review.png) · [Student view](approved.png)
Log out and revisit dashboard | Redirected to sign-in | [Login](logout.png)
Restart with unchanged secret | Session remained authenticated | [Restart](restart.png)

Repeat against the approved HTTPS URL after deployment. Record build, timestamp, device and redacted responses. Keep the local evidence separate.
