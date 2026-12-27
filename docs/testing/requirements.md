# BorrowBuddy requirements and evidence

BorrowBuddy_UsersRequirements.pdf sections II, III and IV. The references below use the printed section and item numbers. Priorities were not supplied. UC labels follow the PDF. Screenshots are in docs/deployment. Local evidence is limited to the ZIP implementation.

Source | Requirement | Evidence or gap
---|---|---
II.1|Registration|Local signup.png and lab.spec.mjs
II.2|Login • UC-01|TC-23, admin.png. Invalid credentials TC-24 passed
II.3|Logout|logout.png and smoke-test.md
II.4|Equipment management|Inventory view tested. TC-25 add, edit and delete passed on unused stock
II.5|Catalog • UC-02|request.png
II.6|Borrowing request • UC-03|TC-12, 13, 21 and submit.png
II.7|Decision • UC-04|review.png and approved.png. TC-26 rejection and owner history passed
II.8|Records|TC-17, 19, 22
II.9|Returns • UC-05|Workflow inspection and stock reconciliation test
II.10|Validation|TC-01–10, 13, 21 and date checks
III.1|Security|TC-14–18 and recovery workflow
III.2|Usability|TC-23 keyboard check. UAT pending
III.3|Performance|Slow network timing pending
III.4|Reliability|Forced rollback and restart.png
III.5|Data integrity|Stock, cancellation and duplicate return tests
III.6|Compatibility|Edge desktop and phone-width emulation. Real devices pending
III.7|Maintainability|Architecture and test suite. Independent inspection pending
III.8|Availability|School-hours uptime pending deployment