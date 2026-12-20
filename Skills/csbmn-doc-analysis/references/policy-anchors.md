# Board policy anchors

Carried over from the create-html skill (routing tables as read 2026-11-15). The procedure, date rule, body rule, flag requirements and severity rules apply unchanged. The subsections about HTML pages were dropped; SKILL.md says how policy citations appear in the DOCX report.

The board's adopted policies are a source to check the record against, beside statute and GASB (project convention set by Kevin, 2026-11-15). The check covers two things: what was said and done in the meeting (the dialogue CSV), and what the documents say (the agenda, each packet document, the minutes). A board that departs from its own written rule is a finding a citizen can verify, and one the statutes often do not reach.

**Source.** The policy index is the Google Doc `1JmygIGNaVc8ZfaQWtoIA25tRaBGw2Oh5k5ARsGlreqg`, titled "Claremont SB Policies (for Web)": https://docs.google.com/document/d/1JmygIGNaVc8ZfaQWtoIA25tRaBGw2Oh5k5ARsGlreqg/edit. Its H1 headings are Sections A through L. Each entry is one or more links (policy code and title, each pointing to that policy's own Google Doc, Word file or PDF in Drive) followed by a date in parentheses. A `-R` suffix marks a regulation or procedure, `-F` a form, `-S` an SAU-level document.

**Procedure.**

1. Read the index with `mcp__Google_Drive__read_file_content` on the ID above, every run. The index changes: policies are added, revised and re-dated. It is about 50 KB; if the result is saved to a tool-results file, search that file for the codes and topics you need instead of reading it whole. Note the date you read it.
2. Choose the policies the meeting touches. Start from the routing table below, then search the index titles for the meeting's own subjects (a field trip vote points to IJOA, a bullying report to JICK). A typical meeting needs two to six policies. Do not read the whole manual.
3. Read each chosen policy's full text with `read_file_content` on the file ID in its index link (the string after `/d/`, or after `open?id=`). `WebFetch` on a docs.google.com URL returns nothing usable (`Scripts/html_briefing.md` §25a). If the project folder holds `policy-consolidator/policy-cache/manifest.json` (the csb-policy-consolidator cache), a cached copy may stand in for the live read only when its manifest `index_date` equals the date now printed in the index.
4. Read the policy's own "District Policy History" block. The index date is the latest revision, not the adoption date (`Scripts/html_briefing.md` §18).
5. Before reading, search `Scripts/html_briefing.md` and `Scripts/pending_legal_anchors.md` for an earlier reading of the same policy (BEDH, BEDG, BBBH-S and DIE are there). Reuse it when the index date has not changed since that reading; otherwise read the live document again.

**Date rule: which text bound the board that night.** The linked document holds the current text only. Compare the policy's history with the meeting date:

