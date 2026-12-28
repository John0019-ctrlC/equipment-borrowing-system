# Lab 1.4 | Round 2 review and UAT handoff

The team has no confirmed Round 1 feedback or participant records yet. The [change table](critique-to-change.md) separates internal fixes from external feedback. The [Group 5 video critique](critique-draft.md) and [comparison](comparison.md) are preparation for an agreed live review.

## Group 5 source review

[Group 5 repository](https://github.com/Jopschool/equipment-borrowing-system/tree/2a85e02024ba602291288948f4a7f4d282c86d92) • revision `2a85e02024ba602291288948f4a7f4d282c86d92`. The recording may show a different build. These notes come from reading templates and routes. Live behavior and participant feedback remain unverified.

- **R2-01 — Approval and pickup.** The [approval instructions](https://github.com/Jopschool/equipment-borrowing-system/blob/2a85e02024ba602291288948f4a7f4d282c86d92/views/requests.ejs#L10-L16) describe checkout on approval. The [dashboard](https://github.com/Jopschool/equipment-borrowing-system/blob/2a85e02024ba602291288948f4a7f4d282c86d92/views/dashboard.ejs#L205-L208) counts approved items as currently borrowed. BorrowBuddy separates approval and handover. Ask whether Group 5 approves at the counter. A separate pickup state would help if the two events occur at different times.
- **R2-02 — Tracking exists.** The [success message](https://github.com/Jopschool/equipment-borrowing-system/blob/2a85e02024ba602291288948f4a7f4d282c86d92/routes/requests.js#L191-L193) identifies quantity and equipment. The [dashboard row](https://github.com/Jopschool/equipment-borrowing-system/blob/2a85e02024ba602291288948f4a7f4d282c86d92/views/dashboard.ejs#L228-L251) links to [details with a request number](https://github.com/Jopschool/equipment-borrowing-system/blob/2a85e02024ba602291288948f4a7f4d282c86d92/views/request-detail.ejs#L4). Showing that number and link in the confirmation would help distinguish repeat requests for the same item.
- **R2-03 — Date entry.** The [date field](https://github.com/Jopschool/equipment-borrowing-system/blob/2a85e02024ba602291288948f4a7f4d282c86d92/views/dashboard.ejs#L194-L197) has a visually hidden due-date label. The [detail page](https://github.com/Jopschool/equipment-borrowing-system/blob/2a85e02024ba602291288948f4a7f4d282c86d92/views/request-detail.ejs#L36-L38) displays the due date. Ask users what the date means before submission. If they confuse pickup and return, add a visible “Due date” prompt beside the field.

## Verify the video observations

Reference | Question for the agreed demonstration | What to record
---|---|---
R2-01 | How can a borrower tell approval from physical pickup? | Compare the same request immediately after approval and again after collection.
R2-02 | How can a borrower find a submission after dismissing the confirmation? | Note the reference, destination and steps to recover the record.
R2-03 | Which date is shown to a first-time borrower? | Ask what the label means and compare the displayed date with the resulting staff record.

For each item record the observed result, screenshot or timestamp, applicable requirement, severity, concrete recommendation and whether the original concern was confirmed or withdrawn. Leave unobserved outcomes pending.

## Record genuine sessions

Use [the role tasks](uat.md). Keep the original [CSV](uat-observations.csv) as a blank template. Work with a private copy that has no names, school IDs or account credentials. Record one row per participant and task with a code such as P1, task ID, positive elapsed seconds, yes/no for both completion and timeout and the actual DEF identifiers if any. Keep one attempt per pair in the measured set. Document exclusions separately.

Run Python 3 from the project root with the path to the private file.

```powershell
python scripts/uat-summary.py "path/to/private-observations.csv"
```

The calculator counts unaided successes over attempted tasks, includes timeouts in median elapsed time, and counts distinct linked DEF IDs. A blank sheet produces no rate. Resolve missing fields and duplicate attempts before copying the summary to uat.md. Review quotes and link all actual findings manually.

Finish the [sprint review](sprint-review.md) and [recording checklist](../../ROUND-2.md). Submit individual peer evaluations privately to the instructor.
