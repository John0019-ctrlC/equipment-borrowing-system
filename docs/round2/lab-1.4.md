# Lab 1.4 | Round 2 review and UAT handoff

The team has no confirmed Round 1 feedback or participant records yet. The [change table](critique-to-change.md) separates internal fixes from external feedback. The [Group 5 video critique](critique-draft.md) and [comparison](comparison.md) are preparation for an agreed live review.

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