- Adopted and last revised on or before the meeting date: the text applies. Flag normally.
- Revised after the meeting date: the current wording may differ from what was in force. Use it for a departure flag only when the earlier text is available (a first-reading or second-reading copy in that period's packet, a Drive revision, the policy cache history). Without the earlier text the item is an **OBSERVATION** that says the provision appears in the current text, gives the revision date, and says the earlier wording was not checked.
- Adopted after the meeting date: the policy did not bind that meeting. Write no departure flag. A sentence of context ("the board later adopted Policy DK on 11/5/2025") is allowed where it helps the reader.
- No date in the index and no history block in the document: say "undated in the index" and go no higher than **OBSERVATION**.

This rule bites hardest on finance. As read on 2026-11-15, 12 of the 21 Section D entries carry index dates between 8/6/2025 and 12/3/2025, and five more are undated, so the current fiscal policies cannot be assumed to describe the rules in force at a 2015 to mid-2025 meeting.

**Which body.** These are the Claremont School Board's policies. They bind that board, its subcommittees and the district administration. A meeting of the SAU 6 board, or of the Unity or Cornish board, is not measured against them, except where a Claremont policy addresses the SAU relationship (BBBH, BBBH-S) or the SAU 6 board has adopted the same text, which you must verify. Otherwise a Claremont policy is context on such a page, not a rule.

**What a policy flag needs.**

- A specific section of a policy you read this run (or reused under step 5), tied to a timestamped passage or a named document. The index title alone never supports a flag; it does not say what the policy requires.
- The citation gives the code, the section as printed, the title and the history dates, and links to the policy's own document, for example: Policy BEDH § B.3 (Public Participation at Board Meetings; adopted 9/6/2023), https://docs.google.com/document/d/1fcf5-e0lKvMTRlW7e6NjpCZ6OFQPC-wymYBu0ydf1CE/edit?usp=sharing

- Use the code printed in the policy document itself. Where the index label differs from it, say so in the appendix entry.
- Check the record for a vote to waive or suspend the policy. If the board took one, report the vote and the policy together; that is not a departure.
- Mitigation stated in the meeting goes in the flag, as with any other flag.

**Severity.** A policy is the board's own rule, not law.

- A departure from something only the policy requires is **MEDIUM**.
- **HIGH** is reserved for a policy provision that restates a statute, rule or GASB statement you have verified separately. Cite the law first and the policy second.
- Where the policy sets a stricter standard than the statute (BEDH against RSA 189:74 is the known case), cite the policy for the stricter standard and state whether the statutory minimum was met.
- Where a policy misstates or conflicts with a statute, follow the statute and write an **OBSERVATION** about the policy text. The briefing records such errors in BBBH-S and DIE.
- Practice that meets a policy asking more than the law does earns a **POSITIVE** card.

**Checking documents.** Read each kind of document against the policies that govern it:

| Document | Policies to read first |
|---|---|
| Agenda and meeting notice | BEDA, BEDB, BEA, BEB, BEDH |
| Minutes, public and nonpublic | BEDG, BEDG-R, BEC |
| Manifests, checks, signatures | DK, DGA |
| Budget documents, transfers, fund-balance items | DB, DBJ, DA, DEA |
| Purchases, bids, contracts | DJ, DJB, DJE |
| Audit reports and corrective plans | DIE, DIH |
| Federal grant items | DAF and its DAF-R procedures |
| Policy readings and adoptions | BGAA, BAAA |
| Right-to-Know requests and records | EH, EH-R(1), EHB |
| Handbooks and directives brought for approval | CHCA |

**Routing table for conduct in the meeting.** Codes and index dates as read on 2026-11-15. Take the link and the date from the index each run; this table only tells you where to look.

| Subject in the record | Policies (index date) |
|---|---|
| A member acting or speaking for the board alone | BBAA (12/3/2025), BBA (6/2/2004) |
| Ethics, conflicts of interest, recusal | BCA (11/19/2025), BCA-R (undated), BCB (11/15/2006) |
| Officers, committees, delegates | BDB (1/2/2019), BDC (12/19/2018), BDE (12/19/2018) |
| Board and superintendent roles | BDD (12/19/2018), BDD-R (1/2/2019), CBI (3/6/2019), BFE (12/19/2018) |
| Quorum, motions, rules of order | BEDC (1/2/2019), BEDD (1/2/2019), BEDD-R (4/1/2017) |
| Nonpublic sessions | BEC (1/2/2019) |
| Public comment | BEDH (9/6/2023), KE (9/7/2005), KFA (11/19/2025) |
| Board email and communications with staff | BHE (12/19/2018), BHC and GBD (12/19/2018; 10/6/2004) |
| Vacancies, resignations, removal | BBBC, BBBD, BBBE (all 12/5/2018) |
| Gifts and donations accepted by vote | KCD (1/7/2025) |
| Investments, bonded employees, assets, disposal | DFA (10/15/2025), DH (2/20/2019), DID (3/6/2019), DN (2/20/2019) |

**Index quirks noted on 2026-11-15.** "EDCC Bomb Threats" and "EDCE School Closings" sit among the EBC entries and look like typos for EBCC and EBCE. The JICI Weapons line links a regulation labelled "JICD-R". DBJ and DAF-R(2) link the same document. BBBF, DJB, DJC, DJD, DJF, DJG, EHAG, EBCH, FA, FAA, JF and JLCJA show no date. Trust the document over the index label, and report any new quirk in the wrap-up.

