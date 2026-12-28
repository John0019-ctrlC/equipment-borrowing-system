# BorrowBuddy and Group 5 | Lab 1.4 comparison

**Source update** • [Group 5 code review](lab-1.4.md#group-5-source-review) confirms that tracking exists through the dashboard and request details. The video notes below refer to the recorded build.

[Video evidence and findings](critique-draft.md) · [BorrowBuddy test results](../testing/test-run.txt) · [Local browser evidence](../deployment/smoke-test.md)

| Task | Group 5 recording | BorrowBuddy ZIP build | Practical trade-off |
|---|---|---|---|
| Select an item | 4:03–4:14 shows a date picker and request action within the inventory row. | The [request form](../deployment/request.png) separates quantity, needed date, return date and purpose. | Group 5 keeps the user in the list. BorrowBuddy captures more context but asks for more input. |
| Check submission | 4:21–4:31 shows a success banner and pending indicator. | [Confirmation](../deployment/submit.png) shows BR-0001. TC-17 checks the owner's detail view. | A short reference helps the office locate an individual transaction. The updated confirmation includes a [Track request link](../deployment/tracking.png). |
| Approve a loan | 5:17–5:22 shows pending and active rows together. Approval moves the projector to Active loans. | [Approval](../deployment/approved.png) reserves stock. Staff record handover and the borrower confirms receipt before the loan becomes active. | Group 5 offers a shorter visible process. BorrowBuddy separates custody from allocation, but unconfirmed pickups require follow-up. |
| Reconcile stock | 4:53 and 5:38 show one fewer available and one more borrowed. Maintenance stays at one. | The workflow suite checks rollback and mixed returns. Three units issued, one damaged and one lost leaves one usable unit returned. | Both approaches expose allocation. Group 5's handling of mixed returns remains an open question. |
| Review records | 5:49 shows a history table with past transactions. | [TC-19](../evidence/TC-19.txt) checks CSV output and [TC-26](../evidence/TC-26.txt) checks owner-specific rejection history. | A history view supports quick review. Export is useful for reconciliation. Group 5's export support was not verified. |

## Suggested presentation wording

“Group 5 showed a clear approval workflow. We followed the projector from the pending queue into active loans and verified that the dashboard still accounted for all three items. Our question concerns the time between approval and pickup. If the student never collects the projector, how does the custodian distinguish a reservation from an issued loan? BorrowBuddy separates those steps, which gives us a clearer custody record but requires additional confirmations. We would also adopt Group 5's idea of keeping availability and requesting close together.”

## Questions and rebuttal

- **Why require extra confirmation?** Approval reserves the unit. Handover documents staff action. Receipt records the borrower's acknowledgment. For immediate counter service, the shorter Group 5 workflow may be sufficient.
- **Does an approval reduce availability twice?** No. BorrowBuddy reserves at approval. Receipt changes the recorded stage without deducting stock again. Show the automated approval and return sequence.
- **Can we say Group 5 has no return inspection?** No. The recording shows a return action. Ask for a demonstration of the resulting condition and stock changes before making a finding.
