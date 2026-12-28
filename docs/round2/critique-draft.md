# Laboratory 1.4 | Round 2 critique of Group 5

**Source update** • [Group 5 code review](lab-1.4.md#group-5-source-review) confirms that tracking exists through the dashboard and request details. The video notes below refer to the recorded build.

**Prepared for the BorrowBuddy team to review**
Source • Group 5 equipment borrowing demonstration, appdev.mp4 (class recording, link omitted), 8:20. Review based on sampled visual playback, especially 4:03–5:49. Audio was not assessed. The steps below describe how to verify the observations in the recording. The separate source review above supplements these observations. Live review is pending.

## What worked well

Group 5 makes the impact of an approval easy to follow. At **4:53** the dashboard shows three items, one available, one borrowed and one under maintenance. At **5:17** the administrator sees one pending projector request and one active loan. At **5:22** the pending list is empty and there are two active loans. At **5:38** the dashboard shows zero available, two borrowed and one under maintenance. Both snapshots account for all three items. That is good evidence of consistency for this transaction.

The borrower can also inspect status, choose a date and request the available item from the same screen (4:03–4:14). Unavailable rows do not offer the same request action. The history screen at 5:49 gives staff a separate place to review past transactions.

## Findings for discussion

Severity estimates describe the practical impact of the visible design. The criteria below are review benchmarks, not claims that Group 5 violated its own unpublished requirements. No Round 1 comments were reported to our group, so no earlier defect is marked fixed or unresolved.

### R2-01 • Approval and pickup are difficult to distinguish

**Steps.** 1. Pause at 5:17 and identify the pending projector. 2. Follow the approval to 5:22. 3. Compare the active loans and the 5:38 dashboard.

**Result.** The projector appears in Active loans with a return action and the borrowed count increases. No separate pickup confirmation is visible in that sequence. If approval happens before collection, staff may have difficulty distinguishing a reserved item from one physically issued. The inventory arithmetic itself is correct.

**Criterion and severity.** Custody traceability, comparable to BorrowBuddy II.7–II.9. Potential Major if advance approval is allowed. If staff approve only at the counter, this may simply be an intentional workflow.

**Recommendation.** Distinguish reserved from issued equipment or record the handover time and staff member at approval. Demonstrate a no-show and show how the item becomes available again.

### R2-02 • The confirmation banner gives little detail for follow-up

**Steps.** 1. At 4:14 observe the date picker for the projector. 2. Read the success banner at 4:21. 3. At 4:31 compare it with the pending indicator below.

**Result.** The banner confirms submission for approval. No request number, equipment name or selected date is visible in the banner. The pending indicator helps, but a borrower with several requests cannot identify this one from the banner alone. The recording does not establish whether a reference exists elsewhere.

**Criterion and severity.** Feedback and record identification, comparable to II.8 and III.2. Minor usability issue.

**Recommendation.** Include the item, due date and a short reference linked to the pending record. Verify with two requests from the same student.

### R2-03 • The date field needs clearer context

**Steps.** 1. Locate the available projector at 4:03. 2. At 4:14 inspect the inline calendar beside the request button. 3. Compare the date control with the due-date information in the 5:17 administrator queue.

**Result.** The calendar is compact, but the recording does not make clear whether the student is choosing a pickup or return date. Screen-sharing resolution may contribute. This is not proof of a missing accessible label or a validation defect.

**Criterion and severity.** Clear form instructions, comparable to II.6 and III.2. Minor, provisional until checked at native resolution.

**Recommendation.** Use a persistent label such as “Return by” if that is the intended date. Ask a first-time borrower to explain the field before submitting, then verify that the same date appears in the queue.

## Remaining verification

Ask Group 5 to demonstrate pickup, a cancelled reservation and a return involving damaged equipment. Record actual results before revising severity. The video alone cannot establish server-side permissions, data security, concurrent stock handling or response times. The instructor's live review remains outstanding.

[Comparison, questions and speaking notes](comparison.md)


## Feedback for Group 5

The dashboard gives borrowers a useful way to follow their requests and open the details. One improvement would be to show the request number and a direct link immediately after submission. That would help a student distinguish two requests for the same equipment. A visible due-date label would also make the date easier to interpret. These suggestions come from the source comparison.
