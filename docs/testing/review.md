# BorrowBuddy | Lab 1.1 review

[Requirements](requirements.md) · [Manual procedure](manual-guide.md) · [Test matrix](test-cases.md) · [AI assistance](ai-assisted-development-log.md) · [Defects](defect-log.md) · [Triage](triage.md)

The local evidence covers 36 numbered cases. TC-01–28 and TC-30–36 were rerun on isolated data. [First run](lab-current.txt) · [Second run](lab-repeat.txt) · [17 role scenarios](role-current.txt). TC-29 adds a separate browser check after the authentication layout change. The counts do not establish manual completion or full coverage of the instructor's Must requirements.

[Evidence index and manual retest sheet](lab-1.1.md)

## Reproducible findings

- DEF-008. Inventory Edit could not focus the name input. The [role tests](role-buttons.txt) exercise editing, saving and removal.
- DEF-009. A cancelled reservation could still show handover instructions. The same log records cancellation after approval.
- DEF-010. The loopback IP produced a domain error. [TC-29](../evidence/TC-29.txt) records the final URL and viewport width, followed by client height, content height, excess width and overflow mode.

## Decision

Ready for a group walkthrough. Before sign-off, reconcile priorities with the instructor, recover the original AI log, execute the manual field checks and attach genuine review and retest records. The hypothetical triage exercise is separate from the project defect list.
