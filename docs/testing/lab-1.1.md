# Lab 1.1 | Evidence index and manual retest

The [test matrix](test-cases.md) records earlier automated checks. The table below indexes local artifacts for each case. A linked file does not establish that a classmate performed a manual run.

[Interactive retest observations](interactive-retest.md) • keyboard login, operations and inventory.

## Coverage by category

- Boundary — 14 cases
- Functional — 10 cases
- Negative — 6 cases
- Security — 5 cases
- Accessibility — 1 cases

## How to record the group run

1. Choose a revision and assign the lead, operator and recorder. Use the [manual guide](manual-guide.md) and [field worksheet](manual-fields.csv).
2. Copy [the run sheet](manual-retest.csv) for the session. Record actual observations before deciding pass or fail. Save a separate redacted file for each manual attempt.
3. For a failure, record a [defect](defect-log.md), then add the reviewer, PR and post-merge evidence. Use [triage](triage.md) for the separate exercise. Keep [AI mapping](ai-assisted-development-log.md) distinct from individual authorship.

## Evidence lookup

Case | Requirement | Check | Existing automated artifact
---|---|---|---
TC-01 | E1 | A • validate xxxx | [TC-01.txt](../evidence/TC-01.txt)
TC-02 | E1 | A • validate xxxxx | [TC-02.txt](../evidence/TC-02.txt)
TC-03 | E1 | A • validate x repeated 255 times | [TC-03.txt](../evidence/TC-03.txt)
TC-04 | E1 | A • validate x repeated 256 times | [TC-04.txt](../evidence/TC-04.txt)
TC-05 | E1 | A • validate empty string | [TC-05.txt](../evidence/TC-05.txt)
TC-06 | E1 | A • validate x | [TC-06.txt](../evidence/TC-06.txt)
TC-07 | E1 | A • validate ñ | [TC-07.txt](../evidence/TC-07.txt)
TC-08 | E1 | A • validate O’Brien (ASCII apostrophe) | [TC-08.txt](../evidence/TC-08.txt)
TC-09 | E1 | A • validate two spaces + abc + two spaces | [TC-09.txt](../evidence/TC-09.txt)
TC-10 | E1 | A • validate two spaces + Class + two spaces | [TC-10.txt](../evidence/TC-10.txt)
TC-11 | E2 | Guest • GET /health | [TC-11.txt](../evidence/TC-11.txt)
TC-12 | E2 | A • submit standard request | [TC-12.txt](../evidence/TC-12.txt)
TC-13 | E1 | A • POST purpose abcd | [TC-13.txt](../evidence/TC-13.txt)
TC-14 | E3 | Guest • GET /borrowing/mine | [TC-14.txt](../evidence/TC-14.txt)
TC-15 | E3 | B • GET L | [TC-15.txt](../evidence/TC-15.txt)
TC-16 | E3 | A • GET /operations | [TC-16.txt](../evidence/TC-16.txt)
TC-17 | E3 | A • GET L | [TC-17.txt](../evidence/TC-17.txt)
TC-18 | E3 | A • test helper submits without token | [TC-18.txt](../evidence/TC-18.txt)
TC-19 | E4 | Admin • GET /operations/report.csv | [TC-19.txt](../evidence/TC-19.txt)
TC-20 | E4 | Admin • GET /operations | [TC-20.txt](../evidence/TC-20.txt)
TC-21 | E4 | A • request 6 of 5 available | [TC-21.txt](../evidence/TC-21.txt)
TC-22 | E4 | Admin • GET /borrowing/requests | [TC-22.txt](../evidence/TC-22.txt)
TC-23 | E5 | Admin • email, Tab, password, Tab, Enter | [TC-23.png](../evidence/TC-23.png)
TC-24 | II.2 | Guest • ana1@example.test and incorrect | [TC-24.txt](../evidence/TC-24.txt)
TC-25 | II.4 | Admin • add Demo tripod in Tools with 2 units, edit to 3, delete unused item | [TC-25.txt](../evidence/TC-25.txt)
TC-26 | II.7 | Admin • reject BR-0001 with Schedule conflict. Check closed list as A and B | [TC-26.txt](../evidence/TC-26.txt)
TC-27 | Supplement | Officer • Activity plan Science fair, Sound check, amount 0. Same organization adviser approves | [TC-27.txt](../evidence/TC-27.txt)
TC-28 | Supplement | Admin • post Lab notice, Room 41. A opens Notifications and marks all read | [TC-28.txt](../evidence/TC-28.txt)
TC-29 | II.1–2 | Guest • open login and signup via 127.0.0.1 with both demo providers on, 320 and 1440 px | [TC-29.txt](../evidence/TC-29.txt)
TC-30 | II.1–2 | Guest • Start Google sign-in then cancel in a simulated callback | [TC-30.txt](../evidence/TC-30.txt)
TC-31 | II.1–2 | Guest • Login with simulated failed CAPTCHA | [TC-31.txt](../evidence/TC-31.txt)
TC-32 | II.1–2 | Guest • Register with simulated failed CAPTCHA | [TC-32.txt](../evidence/TC-32.txt)
TC-33 | II.1 | Guest • register with 7 ASCII password characters and padded Peña O'Brien | [TC-33.txt](../evidence/TC-33.txt)
TC-34 | II.1 | Guest • register with 8 ASCII password characters and padded Peña O'Brien | [TC-34.txt](../evidence/TC-34.txt)
TC-35 | II.1 | Guest • register with 72 ASCII password characters and padded Peña O'Brien | [TC-35.txt](../evidence/TC-35.txt)
TC-36 | II.1 | Guest • register with 73 ASCII password characters and padded Peña O'Brien | [TC-36.txt](../evidence/TC-36.txt)
