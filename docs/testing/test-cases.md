# Equipment borrowing test cases

Local run • 27 December 2026 • Node 24, MariaDB and Edge. **Automated observations only.** Manual execution, cold peer check, rotating group roles and signatures are missing. [Source mapping](requirements.md) uses the supplied requirements PDF. E1 maps to II.10, E2 to II.6 plus a lab health check, E3 to III.1, E4 to II.4/7/8/10 and E5 to III.2. Must labels are local assumptions only. The 5–255 limit is a project rule. AI entry numbers remain missing.

## Traceability

Requirement | Local priority | Cases
---|---|---
E1 Purpose length after trimming | Must | 01–10, 13
E2 Health and single submission | Must | 11–12
E3 Session and ownership | Must | 14–18
E4 Admin tools and stock | Must | 19–22
E5 Keyboard sign-in | Must | 23

## Repeatable procedure

Start a fresh local demo. In different browser profiles register Ana Test 1 and Ana Test 2 as students with ana1@example.test and ana2@example.test, LAB001 and LAB002, BSIT and the first organization. Use the same invented passphrase as tests/lab.spec.mjs. Review the draft terms before checking the registration box. Use the local demo administrator for Admin. A and B below mean these two student accounts. As A, request one Multimedia Projector for today, return today, purpose “Class video”, rules checked. Record the BR-0001 link from My Borrowings → Pending as L. For subsequent POSTs use today's dates, 1 unit, purpose “Video class”, notes blank and rules checked unless overridden. Inspect HTTP responses in Network. Run npm test on isolated data for automated equivalents. TC-01 to 10 call validPurpose directly to avoid native browser constraints. BB-AI references refer only to the [retrospective log](ai-assisted-development-log.md). The original team log is missing.

