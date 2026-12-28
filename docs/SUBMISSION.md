# BorrowBuddy · Equipment Borrowing System
**BSIT 3A · Group 6**

Johnlery Abarro · Ian Nash Antioquia · Rosie Coronel · Roselle Ramboyong

[Live application](https://equipment-borrowing-system-huoq.onrender.com/login) · [Repository](https://github.com/John0019-ctrlC/equipment-borrowing-system) · [Evidence checklist](LAB-CHECKLIST.md)

## Lab 1.1 · Manual testing and defect triage

The purpose field accepts 5 through 255 characters after trimming. The boundary tests distinguish 4 from 5 and 255 from 256. An invalid request must preserve input for correction. The ownership test uses a second student to verify that another student's request stays private. Missing form tokens must stop submission. These checks protect request accuracy and student records.

- [Requirements](testing/requirements.md) · [Case matrix](testing/test-cases.md) · [36 case evidence links](testing/lab-1.1.md)
- [AI assistance mapping](testing/ai-assisted-development-log.md) · [Defects](testing/defect-log.md) · [16-hour triage](testing/triage.md) · [Interactive checks](testing/interactive-retest.md)
- **Evidence pending** — [team retest sheet](testing/manual-retest.csv), independent repetition, confirmed priorities and original AI log. The retrospective log covers documented changes only.

## Lab 1.2 · Automated testing and inspection

On 28 December 2026, two runs of npm test on main b14a1cb each passed 43 Vitest tests and 10 Node test results. Each run used a disposable schema. The intentional write failure verifies that a failed approval rolls back stock and loan changes together. All three earlier mutations were caught.

- [Verbose runs](testing/test-run.txt) · [Mutation checks](testing/mutation-check.md) · [Route and boundary coverage](testing/lab-1.2.md) · [Inspection report](testing/inspection-report.md)
- Group 5 supports request tracking. Showing the ID immediately after submission would help distinguish duplicate requests. A visible due-date label would clarify which date the borrower must enter.
- **Evidence pending** — team walkthrough, timed inspection and exchanged report. No received findings are documented. Open one issue per actual finding received. Verify the separate Week 13 and Laboratory 14 prerequisites with the instructor.

## Lab 1.3 · Deployment and turnover

[Render](https://equipment-borrowing-system-huoq.onrender.com/) returned healthy JSON and redirected a signed-out visitor from personal loans to login. Login and signup forms also loaded. These checks verify public access. [Live admin login, inventory dialog and logout](deployment/smoke-test.md) passed. The [fresh clone rehearsal](deployment/clean-clone.md) also passed on the local machine.

- [Deployment record](deployment/deployment-record.md) · [HTTP and browser results](deployment/smoke-test.md) · [Audit](deployment/audit.txt) · [User guide](deployment/user-guide.md)
- [Setup](../README.md) · [Architecture](architecture.md) · [Schema](schema.md) · [Turnover](deployment/turnover.md)
- **Additional live evidence** — [BR-0004 return lifecycle](deployment/smoke-test.md): team member confirmed return closure and stock reconciliation (8/10 to 9/10). This is not UAT.
- **Evidence pending** — original live registration, member request and matching approval evidence, release and rollback details, and another group's [signed clean-clone record](deployment/clean-clone.md).

## Lab 1.4 · Round 2 evaluation

BorrowBuddy separates stock reservation from physical receipt. This allows staff to distinguish an approved request awaiting pickup from an item already in use. Group 5 describes checkout at approval. That design may suit immediate pickup. Compare the same delayed-pickup scenario during the live review before deciding which process better matches the counter.

- [Change history](round2/critique-to-change.md) · [Critique](round2/critique-draft.md) · [Comparison](round2/comparison.md) · [Source evidence](round2/lab-1.4.md)
- [Acceptance tasks](round2/uat.md) · [Observation sheet](round2/uat-observations.csv) · [Sprint review](round2/sprint-review.md) · [Presentation](round2/ROUND-2.md)
- **Evidence pending** — informal positive feedback is recorded in the change history. No dated Round 1 comments were supplied. Two UAT sessions were reported, both completed (10 and 15 minutes); see [UAT](round2/uat.md). Confirm participant eligibility, unaided task outcomes and specific button confusion; rehearse on the venue network. Each member sends a private peer evaluation directly to the instructor.
