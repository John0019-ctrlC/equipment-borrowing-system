# Verification record

Run on December 27, 2026 with Node 24, XAMPP MariaDB 10.4.32, and Microsoft Edge on Windows. The final run passed nine workflow groups plus their parent suite, with zero failures. All 61 JS and EJS files compiled. The standalone demo login returned HTTP 200.

| Procedure | Expected result verified |
|---|---|
| Bootstrap without demo mode | One administrator and a campus organization |
| Sign in under both roles | Dashboard and inventory rendered. Member denied operations and CSV with 403 |
| Submit past, impossible and overlong dates or invalid quantities | No loan inserted |
| Cancel before approval and after reservation | Both cancelled, five units available |
| Force the second database write to fail during approval | HTTP 503. Reload preserved all five units and the pending request |
| Approve, hand over, block late cancellation, confirm receipt, decline then approve extension | Three reserved, two available. Only approval changes the due date |
| Compare overdue reminder identifiers on consecutive days | Distinct daily reminder IDs |
| Report damage and loss, reject excessive counts, repeat confirmation, restore and service stock | Three available of four before repair, four after. Audit entry and CSV verified |
| Issue and redeem a password code | Old session lost access, reuse rejected, new password accepted |

## Reproduce

Run `npm.cmd test` against a local test server. Tests create a randomly named temporary schema and drop only that schema. They require CREATE DATABASE, DROP DATABASE and TRIGGER privileges for the test account. Set DB_PORT, DB_USER and DB_PASS as needed. The intentional rollback message is expected.

For optional browser checks install Playwright separately, make it available to Node and install Edge. In PowerShell set `$env:CHECK_BROWSER='1'` before running tests. The browser signs in, opens Operations, checks width at 1440 and 390 pixels and verifies that print mode shows the report and hides recovery. Screenshots are [desktop](docs/evidence/operations-1440.png) and [phone width](docs/evidence/operations-390.png).

The first phone-width capture showed navigation crowding the page. A compact scrollable navigation row and immediate width changes corrected it. The browser test waits for layout transitions and checks usable content width.

Outstanding manual checks include real phone and assistive technology use, physical print output, external Google and reCAPTCHA credentials, real-data migration, multi-user load, and production deployment. The HTTP suite covers selected workflows. Browser checks focus on Operations.
