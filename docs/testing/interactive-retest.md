# Interactive checks • 28 December 2026

Codex operated the in-app browser on Windows against an isolated demo with providers off. Application baseline 9be78a6, combined with PR heads e91d5e0, 963ec4d, 83849c2 and 56c3f07. These observations are AI-assisted QA. No student, independent reviewer or counterpart participated.

Case | Observed result | Assessment
---|---|---
TC-23 | Starting in Email, Tab focused Password, then Tab focused Sign in. Enter opened /dashboard for the demo administrator. | Pass
TC-20 | The administrator opened Operations from the dashboard and found Send for service buttons. A separate HTTP status check is covered by the automated suite. | UI portion observed
TC-25 | Inventory began with seven items. Added Demo tripod in Tools & Maintenance. Total and available both showed 2, then 3 after Save. Confirmed deletion. Seven items remained and no tripod row matched. | Pass

The blank manual sheet remains available for the team's own run. Other cases were not individually repeated in this interactive session. Automated regression on the combined copy passed 43 Vitest tests, 10 Node test results and 17 Edge role scenarios. Local smoke checks returned 200 for health, login and signup and redirected anonymous access to personal loans to login (302).
