# Database dictionary

Table | Column | Type and constraint | Purpose
---|---|---|---
app_state | collection_name | VARCHAR(64) PK | Unique collection identifier
app_state | payload | LONGTEXT NOT NULL | JSON array of records
app_state | updated_at | TIMESTAMP automatic | Last write
sessions | session_id | VARCHAR(128) PK | Opaque identifier
sessions | expires | INT UNSIGNED NOT NULL | Expiry epoch seconds
sessions | data | MEDIUMTEXT nullable | Serialized private session

Logical links are application-managed. users.orgId references orgs.id. borrowings.userId references users.id and borrowings.equipmentId references equipment.id. One student and one inventory type can each have many loans. Quantity is positive. Total equals available plus service plus allocated units. Lost units leave total. Loans move from pending to approved or rejected, with cancellation before handover and return after inspection. approvals stores officer and adviser decisions. announcements stores updates. audit holds the last 1,000 administrator changes. Legacy events, registrations, attendance and reports collections may be empty. There are no relational foreign keys between JSON records.

Apply db/schema.sql to an empty schema. The test runner creates a random schema from scratch and drops only that temporary schema afterward. The shared provisioning file never drops production tables.
