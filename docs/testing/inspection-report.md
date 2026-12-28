# Counterpart inspection • team session pending

[Group 5 repository](https://github.com/Jopschool/equipment-borrowing-system/tree/2a85e02024ba602291288948f4a7f4d282c86d92) at commit `2a85e02024ba602291288948f4a7f4d282c86d92`. Confirm this revision with the author before the session.

Suggested walkthrough • Follow the [submission redirect](https://github.com/Jopschool/equipment-borrowing-system/blob/2a85e02024ba602291288948f4a7f4d282c86d92/routes/requests.js#L191-L193) to the [tracking table](https://github.com/Jopschool/equipment-borrowing-system/blob/2a85e02024ba602291288948f4a7f4d282c86d92/views/dashboard.ejs#L228-L251) and [request number](https://github.com/Jopschool/equipment-borrowing-system/blob/2a85e02024ba602291288948f4a7f4d282c86d92/views/request-detail.ejs#L4). Ask the reader to identify which row matches a second submission for the same item. Record the actual outcome during inspection.

The module, date, 35-minute review, author, reader, inspector, recorder and moderator are unconfirmed. No findings received or issued. Conduct a separate 15-minute team walkthrough of routes/borrowing.js and data/db.js first.

Check SQL parameters, escaping, validation, ownership and roles, safe errors, secret handling, naming, function scope, AI coverage and traceability. Record observations before discussing fixes.

Finding | File and line | Checklist item | Severity | Observation | Evidence | Issue
---|---|---|---|---|---|---
SRC-01 | routes/requests.js 191–193 | Traceability | Minor | The confirmation names the item and quantity. Two requests for the same item may be difficult to distinguish. Include the request number or a direct link. | [Source comparison](../round2/lab-1.4.md#group-5-source-review) | Internal observation
SRC-02 | views/dashboard.ejs 194–197 | Usability | Minor | The due-date label is visually hidden. A visible label would distinguish it from the pickup date. | [Date input](../round2/lab-1.4.md#group-5-source-review) | Internal observation

These two observations are from AI-assisted source review. Severity is provisional. The formal inspection and counterpart response are outstanding.

Exchange reports, then log one inspection-labelled GitHub issue per received finding. No exchange or issue creation claimed.

## Preparation for the BorrowBuddy walkthrough

Use the real integrated revision. In the first five minutes trace a new request through routes/borrowing.js and services/request-validation.js. In the next five trace the SQL transaction in data/db.js and use the rollback test to explain the effect of a failed write. In the final five ask the recorder to identify where the request reference, status and available quantities are verified. The [test results](lab-repeat.txt) are supporting evidence only.

## Counterpart record to complete during the session

Repository and commit ____ · Date and duration ____ · Module ____
Author from counterpart ____ · Reader ____ · Inspector ____ · Recorder ____ · Moderator ____
Critical ____ · Major ____ · Minor ____ · Report exchanged on ____ · Received findings and issue links ____

Keep a separate row per observation with a precise file and line number. The Campus Lost and Found repository is a formatting reference. It has not been identified as the assigned counterpart.

## Submission status

The two existing AI-assisted source findings above are retained as preliminary inspection evidence. Recommended changes: include a request reference or tracking link in the confirmation and make the due-date label visible. Formal team inspection, report exchange and received findings remain unconfirmed; no counterpart issue or attendance is claimed.
