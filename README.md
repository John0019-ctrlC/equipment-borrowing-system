# BorrowBuddy | Campus Equipment Borrowing System

BSIT 3A · Group 6

[Live application](https://equipment-borrowing-system-huoq.onrender.com/login) · [Laboratory submission index](docs/SUBMISSION.md) · [Evidence checklist](docs/LAB-CHECKLIST.md)

BorrowBuddy manages campus equipment requests, approvals, pickup, returns and inventory. The integrated application also supports organization events, QR attendance, reporting and compliance.

## Features

- Student registration, equipment requests and request tracking.
- Administrator approvals, stock reservations and handover.
- Receipt confirmation, extensions, return inspection and inventory reconciliation.
- Maintenance, activity history and CSV reporting.
- Role-based access and database-backed sessions.

## Team

| Member | Assigned contribution |
|---|---|
| Johnlery Abarro | Routing, documentation and testing |
| Ian Nash Antioquia | Database and testing |
| Rosie Coronel | Frontend and wireframes |
| Roselle Ramboyong | Frontend, wireframes and UI/UX |

## Technology

Node.js 24, Express, EJS, MySQL/MariaDB, Vitest and Supertest. Hosted on Render.

## Local setup

Install Git, Node.js 24 and MySQL/MariaDB (XAMPP is supported). Clone this repository, enter its folder and start MySQL.

```powershell
npm.cmd ci
Copy-Item .env.localhost.example .env
npm.cmd run demo
```

Copy the environment template only if .env does not already exist. Configure local database credentials privately. Open [localhost:3001/login](http://localhost:3001/login). Use invented demo data only.

For a separate installation, environment variables, production configuration and migration, follow [setup instructions](START-HERE.md), [technical reference](docs/technical-reference.md) and [migration guide](MIGRATION.md). Back up existing databases and uploads before migration.

## Documentation

| Topic | Reference |
|---|---|
| Lab 1.1–1.4 | [Submission index](docs/SUBMISSION.md) |
| Requirements and tests | [Test matrix](docs/testing/test-cases.md), [test results](docs/testing/test-run.txt) |
| Deployment | [Deployment record](docs/deployment/deployment-record.md), [smoke tests](docs/deployment/smoke-test.md) |
| User guide | [Student and staff guide](docs/deployment/user-guide.md) |
| System design | [Architecture](docs/architecture.md), [schema](docs/schema.md) |
| Presentation | [Round 2 guide](docs/round2/ROUND-2.md) |

## Testing

Run `npm test` using an isolated local database with temporary-schema and trigger privileges. See [verification instructions](TESTING.md). Never run tests against production data.

## Known issues

The localhost CAPTCHA key requires localhost. The demo redirects login and signup from the loopback IP. Complete Google sign-in and CAPTCHA verification with a real authorized account before the presentation. The dedicated database account still requires a host-level check. Single-instance storage limits scaling. Uploads need persistent storage. Offline notifications and admin self-service recovery remain unavailable. These require infrastructure and identity policy beyond the local rehearsal. Live administrator access and BR-0004 return closure were observed; original registration and approval evidence, independent clone and accessibility sign-off remain unverified. Two UAT sessions were reported; button confusion requires clarification and task-level results remain unverified. No real counterpart findings have been supplied.

## AI-use disclosure

Codex assisted with borrowing logic, Operations, recovery, security middleware, tests and documentation. The original README also discloses ChatGPT and Claude assistance. A [partial retrospective log](docs/testing/ai-assisted-development-log.md) is available. The original itemized log remains missing. The requirements PDF lists no priorities. Verify provisional mappings and personal contributions before submission.

## Licence

package.json declares ISC. Confirm ownership and permission with the group before public release.
