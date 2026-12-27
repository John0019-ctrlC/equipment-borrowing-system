# Laboratory 1.2 • study draft

Review against your experience and answer in your own words.

## 1. What does an integration test cover that a unit test does not?

Integration verifies interactions between routing, sessions, validation and persistent storage. A unit check isolates one rule.

## 2. Why must app.js export the app instead of calling listen?

Exporting the app lets Supertest run requests without competing for a fixed port.

## 3. Why does the helper read the _csrf field instead of switching CSRF off in tests?

Real tokens exercise the same session checks as the browser. Disabling them hides broken form protection.

## 4. Explain the mutation check in one sentence.

Temporarily change one rule, verify the intended test fails, restore the rule and rerun.

## 5. Why is 100% coverage not proof of a good suite?

Running a line says nothing about whether the assertion checks the correct result.

## 6. Name the five inspection roles and the rule about fixes.

The author clarifies, reader paraphrases, inspector checks, recorder documents and moderator manages time. Record first and fix after inspection.