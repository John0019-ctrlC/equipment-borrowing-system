# Laboratory 1.3 • study draft

Review against your experience and answer in your own words.

## 1. Why must the app read its port from process.env.PORT?

The host routes traffic to its assigned port. Ignoring it can make a working process unreachable.

## 2. What belongs in .env, and what belongs in .env.example?

Local values stay private in .env. The example lists keys with safe defaults and blank secrets.

## 3. A database password was pushed to GitHub. What do you do first, and why is deleting the file not enough?

Revoke or rotate the credential first. Earlier commits and downloaded copies can still contain it.

## 4. Why do sessions need a database store before you deploy?

A database preserves sessions across a server restart when the signing key remains stable.

## 5. Give two differences between a README and a user guide.

The README explains setup and maintenance to developers. The user guide teaches campus tasks through steps and screenshots.

## 6. What is the turnover note for, and who is it written for?

The next maintainer uses the turnover note to diagnose problems, recover data and roll back safely.