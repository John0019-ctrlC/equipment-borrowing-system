# Mutation check

Each break was made one at a time, tested with npm test, then undone with git restore.

## M1 - Validation limit (lib/validation.js)
Change: quantity > item.available  ->  quantity > item.available + 200
Result: 2 failed, 20 passed
Failing tests:
- quantity 4 (above available) -> valid: false
- rejects too high a quantity with 422 and keeps what was typed

![M1](m1.png)

## M2 - Ownership check (routes/borrowing.js)
Change: removed b.userId !== req.user.id from the report-return route
Result: 2 failed, 20 passed
Failing tests:
- member s2 cannot report a return on borrowing 7, which belongs to s1
- member s1 sees their own borrowing but not another member's

![M2](m2.png)

## M3 - Role check (routes/borrowing.js)
Change: replaced requireRole('admin') on /requests with (req, res, next) => next()
Result: 1 failed, 21 passed
Failing test:
- a member is refused the admin requests page with 403

![M3](m3.png)
