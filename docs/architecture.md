# Architecture

```mermaid
flowchart LR
 Browser --> Express --> Middleware --> Routes
 Routes --> Services --> Store[data/db.js] --> MySQL
 Routes --> Store
 Middleware --> Sessions --> MySQL
 Routes --> EJS --> Browser
```

server.js loads state before listening. app.js configures parsing, session cookies, CSRF and routes. middleware checks identity and roles. config supplies role navigation. routes processes HTTP requests and chooses Views templates. services implements validation, notifications, uploads and loan rules. data loads and saves collections using parameterized queries. Public contains client scripts and styles. db contains schema SQL. tests contains automated checks. docs holds evidence. A single server owns the in-memory snapshot. Writes go through a transaction before redirecting.
