# BorrowBuddy | Ano pa ang gagawin ng grupo?

**Unahin ang pag-integrate sa GitHub.** Gamitin ang [group repository](https://github.com/John0019-ctrlC/equipment-borrowing-system). I-compare ang ZIP sa kasalukuyang main sa hiwalay na branch bago mag-merge. Panatilihin ang existing work ng grupo. Huwag isama ang .env, credentials, private ratings at tunay na student records. I-record ang commit na ginamit sa bawat test.

[Rubric checklist](../LAB-CHECKLIST.md) · [Submission guide](../SUBMISSION.md) · [Setup](../../START-HERE.md)

## Lab 1.1 — Manual testing

May [36 test cases](../testing/test-cases.md), [defect log](../testing/defect-log.md), [triage exercise](../testing/triage.md) at [partial AI log](../testing/ai-assisted-development-log.md). Automated ang kasalukuyang results.

- [ ] Magtalaga at magpalit ng test lead, developer at recorder. Kumpirmahin ang Must priorities at mga aktuwal na AI-assisted feature. Kung wala ang dating log, ipaalam sa instructor na retrospective lang ang available.
- [ ] Sundin ang [manual guide](../testing/manual-guide.md). Patakbuhin ang cases at punan ang [53 field entries](../testing/manual-fields.csv). Idagdag ang dynamic fields na makikita sa browser. I-save ang redacted evidence bawat case, kasama ang actual result, tester at petsa.
- [ ] Ipaulit sa teammate ang cases nang walang coaching. Pagkasunduan ang 16-hour triage at dahilan ng deferrals. I-review ang Critical at P1 fixes sa PR. Pagkatapos ng merge, mag-retest at itala ang commit, reviewer at resulta.

## Lab 1.2 — Automated tests at inspection

Dalawang [npm test runs](../testing/test-run.txt) ang pumasa. May [tatlong mutation checks](../testing/mutation-check.md) at [role checks](../testing/role-current.txt). Hiwalay ang TC-29 browser check.

- [ ] I-run ulit ang npm test sa merged main gamit ang hiwalay na test DB. I-check ang Week 13 at Lab 1.1 deliverables. I-attach ang tunay na output at review links.
- [ ] Gawin ang 15-minute walkthrough ng sariling code. I-confirm sa Group 5 ang commit sa inspection report. Magdaos ng 35-minute inspection kasama ang author nila. Punan ang [report](../testing/inspection-report.md) at magpalitan ng findings.
- [ ] Para sa bawat finding na natanggap, gumawa ng issue, gamitin ang finding ID sa title at label na inspection. Itala ang aktuwal na links. Walang kailangang imbentuhing finding.

## Lab 1.3 — Deployment at turnover

May [local audit](../deployment/audit.txt), [Git history scan](../deployment/history-review.txt), [guide](../deployment/user-guide.md) at [turnover steps](../deployment/turnover.md). Hindi pa ito live deployment.

- [ ] Kumpirmahin ang account owners, host na may Node.js, persistent storage, MySQL at HTTPS. Gumamit ng restricted database user. Suriin ang flagged history kasama ang owners. Palitan ang anumang tunay na exposed credentials.
- [ ] I-deploy ang reviewed main. Itakda ang secrets sa host, OAuth callback sa live origin na may /auth/google/callback at CAPTCHA sa production domain. Huwag gumamit ng demo accounts. I-test ang totoong Google sign-in, CAPTCHA at sessions pagkatapos ng restart.
- [ ] Ulitin ang [smoke tests](../deployment/smoke-test.md) sa HTTPS. I-save ang dalawang curl output at screenshot ng bawat browser check. Kumpletuhin ang [deployment record](../deployment/deployment-record.md), README at turnover owners. Ipa-clean-clone sa ibang grupo nang walang coaching at kunin ang [signed record](../deployment/clean-clone.md).

## Lab 1.4 — UAT at Round 2

May [Group 5 video critique](../round2/critique-draft.md), [comparison](../round2/comparison.md), [UAT task cards](../round2/uat.md) at [sprint review](../round2/sprint-review.md). Walang specific Round 1 feedback na iniulat.

- [ ] I-confirm sa instructor kung paano itatala ang walang feedback. Kung may lumabas na original comments, idagdag lahat sa [change table](../round2/critique-to-change.md) kasama ang tunay na issue, decision, PR at evidence.
- [ ] Kumuha ng 2–3 intended users sa labas ng team. Maglaan ng 15 minuto bawat isa. I-record ang bawat task sa [worksheet](../round2/uat-observations.csv). Ilagay sa uat.md ang completion rate, median time, observations at defect links. I-triage at isara ang Critical at P1, i-update ang Known issues at tiyaking green ang main.
- [ ] Makipagkasundo sa Group 5 sa pinapayagang live review, oras at test accounts. Gawin ang 30-minute review sa napagkasunduang saklaw. Ihiwalay ang live observations sa video evidence. Gawin ang sprint review, rehearsal sa venue at [group recording](../round2/ROUND-2.md).
- [ ] Bawat miyembro ay magpapasa ng sariling peer evaluation nang pribado sa instructor. Huwag ilagay sa repository.

## Google Classroom

Sa bawat assignment na binuksan ng instructor, bawat miyembro ang mag-attach ng repository link at mag-click ng Turn in. Sa Lab 1.3, idagdag ang live HTTPS URL sa private comment. Walang na-upload, na-merge o na-Turn in sa paggawa ng ZIP na ito.
