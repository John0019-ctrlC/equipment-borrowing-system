# Live administrator test • 28 December 2026

[Render login](https://equipment-borrowing-system-huoq.onrender.com/login) · Windows in-app browser · AI-operated test with an authorized existing administrator account. Screenshots are cropped to exclude credentials and personal records.

Action | Observed outcome | Evidence
---|---|---
Complete reCAPTCHA and sign in | Passed. The browser opened /dashboard and displayed the administrator workspace. | [Dashboard](live/dashboard.jpg)
Open Equipment Inventory and choose Add Equipment | Passed. The dialog showed item, category, quantity, specification and photo controls. Cancel closed it and focus returned to Add Equipment. | [Empty form](live/inventory-dialog.jpg)
Open Borrowing Request | Passed. The protected queue displayed its filter and All Requests heading. No request was acted on. | Browser observation only
Log out, then reopen /dashboard | Passed. Both actions led to /login with blank fields. | [After logout](live/after-logout.jpg)

Two of the five required live browser outcomes were verified here. Registration, a new member request with reference and a matching privileged decision remain unverified on Render. The local rehearsal below covers those paths on test data. No production inventory or borrowing records were modified.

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

At the time of this earlier HTTP run, browser testing was pending. On an approved test account, capture registration, login, a request reference, the matching admin decision and the post-logout redirect. Redact personal data.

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
Restart with unchanged secret | Session remained authenticated | Written local observation only; the former screenshot duplicated signup.png and does not independently verify a restart.

Repeat against the approved HTTPS URL after deployment. Record build, timestamp, device and redacted responses. Keep the local evidence separate.

## Additional live lifecycle check — 28 December 2026

Team member Ian Nash Antioquia manually completed the return portion of synthetic request BR-0004 (one projector) on the hosted application. The earlier registration, submission and approval were reported by Codex and were not independently witnessed in this check.

| Observation | Result |
|---|---|
| Return Pending; handover and receipt/return report displayed | Observed; handover 13:25, receipt/report 13:26 as displayed |
| Operations > Extensions and returns; zero damaged and lost units | Observed |
| Administrator selected All units good | BR-0004 closed; Damaged: 0. Lost: 0 |
| Final request and inventory | Returned; confirmation queue 0; available stock increased from 8/10 to 9/10; administrator confirmation displayed 13:58 |

This is a team-operated functional smoke check, not independent UAT. Times are UI display values; timezone not verified. Screenshots were supplied in the team's chat but are not attached to this commit. Registration and original approval screenshots, host restart and independent signed clone remain pending.
