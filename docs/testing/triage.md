# Handout triage exercise • proposed 16-hour window

ID | Problem | Severity | Priority | Hours | Cumulative | Decision and reason
---|---|---|---|---:|---:|---
H-01|A student can open any other student's request by changing the id in the URL|Critical|P1|2.0|2.0|Fix • Protect private records
H-04|Failed login attempts write the typed password to the server log|Critical|P1|1.0|3.0|Fix • Stop credential disclosure
H-05|The request form has no CSRF token; a saved copy of the form submits successfully from another site|Critical|P1|2.0|5.0|Fix • Prevent unauthorized changes
H-11|When the database is unreachable, the page shows the full stack trace with file paths and the database user|Critical|P1|1.0|6.0|Fix • Hide sensitive errors
H-07|Pressing F5 after submitting files a second, identical request|Major|P1|1.5|7.5|Fix • Prevent duplicate filings
H-10|The stylesheet removes focus outlines on every page|Major|P1|0.5|8.0|Fix • Restore visible focus
H-06|Request status is shown by colour alone; the pills carry no text|Major|P1|1.5|9.5|Fix • Make status readable without color
H-12|Logout is a GET link, so any page can log the user out with an image tag|Minor|P2|1.0|10.5|Fix • Protect session continuity
H-14|The staff queue shows submission times 8 hours behind (UTC instead of Philippine time)|Major|P2|2.0|12.5|Fix • Correct queue timing
H-13|A long purpose pushes the request table off the screen on phones|Minor|P2|1.0|13.5|Fix • Keep mobile controls visible
H-08|In the CSV export, names with ñ appear garbled when opened in Excel|Minor|P2|2.0|15.5|Fix • Preserve names in exported reports
H-02|The login page heading reads "Registar Office"|Trivial|P2|0.25|15.75|Fix • Correct a visible typo
H-03|The monthly report crashes with a 500 error when a month has no requests; only the office head uses it, at month end|Major|P3|3.0|15.75|Defer • The month-end report needs three hours and is outside the demonstration window.
H-09|The staff queue takes 9 seconds to load with 500 requests; NFR-01 requires 2 seconds|Major|P3|4.0|15.75|Defer • The four-hour performance fix exceeds the remaining time and needs a realistic load retest.
H-15|Bulk import of student accounts fails for files over 1,000 rows; the feature is planned for next semester and is not shown at the showcase|Minor|P4|5.0|15.75|Defer • Bulk import is scheduled for next semester.

Group triage discussion pending. Actual project issues are tracked separately in defect-log.md.