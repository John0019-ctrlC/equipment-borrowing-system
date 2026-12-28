# DEF register

Local source inspection before changes, 27 December 2026. Windows, Node 24 and MariaDB. Found by Codex. [Integration PR #9](https://github.com/John0019-ctrlC/equipment-borrowing-system/pull/9) brought the project changes into main. Individual owners, reviewers and independent retests remain unconfirmed. Priority order follows the table. These are project observations, separate from hypothetical H cases.

ID | Severity | Priority | Steps and earlier result | Expected | Local fix and automated retest
---|---|---|---|---|---
DEF-001 | Critical | P1 | Inspect the original POST forms. No per-session token was checked. | Reject missing token with 403 | app.js and form templates, TC-18 passed
DEF-002 | Major | P1 | Sign in and restart Node with the previous memory store. Session state was held only in process memory. | Remain authenticated | MySQL store, [written local restart check](../deployment/smoke-test.md) passed as reported; duplicate screenshot removed, independent retest pending
DEF-003 | Major | P1 | Submit abcd as purpose. Earlier code checked only for missing text. | 422 and retained value | request-validation.js, TC-13 passed
DEF-004 | Major | P2 | Check the original success response. It used 302 without a reference in the message. | 303 and reference | TC-12 and [confirmation](../deployment/submit.png) passed
DEF-005 | Major | P1 | Run npm audit on the earlier driver tree. High severity mysql2 advisory. | No high findings | Updated and deduplicated mysql2, [audit](../deployment/audit.txt) passed

Evidence for TC numbers is indexed in [test cases](test-cases.md). Pre-fix observations are source-based except for the dependency audit. Group closure remains unverified.

## DEF-006 • Missing closed requests

Major / P2. Found during local ZIP review on 27 December 2026 by Codex. Reproduce by rejecting BR-0001 and opening My Borrowings as its owner. Original filters omitted rejected and cancelled records. Expected an owner-visible history. Added a closed list, rejection reason and corrected notification destination. TC-26 passed twice on Windows and MariaDB for rejection, privacy and unchanged stock. Cancellation is separately tested in the workflow suite. PR and human reviewer pending.

## DEF-007 • Global catalog search ignored the query

Major / P2. In the supplied build, entering Projector without a category returned the category screen because the query was only applied within a category. Search now matches name, specifications and category across inventory. Edge rehearsal tests the global search, availability filter and direct tracking link. See [search result](../deployment/available.png). PR and human review pending.

## DEF-008 • Inventory Edit caused a browser error

Major / P2 (proposed). Locally corrected. [Browser rerun](role-current.txt). Team approval, PR and independent retest pending.

The name input belongs to the edit form through its form attribute. Focus now uses the form elements collection. Verified edit, cancel, save and removal in Edge.

## DEF-009 • Cancelled reservation displayed as approved

Major / P2 (proposed). Locally corrected. [Browser rerun](role-current.txt). Team approval, PR and independent retest pending.

The request dialog now prioritizes cancelled and rejected states before handover guidance. Verified cancellation after approval and rejection details in Edge.

## DEF-010 • Local demo checkbox failed on the loopback IP

Major / P2 (proposed). Open the demo login via 127.0.0.1 with a key registered for localhost. Google displayed an unsupported-domain message. The widget also occupied 82 px in a 78 px container. Expected a usable checkbox without a nested scrollbar. The demo now redirects login and signup to localhost. The iframe uses block display. [TC-29](../evidence/TC-29.txt) confirms the checkbox rendered at both widths. Human verification and PR review pending.