ID | Req | Category | Account and action | Expected | Actual | Result | AI | Evidence
---|---|---|---|---|---|---|---|---
TC-01|E1|Boundary|A • validate xxxx|false|false|Pass (automated)|Missing|[File](../evidence/TC-01.txt)
TC-02|E1|Boundary|A • validate xxxxx|true|true|Pass (automated)|Missing|[File](../evidence/TC-02.txt)
TC-03|E1|Boundary|A • validate x repeated 255 times|true|true|Pass (automated)|Missing|[File](../evidence/TC-03.txt)
TC-04|E1|Boundary|A • validate x repeated 256 times|false|false|Pass (automated)|Missing|[File](../evidence/TC-04.txt)
TC-05|E1|Boundary|A • validate empty string|false|false|Pass (automated)|Missing|[File](../evidence/TC-05.txt)
TC-06|E1|Boundary|A • validate x|false|false|Pass (automated)|Missing|[File](../evidence/TC-06.txt)
TC-07|E1|Boundary|A • validate ñ|false|false|Pass (automated)|Missing|[File](../evidence/TC-07.txt)
TC-08|E1|Boundary|A • validate O’Brien (ASCII apostrophe)|true|true|Pass (automated)|Missing|[File](../evidence/TC-08.txt)
TC-09|E1|Boundary|A • validate two spaces + abc + two spaces|false|false|Pass (automated)|Missing|[File](../evidence/TC-09.txt)
TC-10|E1|Boundary|A • validate two spaces + Class + two spaces|true|true|Pass (automated)|Missing|[File](../evidence/TC-10.txt)
TC-11|E2|Functional|Guest • GET /health|200 status ok|200 status ok|Pass (automated)|Missing|[File](../evidence/TC-11.txt)
TC-12|E2|Functional|A • submit standard request|303 to /equipment|303 to /equipment|Pass (automated)|Missing|[File](../evidence/TC-12.txt)
TC-13|E1|Negative|A • POST purpose abcd|422 retains abcd|422 retains abcd|Pass (automated)|Missing|[File](../evidence/TC-13.txt)
TC-14|E3|Security|Guest • GET /borrowing/mine|302 /login|302 /login|Pass (automated)|Missing|[File](../evidence/TC-14.txt)
TC-15|E3|Security|B • GET L|404|404|Pass (automated)|Missing|[File](../evidence/TC-15.txt)
TC-16|E3|Security|A • GET /operations|403|403|Pass (automated)|Missing|[File](../evidence/TC-16.txt)
TC-17|E3|Functional|A • GET L|200 BR-0001|200 BR-0001|Pass (automated)|Missing|[File](../evidence/TC-17.txt)
TC-18|E3|Security|A • test helper submits without token|403|403|Pass (automated)|Missing|[File](../evidence/TC-18.txt)
TC-19|E4|Functional|Admin • GET /operations/report.csv|200 BR-0001|200 BR-0001|Pass (automated)|Missing|[File](../evidence/TC-19.txt)
TC-20|E4|Functional|Admin • GET /operations|200 Send for service|200 Send for service|Pass (automated)|Missing|[File](../evidence/TC-20.txt)
TC-21|E4|Negative|A • request 6 of 5 available|422 Enter a quantity|422 Enter a quantity|Pass (automated)|Missing|[File](../evidence/TC-21.txt)
TC-22|E4|Functional|Admin • GET /borrowing/requests|200 BR-0001|200 BR-0001|Pass (automated)|Missing|[File](../evidence/TC-22.txt)
TC-23|E5|Accessibility|Admin • email, Tab, password, Tab, Enter|Dashboard opens|Dashboard opens|Pass (automated)|Missing|[File](../evidence/TC-23.png)
TC-24|II.2|Negative|Guest • ana1@example.test and incorrect|401 invalid credentials|401 invalid credentials|Pass (automated)|Missing|[Evidence](../evidence/TC-24.txt)
TC-25|II.4|Functional|Admin • add Demo tripod in Tools with 2 units, edit to 3, delete unused item|2 then 3 available then removed|2 then 3 available then removed|Pass (automated)|BB-AI-01|[Evidence](../evidence/TC-25.txt)
TC-26|II.7|Security|Admin • reject BR-0001 with Schedule conflict. Check closed list as A and B|Only A sees reason, stock unchanged|Only A sees reason, stock unchanged|Pass (automated)|BB-AI-02|[Evidence](../evidence/TC-26.txt)
TC-27|Supplement|Functional|Officer • Activity plan Science fair, Sound check, amount 0. Same organization adviser approves|Approved|Approved|Pass (automated)|Missing|[Evidence](../evidence/TC-27.txt)
TC-28|Supplement|Functional|Admin • post Lab notice, Room 41. A opens Notifications and marks all read|Visible and read state persisted|Visible and read state persisted|Pass (automated)|Missing|[Evidence](../evidence/TC-28.txt)
TC-29|II.1–2|Functional|Guest • open login and signup via 127.0.0.1 with both demo providers on, 320 and 1440 px|Redirect to localhost, Google link and checkbox visible without widget scrolling|Both pages redirected. Checkbox found, 78 px content in 78 px container, zero extra width at both sizes|Pass (automated rendering)|BB-AI-03|[Log](../evidence/TC-29.txt)
TC-30|II.1–2|Negative|Guest • Start Google sign-in then cancel in a simulated callback|School domain and correct redirect, guest stays signed out|Returned to login, dashboard unavailable|Pass (automated)|BB-AI-05|[Log](../evidence/TC-30.txt)
TC-31|II.1–2|Negative|Guest • Login with simulated failed CAPTCHA|400, no session|400, no account change, login required|Pass (automated)|BB-AI-05|[Log](../evidence/TC-31.txt)
TC-32|II.1–2|Negative|Guest • Register with simulated failed CAPTCHA|400, no new user|400, user count unchanged|Pass (automated)|BB-AI-05|[Log](../evidence/TC-32.txt)
TC-33|II.1|Boundary|Guest • register with 7 ASCII password characters and padded Peña O'Brien|400, no account|400, no account|Pass (automated)|BB-AI-05|[Log](../evidence/TC-33.txt)
TC-34|II.1|Boundary|Guest • register with 8 ASCII password characters and padded Peña O'Brien|302, created, name trimmed|302, created, name trimmed|Pass (automated)|BB-AI-05|[Log](../evidence/TC-34.txt)
TC-35|II.1|Boundary|Guest • register with 72 ASCII password characters and padded Peña O'Brien|302, created, name trimmed|302, created, name trimmed|Pass (automated)|BB-AI-05|[Log](../evidence/TC-35.txt)
TC-36|II.1|Boundary|Guest • register with 73 ASCII password characters and padded Peña O'Brien|400, no account|400, no account|Pass (automated)|BB-AI-05|[Log](../evidence/TC-36.txt)

## Additional execution still required

Manually repeat text and number fields with empty, one character, min, max, max+1, ñ, O'Brien and padded text. Include identity, announcements, borrowing, return, quantities, member, organization and inspection forms. Record agreed field limits where the PDF is silent, network results, focus visibility and screenshots. Do not sign off an untested field.

The separate workflow suite covers cancellation, atomic rollback, extension decisions, daily reminders, damage and loss, maintenance, audit history, export and password recovery. See [run log](test-run.txt). Dashboard allocation accuracy and print layout need independent manual confirmation against the missing AI log.

## Evidence update • 28 December 2026

[Two runs on b14a1cb](test-run.txt) · [AI-assisted interactive checks](interactive-retest.md) · [AI change mapping](ai-assisted-development-log.md). The manual peer sheet is separate. TC-29 retains the earlier provider layout check.
