# Round 2 recording checklist

Record a working demonstration with every member participating. Both groups must present their own implementation, evidence-based critique and rebuttal in one accessible MP4. Use at least 720p and clear audio. Aim for 15–20 minutes per group and 30–40 minutes total. Submit through the designated class platform by December 28.

Required naming pattern: SYSTEM NAME_GROUP 1 AND GROUP 2_FINAL PRESENTATION.mp4

## Suggested 18-minute segment

| Time | What to show |
|---|---|
| 0–2 min | Introduce each member, their role, campus users and the original midterm workflow. |
| 2–5 min | Pair actual midterm feedback and dated screenshots with changes and their reasons. |
| 5–10 min | Request three units, approve, hand over, confirm, extend, report one missing and one damaged, inspect, restore the repaired unit and export the report. Show counts before and after. |
| 10–13 min | Demonstrate a rejected date, role restriction, rollback test, phone layout, setup, help and known limitations. |
| 13–16 min | Present a counterpart strength, limitation, implementation difference and actionable suggestion with matching test inputs and timestamps. |
| 16–18 min | Defend design choices, acknowledge trade-offs and have each member explain their own work. |

## Evidence from the supplied version

| Earlier project file | Current evidence |
|---|---|
| routes/borrowing.js recorded an extension flag without an administrator decision | Operations can decline or approve and update the due date |
| data/db.js queued independent collection writes | Show the intentional rollback test and reloaded counts |
| Return confirmation restored every unit | Show mixed inspection, maintenance, repair and loss handling |
| Login displayed demo details by default | Show separate demo and ordinary setup with secrets hidden |

Verify the supplied version against your actual midterm before claiming a Round 1 comparison. Add the instructor's exact feedback, genuine counterpart demonstration evidence and individual contributions. Avoid showing passwords, codes or personal records in the recording.

## Prepare for Criteria 5 and 6

For each counterpart observation record the action, expected behavior, observed behavior, evidence timestamp, impact and recommendation. Apply the same scenario to your system. If a feature was not demonstrated, describe it as unverified. Give the other group an opportunity to respond.

Possible defense questions include why approval reserves stock, why staff verify returns, what happens when a save fails, and how daily reminders work. Demonstrate the relevant code or test and explain the remaining limits. The single-process design suits a small demonstration. More users would require a shared session store and database-level concurrency across instances.
