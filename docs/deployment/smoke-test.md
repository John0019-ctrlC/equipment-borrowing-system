# Local smoke test • 27 December 2026

The public HTTPS run is missing. This is local Edge evidence from tests/rehearse.cjs using temporary MariaDB and invented data. [curl output](curl.txt) shows GET /health 200 and GET /borrowing/mine 302 with Location /login. Cookies omitted.

Task | Local observation | Evidence
---|---|---
Create an account | Registration opened the dashboard | [Student](signup.png)
Log in | Admin reached dashboard | [Admin](admin.png)
Submit a request | Confirmation displayed BR-0001 | [Reference](submit.png)
Review as admin | Approval appeared in the student's action list | [Review](review.png) · [Student view](approved.png)
Log out and revisit dashboard | Redirected to sign-in | [Login](logout.png)
Restart with unchanged secret | Session remained authenticated | [Restart](restart.png)

Repeat against the approved HTTPS URL after deployment. Record build, timestamp, device and redacted responses. Keep the local evidence separate.
