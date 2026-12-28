[Current submission index](SUBMISSION.md) • For dates and evidence, use the linked run records.

# BorrowBuddy | Labs 1.1–1.4

Gamitin ang bawat row para hanapin ang ebidensiya sa ZIP. Ang Local ay resulta sa laptop. Ang Draft at Partial ay kailangan pang repasuhin o kumpletuhin. Ang Missing ay walang kumpirmadong ebidensiya. Walang ipinapalagay na naipasa na sa GitHub o Classroom.

[Classroom instructions](SUBMISSION.md) · [Setup](../START-HERE.md) · [Review](testing/review.md)

## Lab 1.1

Instructor deliverable | Status | Evidence or next step
---|---|---
docs/testing/test-cases.md — at least 15 cases, every Must requirement covered, all four categories present | Partial | [test-cases.md](testing/test-cases.md) — 36 cases. Confirm Must priorities.
Every case executed, with Actual, Result, and an evidence file in docs/evidence/ | Partial | [manual-guide.md](testing/manual-guide.md) — Group execution and per-case manual evidence pending.
AI-code test cases — at least one per generated feature in your AI log | Partial | [ai-assisted-development-log.md](testing/ai-assisted-development-log.md) — Reconcile with the original team log.
docs/testing/defect-log.md — every failure in the DEF format, with severity and priority | Partial | [defect-log.md](testing/defect-log.md) — Confirm owners and retests.
docs/testing/triage.md — the triage exercise, ordered, with deferrals justified | Draft | [triage.md](testing/triage.md) — Confirm the 16-hour plan with the team.
Every Critical and P1 defect fixed through a pull request and retested | Missing | [review.md](testing/review.md) — Supply real PRs and independent retests.

## Lab 1.2

Instructor deliverable | Status | Evidence or next step
---|---|---
app.js exports the app; server.js starts it | Local | [app.js](../app.js) — See also server.js.
Separate test database; .env.test ignored, .env.test.example committed | Local | [.env.test.example](../.env.test.example) — Use an isolated test database.
At least 10 unit tests, including the four-value boundary set | Local | [test-run.txt](testing/test-run.txt) — Review boundary assertions.
At least 6 route tests covering all six required cases | Local | [test-run.txt](testing/test-run.txt) — Check the six required route scenarios against the suite.
docs/testing/test-run.txt — verbose output, zero failures, run twice | Local | [test-run.txt](testing/test-run.txt) — Two fresh local runs for TC-01–28 and TC-30–36. TC-29 has separate browser evidence. [History scan](deployment/history-review.txt) and [two local starts](deployment/release-check.txt). Repeated twice on main b14a1cb.
docs/testing/mutation-check.md — three mutations, each caught | Local | [mutation-check.md](testing/mutation-check.md) — Three disposable mutations with logs.
docs/testing/inspection-report.md — your report on the counterpart repository | Partial | [inspection-report.md](testing/inspection-report.md) — Two preliminary source findings; formal inspection and exchange pending.
One GitHub issue opened per finding you received | Missing | [inspection-report.md](testing/inspection-report.md) — Attach issue URLs after receiving findings.
Week 13 and Laboratory 14 deliverables in the repository (graded together in Laboratory Task 5) | Partial | [review.md](testing/review.md) — Collect Week 13 evidence and verify the merged branch.

## Lab 1.3

Instructor deliverable | Status | Evidence or next step
---|---|---
Portability: process.env.PORT, no hard-coded host or credentials, no absolute paths, engines declared | Partial | [audit.txt](deployment/audit.txt) — Recheck the production configuration on the target host.
Database-backed session store; survives a restart | Local | [smoke-test.md](deployment/smoke-test.md) — Repeat the session restart check on the host.
.env.example complete; real SESSION_SECRET stored only on the host | Partial | [.env.example](../.env.example) — Host configuration unverified. Never upload .env.
docs/deployment/audit.txt | Local | [audit.txt](deployment/audit.txt) — [History scan](deployment/history-review.txt) and [two local starts](deployment/release-check.txt). Repeated twice on main b14a1cb.
A live, reachable HTTPS URL | Verified | [Render login](https://equipment-borrowing-system-huoq.onrender.com/login) — [HTTP checks passed](deployment/smoke-test.md).
docs/deployment/smoke-test.md — two curl results and five browser checks | Partial | [smoke-test.md](deployment/smoke-test.md) — BR-0004 return closure and stock reconciliation documented; original registration and approval evidence pending.
README.md with every required section | Partial | [README.md](../README.md) — Add the confirmed live link and deployment limitations.
docs/deployment/user-guide.md — by task, invented data only | Draft | [user-guide.md](deployment/user-guide.md) — Validate instructions on the hosted build.
docs/architecture.md, docs/schema.md, docs/deployment/deployment-record.md, docs/deployment/turnover.md | Partial | [architecture.md](architecture.md) — Check [schema](schema.md), [deployment](deployment/deployment-record.md) and [turnover](deployment/turnover.md).
Clean-clone test record signed by another group (scan or photo in docs/deployment/) | Missing | [clean-clone.md](deployment/clean-clone.md) — Another group must perform and sign the check.

## Lab 1.4

Instructor deliverable | Status | Evidence or next step
---|---|---
docs/round2/critique-to-change.md — every Round 1 item, with issue and pull-request links and evidence | Draft | [critique-to-change.md](round2/critique-to-change.md) — No specific Round 1 feedback reported. Confirm with the instructor how to record this. Link only genuine issues and PRs.
All Critical and P1 defects closed; npm test green on main | Partial | [role-regression.txt](testing/role-regression.txt) — Local runs only. Verify main and Critical or P1 closure.
docs/round2/uat.md — at least two intended users, with completion, time, findings, and the defects produced | Partial | [uat.md](round2/uat.md) — Two reported completed sessions; eligibility and task-level observations pending.
Deployed URL working and rehearsed on the venue network | Partial | [deployment-record.md](deployment/deployment-record.md) — Rehearse on the venue network.
README Known issues updated | Draft | [README.md](../README.md) — Update after UAT.
docs/round2/critique-draft.md — the Round 2 critique of the counterpart group's system | Draft | [critique-draft.md](round2/critique-draft.md) — Use [Group 5 comparison](round2/comparison.md) and verify live observations.
Peer evaluation submitted individually and privately | Private | [SUBMISSION.md](SUBMISSION.md) — Each member submits privately to the instructor. Keep ratings out of Git.
