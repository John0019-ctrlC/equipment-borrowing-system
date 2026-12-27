# Laboratory 1.1 • study draft

Review against your experience and answer in your own words.

## 1. Distinguish error, defect, and failure, with one example of each from your system.

Assuming nonempty text was sufficient was an error. Missing length validation was the defect. Accepting abcd as a purpose was the resulting failure.

## 2. Give an example from your system at each of the four testing levels (unit, integration, system, acceptance).

Unit testing checks the purpose length. Integration checks submission and stock persistence. System testing follows the browser workflow. Acceptance testing asks a real student to complete a request unaided.

## 3. Why does every test case cite a requirement?

A requirement identifies the behavior we are defending and exposes missing coverage.

## 4. Give a low-severity, high-priority defect and explain why it is both.

A misspelled office name is cosmetic but urgent on the first screen of a public defense.

## 5. What makes a defect report reproducible?

Use the build, role, data, exact sequence, expected and actual results, and evidence so a second person can repeat it.

## 6. Why do AI-generated features need tests written by you, from the requirement?

Independent requirements reveal mistakes that generated code and generated tests may share.