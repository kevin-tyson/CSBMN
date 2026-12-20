---
name: "create-html"
description: "Generate the Government Transparency Project's per-meeting HTML pages in Output/HTML from MAP.md, the dialogue CSVs and supporting documents. Use to create, update or regenerate meeting pages or bring Output/HTML up to date."
---

# create-html — meeting pages for the Government Transparency Project

Turn each meeting recorded in `Input/SupportingDocuments/MAP.md` into a citizen-readable HTML page at `Output/HTML/{Meeting Name and date}.HTML`, plus one shared stylesheet. The pages exist so a member of the public can, in a few minutes, learn who was there, what was discussed and when, what was decided, and which items deserve scrutiny under current law and the board's own adopted policies — with every claim traceable to a source. Accuracy and citation discipline matter more than polish: these pages get published, and a wrong statute number or misattributed quote damages the whole project's credibility.

## What one run produces

- `Output/HTML/{base}.HTML` for each meeting on the worklist, where `{base}` is exactly the meeting's video/CSV base name (e.g. `Claremont School Board - 8526`). Keep the `.HTML` extension uppercase — it is the project's convention, matching `.CSV`.
- `Output/HTML/style.css`, copied from this skill's `assets/style.css` if absent. Never write per-page styles or `<style>` blocks; the whole point of the external sheet is that every page stays consistent and the site-wide disclaimer can be edited in one place. The disclaimer text ("AI-Generated Content from official sources. Not warranted for any use.") lives ONLY in the CSS (`body::after`) — do not also print it in the HTML, or edits to the CSS copy would leave a stale duplicate behind.
- An updated `Output/HTML/index.html` whenever pages are added or their flags change (Step 6a).

## Project-file links: files in `Dialogue/` only (overrides `references/page-template.md`)

The dialogue CSVs, and the backlog attribution reports stored beside them, live inside the published folder at `Output/HTML/Dialogue/`, so they ship with the pages. Every mention of one of those files on a meeting page is a link (project convention set by Kevin, 2026-09-27). Every other project working file (video, transcript JSON, MAP.md, briefing, anchor or roster files, the attribution reports under `Scripts/`) is not published, so a link to it breaks for every public reader: name those as plain text in `<code>` and never wrap them in `<a href>`.

**Link format.** The href is relative to the page: `Dialogue/` plus the file's exact name, percent-encoded (spaces become `%20`; build it with `urllib.parse.quote(name)`). The visible text is the same relative path, unencoded, inside the link, in whatever element the sentence uses (`<code>` normally, `<span class="path">` in timeline notes):

```html
<li><a href="Dialogue/10002%20SAU6091318.mp4.CSV" target="_blank" rel="noopener"><code>Dialogue/10002 SAU6091318.mp4.CSV</code></a> (1,286 attributed rows; the basis of this page)</li>
<p class="tag">Times are taken from the dialogue transcript (<a href="Dialogue/15073%20SAU6051123.mp4.CSV" target="_blank" rel="noopener"><span class="path">Dialogue/15073 SAU6051123.mp4.CSV</span></a>) and link into the recording.</p>
```

- Use `Dialogue/…` in both the href and the visible text, never `../Dialogue/…`, `Output/Dialogue/…` or `Output/HTML/Dialogue/…`. The page sits in `Output/HTML/`, so `Dialogue/` is the correct relative location.
- Link only a file that exists in `Output/HTML/Dialogue/` under that exact name, the record's typos included. A meeting with no dialogue CSV gets no page (Step 1).
- Where this applies: the Project files list (the page's own CSV and any neighboring meeting's CSV cited there), flag `Sources:` lines, discussion-timeline notes, and prose. A reference to the folder itself or a wildcard (`Dialogue/`, `Dialogue/*.CSV`) stays plain text in that relative form.
- The method footer is the one exception: it names inputs as plain text, so the dialogue CSV appears there as `<code>Dialogue/{base}.CSV</code>` with no link.
- Keep the Project files intro true: "Working files this page was built from. The dialogue file is linked; the others are not published with the page." Never say the dialogue file is unpublished or unlinked, and do not write "Project files are named as plain text and not linked" in the method note.
- Never nest one link inside another (for example a seekto timestamp inside a statute link); close the outer link first.

`references/page-template.md` still says to use `../`-style relative links to project files (its link convention near the top, and item 2 of the appendix). Ignore those two instructions; this section wins.

Also allowed: links to public sources (Cablecast, Google Drive, gc.nh.gov, eCFR, uscode, press), in-page `#anchors`, and links to sibling published pages in `Output/HTML/` (`index.html`, `DataQualityReport.HTML`, other meeting pages, `style.css`).

## Video and document links open in a new tab (overrides `references/page-template.md`)

Every link that opens a video or a document carries `target="_blank" rel="noopener"`, so the reader keeps the meeting page open behind it (project convention set by Kevin, 2026-10-01). On these pages that means:

- every `http://` or `https://` link: Cablecast recordings and seekto timestamp links, Google Drive and Docs packet documents and minutes, statutes and regulations (gc.nh.gov, law.justia.com, eCFR, uscode, govinfo, Federal Register), and press or other outside sources;
- every link into `Dialogue/` (the dialogue CSVs and attribution reports).

Links that stay in the same tab, with no `target`: in-page `#anchors` (skip link, TOC, flag chips, `#flag-N`), links to sibling site pages (`index.html`, `DataQualityReport.HTML`, `Claremont-Deficit-Crisis-Timeline.HTML`, other meeting pages, with or without a `#fragment`), and `mailto:`. These are navigation within the site, and a new tab there only multiplies tabs. The one exception to "no `target`" is the Meeting Navigator link, which carries an explicit `target="_self"` (see "Meeting Navigator link").

Write the two attributes immediately after `href`, in this order, never before it. `scripts/validate_pages.py` matches seekto links with `<a href="…"[^>]*>`, so a `target` placed ahead of `href` hides the link from its timestamp checks:

```html
<td class="num"><a href="https://reflect-claremont.cablecast.tv/internetchannel/show/17473?site=1&amp;seekto=1914" target="_blank" rel="noopener">0:31:54</a></td>
<p class="cite">Sources: <a href="https://gc.nh.gov/rsa/html/VI/91-A/91-A-2.htm" target="_blank" rel="noopener">RSA 91-A:2 (meetings open to the public)</a></p>
<a class="chip chip-high" href="#flag-1">HIGH</a>
```

This applies to every page the skill writes or edits, `index.html` included, and to every markup pattern in `references/page-template.md` that links outward (Recording and Minutes facts, timestamp deep links, flag `Sources:` lines, appendix entries), even where the template's examples omit the attributes. A link that already has a `target` keeps it.

The project keeps a bulk fixer at `Scripts/new_tab_links.py` (`python3 Scripts/new_tab_links.py Output/HTML`); it adds the attributes by these same rules, leaves other links alone, and is safe to re-run. Use it to bring older pages into line; on pages you build, write the attributes directly.

## Page table of contents (supplements `references/page-template.md`)

Every meeting page carries a compact "On this page" table of contents at the top (project convention set by Kevin, 2026-09-25). `references/page-template.md` and `assets/style.css` predate it; this section adds to them.

**Placement.** Inside `<header>`, directly after `<p class="subtitle">` and before `<dl class="facts">`, as one line:

```html
  <nav class="toc" aria-labelledby="toc-label"><span class="toc-label" id="toc-label">On this page</span><ul><li><a href="#participants">Participants</a></li><li><a href="#agenda">Agenda</a></li><li><a href="#topics">Discussion timeline</a></li><li><a href="#flags">Flags (12)</a></li><li><a href="#appendix">Appendix</a></li></ul></nav>
```

**Content rules.**

- One link per `<h2 id>` inside `<main>`, in page order, and nothing else. If a page gains or drops a section, the TOC follows it.
- Labels: `Participants`, `Discussion timeline`, `Appendix` for those three ids. The `#agenda` label is the h2 text as written (`Agenda`, or `Order of business (reconstructed)` where no agenda was posted). The `#flags` label is `Flags (N)`, where N is the number of `<article class="flag …">` cards on the page, POSITIVE cards included.
- Plain text only: no chips, timestamps or icons in the TOC. Keeping it one short row is the point.
- Only meeting pages (those with `<h2 id="participants">`) get this TOC. Leave `index.html`, `DataQualityReport.HTML` and `Claremont-Deficit-Crisis-Timeline.HTML` as they are.

**Accessibility.** The `<nav>` is a landmark named by its visible label through `aria-labelledby`, so screen-reader users hear "On this page, navigation" and can jump to it. Items are separated by spacing only, never by generated characters such as `·` or `|`, which some screen readers announce. Do not add a second `<h2>` for the TOC; it would pollute the page outline.

**Stylesheet.** `Output/HTML/style.css` must contain the rules below. `assets/style.css` in this skill does not yet include them, so whenever you copy it into a fresh `Output/HTML/`, or find a deployed sheet without a `.toc {` rule, insert this block immediately before the `/* ---- dense tables` comment:

```css
/* ---- "On this page" table of contents -------------------------------------
   One compact wrapping row under the subtitle. Items are separated by space
   only (no generated characters), so screen readers hear just the links and
   a wrapped row never starts with a stray divider. ---------------------- */
.toc {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.2rem 0.7rem;
  margin: 0 0 0.6rem;
  font-size: 0.92rem;
}
.toc-label {
  font-weight: 700;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--muted);
}
.toc ul {
  display: flex;
  flex-wrap: wrap;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 0.2rem 1rem;
}
.toc li { margin: 0; }
@media print { .toc { display: none; } }
```

The label reuses `--muted` and links reuse `--accent`, both already contrast-validated on `--paper`, so no palette change is needed.

## Meeting Navigator link (supplements `references/page-template.md`)

Every meeting page links back to the full meeting catalog, the Meeting Navigator, published at `https://csbmn.claremontv.org/` (project convention set by Kevin, 2026-10-11). The href is self-relative, `index.html`, the catalog page that sits beside the meeting pages in `Output/HTML/`, so the link works on the published site, on any mirror, and when a page is opened from disk (revised by Kevin, 2026-10-11; an earlier version used the absolute URL). The link appears twice: at the top left of the content column, which is the primary placement, and again at the bottom, just before the generation note and the CSS-injected disclaimer. `references/page-template.md` and `assets/style.css` predate it; this section adds to them.

**Markup.** Use these two lines exactly, character for character, on every page with `<h2 id="participants">`:

```html
<header>
  <nav class="sitenav sitenav-top" aria-label="Meeting catalog"><a href="index.html" target="_self"><svg class="sitenav-icon" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M1.5 9.5 10 2.5l8.5 7M3.75 8v9.5h12.5V8M8.25 17.5v-5h3.5v5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Meeting Navigator</span></a></nav>
  <h1>{Meeting heading}</h1>
  …
</main>

<nav class="sitenav sitenav-bottom" aria-label="Meeting catalog, end of page"><a href="index.html" target="_self"><svg class="sitenav-icon" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M1.5 9.5 10 2.5l8.5 7M3.75 8v9.5h12.5V8M8.25 17.5v-5h3.5v5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Meeting Navigator</span></a></nav>

<footer class="pagefoot">
```

**Placement rules.**

- Top: the first child of `<header>`, directly above `<h1>`. Nothing goes between it and the h1. In tab order it follows the skip link and precedes the "On this page" TOC.
- Bottom: between `</main>` and `<footer class="pagefoot">`, with one blank line on each side. It stays outside the footer so the footer remains the generation note alone.
- Only meeting pages get it. Leave `index.html` (it is the catalog itself), `DataQualityReport.HTML` and `Claremont-Deficit-Crisis-Timeline.HTML` alone.

**Why it is written this way, so a later edit does not undo it.**

- The href is exactly `index.html`: relative, no `./`, no `/`, no host. Do not write the absolute `https://csbmn.claremontv.org/` URL; it breaks the link on a local copy or a mirror. Do not use `./` either; from disk it opens a directory listing rather than the catalog.
- `target="_self"` is required by Kevin's explicit instruction, even though same-tab is the browser default. The Navigator is site navigation and stays in the same tab. Do not drop the attribute, and do not add `rel` or `aria-describedby="newtab-note"`; `Scripts/new_tab_links.py` leaves relative links alone, and the link-target check in Step 6 accepts `_self` on this link.
- The SVG is decorative (`aria-hidden="true" focusable="false"`); the visible text "Meeting Navigator" is the accessible name. Do not add `aria-label` to the `<a>`, which would override the visible text (WCAG 2.5.3, label in name). Draw it with `stroke="currentColor"` presentation attributes so it follows the link color; no inline `style=`.
- The two `<nav>` landmarks carry different `aria-label`s so a screen-reader landmark list can tell them apart from each other and from the "On this page" TOC.
- The label is underlined (on the `<span>`, so the icon is not); the color is `--accent-ink`, the same dark blue as the h1, hovering to `--accent`. Both are already contrast-validated on `--paper`.
- The link's 0.5rem left padding is cancelled by a matching negative margin, so the icon's left edge sits on the h1's left edge while the tap target stays 44 px tall.

**Stylesheet.** `Output/HTML/style.css` must contain the rules below. Whenever you copy `assets/style.css` into a fresh `Output/HTML/`, or find a deployed sheet without a `.sitenav {` rule, insert this block immediately before the `/* ---- dense tables` comment (after the `.toc` block):

```css
/* ---- catalog link ("Meeting Navigator") -----------------------------------
   Top left of the content column, directly above the h1, and repeated just
   before the footer. The house icon is decorative (aria-hidden); the visible
   text names the link. The negative left margin cancels the tap padding so
   the icon's left edge lines up with the h1; min-height gives a 44 px touch
   target. Colors reuse --accent-ink / --accent, already contrast-checked. */
.sitenav { margin: 0.5rem 0 0; }
.sitenav a {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  padding: 0.35rem 0.5rem;
  margin-left: -0.5rem;
  color: var(--accent-ink);
  font-weight: 600;
  text-decoration: none;
  border-radius: 4px;
}
.sitenav a span { text-decoration: underline; text-underline-offset: 0.18em; }
.sitenav a:hover { color: var(--accent); }
.sitenav a:hover span { text-decoration-thickness: 2px; }
.sitenav a:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
.sitenav-icon { flex: none; width: 20px; height: 20px; }
.sitenav-top + h1 { margin-top: 0.15rem; }
.sitenav-bottom { margin-top: 1.6rem; }
.sitenav-bottom + footer.pagefoot { margin-top: 0.3rem; }
@media print { .sitenav { display: none; } }
```

**Retrofitting older pages.** On a page that lacks the links, insert the top line after `<header>\n` and the bottom line before `<footer class="pagefoot">`; change nothing else. On a page that has them with the old absolute href, replace `href="https://csbmn.claremontv.org/"` with `href="index.html"` inside the two `sitenav` blocks only. All 314 meeting pages were brought into line on 2026-10-11 (backup in `Output/_to_delete/backup_pre_navigator_2026-10-11/`).

## Phone widths (supplements `assets/style.css`)

Every meeting page must fit a 390 px phone screen without sideways scrolling (project convention set by Kevin, 2026-10-03). Before this rule, every page overflowed at phone width because long file names, URLs and statute strings in table cells pushed the tables past the screen edge. `assets/style.css` in this skill predates the fix. Whenever you copy it into a fresh `Output/HTML/`, or find a deployed sheet without a `phone widths` comment, insert this block immediately before the `/* ---- snippet / hover-expand pattern` comment:

```css
/* ---- phone widths ----------------------------------------------------------
   Long file names, URLs and statute strings must wrap rather than push the
   page sideways. Tables keep their table semantics (no display:block, which
   strips the table role in some screen readers); file names and links wrap
   anywhere. On phones, cell text may also break inside a long word, but
   every column keeps at least 5.8em so short headings stay readable, and the
   padding tightens so a four-column table fits a 390 px screen. ---------- */
td, th, dd, .cite { overflow-wrap: break-word; }
code, .path, a { overflow-wrap: anywhere; }
th.num, td.num, td.num a { overflow-wrap: normal; }
@media (max-width: 40rem) {
  table { font-size: 0.84rem; }
  th, td { padding: 0.25rem 0.3rem; hyphens: auto; overflow-wrap: anywhere; min-width: 5.8em; }
  th.num, td.num { white-space: normal; }
}
```

Why these choices, so a later edit does not undo them:

- Do not make tables `display: block` with `overflow-x: auto`. That stops the page scrolling, but some screen readers then stop announcing the table as a table, which breaks the Section 508 reading of the participants, agenda and timeline.
- `overflow-wrap: anywhere` on every cell at all widths starves short columns: the Topic column collapses to one letter per line. Keep `anywhere` for cells inside the phone media query, and keep the `min-width`.
- Timestamps (`td.num`) never break inside the value; dates in `td.num` cells may wrap at their spaces on phones.

Do not work around phone overflow in page markup; the stylesheet is the one place to fix it.

## Step 1 — Build the worklist (incremental)

Read `MAP.md` and list its meetings. A meeting goes on the worklist when:

- no page exists for it in `Output/HTML/`, or
- the user named it ("rebuild the 8/5 page"), or
- its inputs are newer than the existing page (dialogue CSV modified, or MAP.md now lists minutes/documents the page's appendix lacks).

Leave other existing pages untouched — literally untouched: do not rewrite an identical file, so the user's file timestamps stay meaningful. If the user says "rebuild everything", rebuild everything. Tell the user the worklist before the heavy work starts, and note any meeting skipped because it has no dialogue CSV — the dialogue is the backbone of the page, so for such meetings stop and suggest running `transcript-to-dialogue` first rather than building a hollow page.

## Step 2 — Gather sources; never fabricate

For each worklist meeting, collect:

1. **The dialogue CSV** (`Output/HTML/Dialogue/{base}.CSV`; columns Start, End, Start (sec), End (sec), Speaker, Role, Dialogue, Diarized As). Stage it from the device if needed, then run `scripts/condense_dialogue.py` to get a compact per-segment view (speaker counts + `idx|time|speaker|snippet` lines) — read that instead of the raw CSV, and pull full text of specific rows only when you need exact quotes.
2. **MAP.md's entry** for the meeting: Drive folder, document table, Minutes line, Remote video (Cablecast) link. These become the appendix.
3. **Agendas and minutes from Google Drive** (`read_file_content` on the IDs in MAP.md). The official agenda gives location, scheduled start time, and item structure; draft minutes give authoritative name spellings, roll calls, vote tallies, and nonpublic-session details the recording may not capture. Where the minutes and the ASR transcript disagree on a name or number, prefer the minutes and note the transcript's rendering.
4. **Project memory, if present**: `claremont_speakers` (roster, ASR garble glossary, diarization caveats), `html_pages` (established conventions), `drive_packets_folder`. Use them; they encode hard-won corrections. Without them the skill still works — derive names from the minutes and say so in the method note.
5. **Project working files in `Scripts/`** (read-only for page builders): `html_briefing.md` (house rules; where it and this skill disagree, it wins, except for this skill's later conventions: Dialogue/ links, new-tab attributes, TOC, Meeting Navigator link, GASB anchors, phone widths), `briefing.md` (2023 to 2026 addenda: rosters, name spellings), `roster_2015_2023.md` and `anchors_2015_2022.md` (earlier eras, statutes as they read on each date), `pending_legal_anchors.md` (verified anchors not yet in `references/legal-anchors.md`; search it before citing any provision), `anchors_rebuild_2026-10.md` (provisions builders read during the 2026-10-02/03 rebuild, grouped by provision; check vintage before relying on one), `csv_corrections_2015_2023.md` and `csv_corrections_2023_2026.md` (known speaker-label errors in the dialogue CSVs; where an entry applies, name the corrected speaker on the page and say in the footer that the CSV label differs), and `rebuild-2026-10-03-notes.md` (open issues per meeting from the last full rebuild; check your meeting's entry before you start).
6. **Claremont School Board policies.** The policy index is the Google Doc `1JmygIGNaVc8ZfaQWtoIA25tRaBGw2Oh5k5ARsGlreqg` ("Claremont SB Policies (for Web)"). Read the index every run, then read the full text of each policy the meeting touches. "Board policy anchors" below has the procedure, the date rule and the severity rule.

When something doesn't exist — no packet, no minutes, a recording that cuts off — say so on the page. Absences are findings (often Right-to-Know-relevant), not gaps to paper over.

## Step 3 — Analyze the meeting

From the condensed dialogue plus the documents, establish:

- **Facts panel**: meeting title (use MAP.md's section heading), day-of-week + date, location, scheduled start time, actual timing anchors (adjournment, nonpublic session times), recording link and duration, minutes links. Verify the day-of-week against the date — agendas print it, ASR garbles it.
- **Participants**: everyone in the record — members (present AND absent, absences matter), administrators, staff, guests, honorees, and every citizens'-comment speaker with ward/affiliation as stated. One table, one row each, with a one-line "participation" summary.
- **Agenda breaks**: map each official agenda item to the timestamp where the dialogue takes it up; note floor amendments. Where no agenda was posted, reconstruct the item list from the chair's transitions and label it reconstructed.
- **Topics with timestamps**: a chronological timeline of discussion topics, each with its start time, a faithful "what was said" summary that leads with the most quotable concrete material (figures, motions, vote counts), and links to related flags. Quote the transcript as-is; bracket corrections (`[Plodzik &] Sanderson`) rather than silently fixing ASR errors.

**Timestamps are video deep-links** (project convention set by Kevin, 2026-08-19). Every displayed `H:MM:SS` on the page — agenda "Taken up" cells, timeline Time cells, prose mentions, flag-citation ranges — links to the same moment in the meeting's remote video: the MAP.md `Remote video:` (Cablecast) URL with `&seekto={seconds}` appended. `references/page-template.md` § "Timestamp deep links" has the exact markup, the seconds rule, and the short list of values that stay plain (recording lengths and cutoff points, clock times of day, ambiguous shorthand). If MAP.md has no `Remote video:` line for the meeting, print plain timestamps and say so in the method footer — never guess a show URL, and never substitute some other video host's parameter format for Cablecast's.

## Step 4 — Flag items of concern, with citation discipline

Compare what happened, and what the agenda, packet documents and minutes say, against current state and federal law and against the Claremont School Board's own adopted policies. This is the highest-stakes section; follow the same rules the nh-school-finance-review skill uses:

- Every rule-based flag names the statute, rule, federal provision, GASB statement, or board policy section it rests on, linked to the primary source. For accounting questions (fund balance, restatements, going concern, budget-to-actual presentation, grant revenue), use "GASB accounting anchors" below. For the board's own rules, use "Board policy anchors" below. Otherwise start from `references/legal-anchors.md` — a catalog of provisions already verified against gc.nh.gov / eCFR / uscode, with holdings and verification dates. Reuse stable anchors freely; re-fetch anything time-sensitive (session laws, thresholds, administrative rules under revision) before citing it.
- If no verified rule supports a concern, it is an **Observation** or a speaker's characterization — label it that way. Never invent an RSA number, GASB paragraph, policy section, or deadline. A confident wrong citation is worse than an honest "unverified".
- **Search for new legislation every run.** Laws change mid-project: a session law can transform an ongoing story between meetings (a filing that was merely late becomes a funding-withholding trigger). Do a quick search for legislation enacted since the anchors file's date that touches the meeting's subjects, and add what you verify to the flags and, if durable, to the anchors file.
- Severity chips: **HIGH** (likely violation of a binding rule, missed statutory deadline, material misstatement), **MEDIUM** (probable process gap, control weakness), **OBSERVATION** (notable, no confirmed rule), **POSITIVE** (practice exceeding legal minimums — include these; the pages should be evenhanded, not prosecutorial).
- Each flag: severity chip, a specific title, a short paragraph grounded in what was actually said (with timestamps), and a `Sources:` line of links. Frame the whole section as a reviewer's aid, not findings of violation and not legal advice — the template carries this language.

## GASB accounting anchors (supplements `references/legal-anchors.md`)

Statutes tell you whether a filing was late or a vote was missing. They do not tell you whether a fund balance was classified correctly, whether a prior-year error was restated, or whether the auditor should have raised going-concern doubt. Those are accounting questions, and for a New Hampshire school district the authority is the Governmental Accounting Standards Board (GASB). This catalog adds the GASB statements that most often bear on what a board discusses: audit presentations, fund-balance and deficit talk, budget-to-actual reports, restatements, and the annual financial report (verified 2026-10-01; `references/legal-anchors.md` does not yet carry these, so use this section until it does).

**When a GASB flag applies.** GASB governs financial statements, not board conduct. A GASB-based flag needs a concrete figure or presentation in the record (an audit report, a packet financial, a slide, a figure stated aloud with its timestamp) that departs from the cited statement. A board member's loose wording ("we'll put it in the rainy-day fund") is not a GASB departure by itself; flag it as an **Observation** and say what document would settle it.

**Pick the statement by the fiscal year under discussion, not the meeting date.** Each statement applies to fiscal years beginning after its effective date. For a July 1 to June 30 fiscal year, the vintage column below gives the first year it binds. Verify the district's fiscal year from the audit or packet before relying on that column.

**Severity.** A GASB departure that changes a reported total or misstates fund balance materially is **HIGH**; an error correction that was handled without restatement is **HIGH** under GASB 100. A classification or disclosure gap without a material dollar effect is **MEDIUM**. Anything you cannot tie to a figure in the record is an **OBSERVATION**. These pages are a reviewer's aid, not an audit opinion; the flag framing in Step 4 still applies.

**Hierarchy and NH adoption.**

| Citation | Holding | URL | Verified |
|---|---|---|---|
| N.H. Admin. Rules, Rev 1102.03 (eff. 3-22-13) | NH school districts follow GAAP "in descending priority sequence": GASB statements and interpretations first; then GASB technical bulletins and GASB-cleared AICPA guides; EITF positions; GASB implementation guides and prevalent CPA practice; then GASB concepts statements and the NH Financial Accounting Handbook as "other guidance" | https://www.law.cornell.edu/regulations/new-hampshire/N-H-Admin-Code-SS-Rev-1102.03 | 2026-10-01 (gc.nh.gov rev1100 page refused the fetcher; text read from the Cornell LII copy) |
| GASB Statement 76 | Replaced the multi-level hierarchy with two categories of authoritative GAAP: (A) GASB statements; (B) GASB technical bulletins, implementation guides, and AICPA literature cleared by GASB. Everything else is nonauthoritative. Effective for periods beginning after June 15, 2015 (FY2016) | https://storage.gasb.org/GASBS%2076.pdf | 2026-10-01 (gasb.org PDF returned 403 to the fetcher; holding read from NC Office of the State Controller summary, https://www.ncosc.gov/state-agency-resources/statewide-financial-reporting/gasb-resources/gasb-76-hierarchy-generally-accepted-accounting-principles-state-and-local-governments) |
| NH Financial Accounting Handbook for Local Education Agencies, 1999 ed., rev. Aug. 2001 | Chart of accounts (fund, function, object) behind the DOE-25. It presents itself as guidance, and Rev 1102.03 ranks it as "other guidance," so a coding departure is MEDIUM at most unless a rule makes the code binding | https://www.education.nh.gov/sites/g/files/ehbemt326/files/inline-documents/fin_acct_handbk.pdf | 2026-10-01 |

Rev 1102.03 still lists the pre-2015 five-level hierarchy, while GASB 76 collapsed it to two categories. Where the two differ on rank, say so rather than picking one silently; GASB statements sit at the top of both.

**Statements that bear on district finance.**

| Citation | Holding | First July–June FY | URL | Verified |
|---|---|---|---|---|
| GASB 34, ¶79 | Governmental funds use the current financial resources measurement focus and the modified accrual basis | FY2002–FY2004 by revenue size (long in force) | https://storage.gasb.org/GASBS%2034.pdf | 2026-10-01 |
| GASB 34, ¶130 | Budgetary comparison schedules for the general fund and each major special revenue fund with a legally adopted annual budget must show the original budget, the final appropriated budget, and actuals on the budgetary basis | as above; see GASB 103 for FY2026 on | https://storage.gasb.org/GASBS%2034.pdf | 2026-10-01 |
| GASB 33, ¶20–21, ¶30d | Grant (government-mandated or voluntary nonexchange) receivables and revenues are recognized only when all eligibility requirements are met, including time requirements and, for reimbursement grants, allowable costs incurred; in governmental funds the resources must also be "available" | FY2001 | https://storage.gasb.org/GASBS%2033.pdf | 2026-10-01 (gasb.org PDF returned 403; text read from the PwC Viewpoint reproduction, https://viewpoint.pwc.com/content/dam/pwc-madison/ditaroot/us/en/gasb/gasb-op/statements1/assets/gasbs33.pdf) |
| GASB 54, ¶6–17 | Fund balance classes: nonspendable, restricted, committed, assigned, unassigned. Committed requires formal action of the highest decision-making authority before period end (¶12); assigned may be set by the board or a delegated body or official (¶13); only the general fund reports positive unassigned fund balance (¶17). Pair with RSA 198:4-b, II (5% retention cap) in `legal-anchors.md` | FY2011 | https://storage.gasb.org/GASBS%2054.pdf | 2026-10-01 |
| GASB 54, ¶21, ¶26 | Stabilization ("rainy-day") amounts are restricted or committed in the general fund only when the stated criteria are met, otherwise unassigned; disclosures cover the authority, conditions for additions and spending, and balances | FY2011 | https://storage.gasb.org/GASBS%2054.pdf | 2026-10-01 |
| GASB 56, ¶16–19 | Preparers must evaluate substantial doubt about the government's ability to continue as a going concern for 12 months past the statement date (plus 3 months if known facts point there); indicators include negative financial trends; required note disclosures when doubt exists | in force since March 2009 | https://storage.gasb.org/GASBS%2056.pdf | 2026-10-01 |
| GASB 68, ¶48, ¶81–82 | NHRS is cost-sharing: each district recognizes its proportionate share of the collective net pension liability and presents 10-year RSI schedules | FY2015 | https://storage.gasb.org/GASBS%2068.pdf | 2026-10-01 |
| GASB 75 | OPEB counterpart to GASB 68 (proportionate share of net OPEB liability, RSI) | FY2018 (unverified) | https://storage.gasb.org/GASBS%2075.pdf | holding standard; gasb.org PDF returned 403 on 2026-10-01; verify the paragraph before citing one |
| GASB 84 | Activity is fiduciary only if the government controls the assets and the beneficiaries are outside the government; student activity funds the district administers (advisor approval, board spending policy) are generally not fiduciary | FY2021 (GASB 95 postponed it to periods beginning after Dec. 15, 2019) | https://storage.gasb.org/GASBS%2084.pdf | 2026-10-01 (gasb.org PDF returned 403; holding from Colorado Dept. of Education guidance, https://www.cde.state.co.us/cdefinance/gasb84_fiduciary; date from GASB 95 summary, https://www.mjcpa.com/gasb-postpones-effective-dates-of-certain-pronouncements/) |
| GASB 87 | Lessees recognize a lease liability and an intangible right-to-use asset; leases of 12 months or less are excepted | FY2022 (GASB 95 date) | https://storage.gasb.org/GASBS%2087.pdf | holding standard; gasb.org PDF returned 403 on 2026-10-01; effective date verified via the GASB 95 summary above |
| GASB 96 | Subscription IT arrangements (SBITAs): subscription liability and right-to-use subscription asset; terms of 12 months or less are expensed | FY2023 | https://storage.gasb.org/GASBS%2096.pdf | 2026-10-01 |
| GASB 100, ¶12, ¶25–28 | An error (math mistake, misapplied principle, misuse of facts that existed when statements were issued) is corrected by restating beginning net position or fund balance, with note disclosure of the nature, periods and line items affected | FY2024 | https://storage.gasb.org/GASBS%20100.pdf | 2026-10-01 |
| GASB 101, ¶9–12 | Compensated-absence liability is recognized for leave earned, accumulating, and more likely than not (>50%) to be used or paid | FY2025 | https://storage.gasb.org/GASBS%20101.pdf | 2026-10-01 |
| GASB 102, ¶7, ¶9 | Disclose a known concentration or constraint that makes the government vulnerable to a substantial impact from an event that has occurred or is more likely than not to begin within 12 months | FY2025 | https://storage.gasb.org/GASBS%20102.pdf | 2026-10-01 |
| GASB 103, ¶4–8, ¶16 | MD&A must explain why balances changed, not just by how much, and include currently known facts and decisions; budgetary comparisons move to RSI with original-to-final and final-to-actual variances and explanations of significant variances | FY2026 | https://storage.gasb.org/GASBS%20103.pdf | 2026-10-01 (volatile: first-year standard; re-read before citing a paragraph) |

**Not GASB.** Audit-performance standards (AICPA AU-C, GAO Government Auditing Standards) govern the auditor, not the district; this catalog does not cover them. When a meeting raises auditor conduct, flag it as an Observation unless you verify the specific standard this run.

**Promote what you verify.** When a run verifies a further GASB statement, or re-fetches one listed here as "holding standard," add it to this table with its date, and move the whole table into `references/legal-anchors.md` when that file is next revised.

## Board policy anchors (supplements `references/legal-anchors.md`)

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
- The citation gives the code, the section as printed, the title and the history dates, and links to the policy's own document with the new-tab attributes:

```html
<p class="cite">Sources: <a href="https://docs.google.com/document/d/1fcf5-e0lKvMTRlW7e6NjpCZ6OFQPC-wymYBu0ydf1CE/edit?usp=sharing" target="_blank" rel="noopener">Policy BEDH § B.3 (Public Participation at Board Meetings; adopted 9/6/2023)</a>; <a href="https://gc.nh.gov/rsa/html/XV/189/189-74.htm" target="_blank" rel="noopener">RSA 189:74 (public comment period)</a></p>
```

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

**On the page.**

- Policy citations go in the flag's `Sources:` line and in the appendix's laws-and-standards list (code, title, history dates, link).
- When any policy is cited, the appendix's official sources list also carries the policy index itself, as a link.
- The method footer names the policies the meeting was checked against and the date the index was read, for example "Checked against board policies BEDB, BEDG, BEDH and DK (policy index read 2026-11-15)." This goes on every page built under this rule, including pages where the check produced no flag, so a reader can tell what was examined.
- If the index or a policy could not be read, say so in the footer and write no policy flag from memory.

**Existing pages.** This check applies to pages on the worklist. Do not put a page on the worklist only because it predates this section; a retrofit of older pages happens when Kevin asks for one.

## Step 5 — Build the page

Follow `references/page-template.md` exactly for structure and markup patterns (except its relative-link instructions; see "Project-file links: files in `Dialogue/` only" above, and add the new-tab attributes per "Video and document links open in a new tab"): head/skip-link, the top Meeting Navigator link (see "Meeting Navigator link" above), header with subtitle, the "On this page" table of contents (see "Page table of contents" above; build it last, once the sections and flag cards are final, so its links and flag count match), facts panel (`<dl class="facts">`), participants table, agenda table, discussion-timeline table, flag cards, appendix, the bottom Meeting Navigator link, method footer. The template also specifies the snippet pattern — clipped text via CSS line-clamp inside `<span class="snip" tabindex="0">`, expanding on hover **and** keyboard focus, with the full text always in the DOM so screen readers are unaffected. That dual hover/focus behavior is what keeps the dense design Section 508-conformant; do not replace it with `title=` tooltips or JavaScript.

The appendix lists, in this order: official/public sources (Cablecast link, Drive packet folder and each document, minutes); the project files the page was built from: the dialogue CSV first, as a `Dialogue/…` link in the format above, then the video, diarized transcript JSON and MAP.md as plain text in `<code>` with no links; and every law, accounting standard and board policy cited on the page. The footer records the generation date, the inputs used (as plain text, not links), the board policies the meeting was checked against with the date the policy index was read, transcript-quality caveats (diarization state, known label errors), and the reviewer's-aid disclaimer sentence.

## Step 6 — Validate, then read it skeptically

Run `scripts/validate_pages.py Output/HTML` (point it at the built pages; `--project-root` is not needed). When you validate a single page in an isolated folder, its links to sibling meeting pages report as missing; those lines clear once the page sits in `Output/HTML/` with its siblings, so judge them there. It checks tag balance, duplicate ids, unresolved `#anchors` (which covers the TOC links resolving), the stylesheet link, the disclaimer's presence in CSS and absence from HTML, snippet keyboard access, palette contrast, and the timestamp deep links (seekto seconds must equal the displayed time, one show ID per page matching the Recording link, `&amp;` escaping, no unlinked timeline timestamps when a Cablecast URL is known). Fix everything it reports, and read its `note:` lines — each plain-text timestamp it lists must be a recording-length or cutoff value you left unlinked on purpose, not a missed link. The one known standing failure is `Claremont-Deficit-Crisis-Timeline.HTML` ("seekto links point at more than one show"); that page cites many meetings by design, so ignore that line.

The validator does not check project-file links, so also run this on the pages you built. It must print nothing:

```
python3 - Output/HTML <<'EOF'
import os, re, sys
from urllib.parse import unquote
d = sys.argv[1]
for f in sorted(os.listdir(d)):
    if not f.endswith('.HTML'):
        continue
    raw = open(os.path.join(d, f), encoding='utf-8').read()
    for h in re.findall(r'href="([^"]*)"', raw):
        if h.startswith('Dialogue/'):
            if ' ' in h or not os.path.isfile(os.path.join(d, unquote(h))):
                print(f, 'bad dialogue link', h)
        elif re.match(r'(\.\./|file:|/Volumes/)', h) or re.search(r'\.(CSV|csv|json|md|mp4)$', h.split('#')[0]):
            print(f, 'link to an unpublished project file', h)
    if 'id="participants"' in raw and 'href="Dialogue/' not in raw:
        print(f, 'meeting page has no dialogue link')
    if 'Output/Dialogue/' in raw or 'Output/HTML/Dialogue/' in raw:
        print(f, 'names a dialogue file by its old or absolute path; use Dialogue/...')
    if re.search(r'<a [^>]*>(?:(?!</a>).)*<a ', raw, re.S):
        print(f, 'nested links')
EOF
```

The validator does not check the table of contents either. Run this; it must print nothing:

```
python3 - Output/HTML <<'EOF'
import os, re, sys
d = sys.argv[1]
for f in sorted(os.listdir(d)):
    if not f.endswith('.HTML'):
        continue
    raw = open(os.path.join(d, f), encoding='utf-8').read()
    if 'id="participants"' not in raw:
        continue
    m = re.search(r'<nav class="toc".*?</nav>', raw, re.S)
    if not m:
        print(f, 'missing TOC'); continue
    toc = re.findall(r'href="#([^"]+)"', m.group(0))
    h2 = re.findall(r'<h2 id="([^"]+)"', raw.split('<main id="main">', 1)[1])
    n = len(re.findall(r'<article class="flag\b', raw))
    fc = re.search(r'Flags \((\d+)\)', m.group(0))
    if toc != h2:
        print(f, 'TOC links', toc, 'differ from sections', h2)
    if not fc or int(fc.group(1)) != n:
        print(f, 'TOC flag count wrong; page has', n)
if '.toc {' not in open(os.path.join(d, 'style.css'), encoding='utf-8').read():
    print('style.css lacks the .toc rules')
EOF
```

The validator does not check link targets either. Run this; it must print nothing:

```
python3 - Output/HTML <<'EOF'
import os, re, sys
d = sys.argv[1]
for f in sorted(os.listdir(d)):
    if not f.lower().endswith('.html'):
        continue
    raw = open(os.path.join(d, f), encoding='utf-8').read()
    for tag in re.findall(r'<a\s[^>]*>', raw):
        h = re.search(r'\shref="([^"]*)"', tag)
        if not h:
            continue
        ext = h.group(1).startswith(('http://', 'https://', 'Dialogue/'))
        t = re.search(r'\starget="([^"]*)"', tag)
        if ext and not t:
            print(f, 'video/document link without target="_blank":', h.group(1)); continue
        if ext and t.group(1) == '_blank' and 'rel="noopener"' not in tag:
            print(f, 'target="_blank" without rel="noopener":', h.group(1))
        if not ext and t and t.group(1) != '_self':
            print(f, 'site-internal link opens a new tab:', h.group(1))
        if t and tag.index(' target=') < tag.index(' href='):
            print(f, 'target placed before href:', h.group(1))
    if 'id="participants"' in raw:
        if raw.count('class="sitenav sitenav-top"') != 1 or raw.count('class="sitenav sitenav-bottom"') != 1:
            print(f, 'needs exactly one top and one bottom Meeting Navigator link')
        elif not re.search(r'<header>\s*<nav class="sitenav sitenav-top"[^>]*>.*?</nav>\s*<h1>', raw, re.S):
            print(f, 'top Meeting Navigator link is not directly above the h1')
        elif not re.search(r'<nav class="sitenav sitenav-bottom".*?</nav>\s*<footer class="pagefoot">', raw, re.S):
            print(f, 'bottom Meeting Navigator link is not directly before the footer')
        for nav in re.findall(r'<nav class="sitenav sitenav-(?:top|bottom)".*?</nav>', raw, re.S):
            if '<a href="index.html" target="_self">' not in nav:
                print(f, 'Meeting Navigator link must be <a href="index.html" target="_self">')
if '.sitenav {' not in open(os.path.join(d, 'style.css'), encoding='utf-8').read():
    print('style.css lacks the .sitenav rules')
EOF
```

The last block of that check covers the Meeting Navigator link (placement, count, self-relative href, same-tab target, stylesheet rules).

Check phone width with Playwright (Chromium is pre-installed); it must report 0 overflowing meeting pages. `Claremont-Deficit-Crisis-Timeline.HTML` and `DataQualityReport.HTML` still overflow slightly and are left alone:

```
python3 - Output/HTML/*.HTML <<'EOF'
import os, sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 900})
    bad = 0
    for f in sys.argv[1:]:
        pg.goto('file://' + os.path.abspath(f))
        w = pg.evaluate('document.documentElement.scrollWidth')
        if w > 390:
            bad += 1; print(w, os.path.basename(f))
    print('overflowing', bad, 'of', len(sys.argv) - 1); b.close()
EOF
```

Then make one skeptical pass as a reader would: spot-check three timestamps against the CSV, re-read every quotation against the source row, confirm vote tallies and name spellings against the minutes, and click the logic of each flag ("does the cited provision actually say that?"). For each policy flag, re-read the cited section in the policy document, confirm the section number, and confirm from the District Policy History block that the text was in force on the meeting date. Render a screenshot with headless Chromium if available, at desktop width and at a phone width (about 390 px), and look at both — layout bugs hide from grep, and the TOC row must wrap cleanly on a phone. In both shots, the house icon's left edge must line up with the h1's left edge and the Meeting Navigator link must sit directly above the title.

## Step 6a — Update the index

`Output/HTML/index.html` is the site's front page. After building or rebuilding pages, bring it into line with them:

- Add a row for each new meeting in its calendar-year group (newest first), with a short summary snippet and flag chips; update the chips of any rebuilt page from its flag cards; and update the meeting counts in the year headings, the table caption and the footer.
- **Coverage line: newest date first, and the newest date is a link.** The `Coverage` entry in the facts panel lists the range of dates covered from the most recent meeting to the oldest, and the most recent date links to that meeting's page. Use the sibling file name, percent-encoded:

  ```html
  <div><dt>Coverage</dt><dd>128 meetings, <a href="17594%20SchoolBoard091626.mp4.HTML">September 16, 2026</a> – February 1, 2023; new meetings added as they are processed</dd></div>
  ```

  Recompute the count and both dates from the pages actually present each run; when a newer meeting is added, move the link to it. The oldest date stays plain text.
- Any outside link on the index (press, statutes, Cablecast) follows "Video and document links open in a new tab"; links to meeting pages stay in the same tab.
- Leave `DataQualityReport.HTML` and `Claremont-Deficit-Crisis-Timeline.HTML` alone unless the user asks; they describe their own compiled scope.
- Run the validator on the index as well; the link must resolve.

## Step 7 — Deliver

Send each new or changed file with SendUserFile and, when the device is connected, commit them into `Output/HTML/` with device_commit_files. For a large batch (a full rebuild is 315 files), bundle the files into one `.tgz`, commit that single archive into `Output/_to_delete/`, unpack it into a scratch folder in the device shell (outside `mnt/`), copy each file over its target with `cat src > dest`, then `cmp` every file against the bundle. Do not `tar x` straight into `Output/HTML/`: deletion is disabled in connected folders, so tar's unlink-before-write fails on every existing file ("Cannot open: File exists") and nothing is replaced. Before overwriting, confirm a backup of the current pages exists in `Output/_to_delete/`. Summarize per meeting: what was built, the flag counts by severity, and anything skipped and why. List each board policy section read during the run (code, section, history dates, date read) so Kevin can add it to the project's anchor notes. If a run changed a convention (palette, template structure, a new legal anchor), record it in the project's `html_pages` memory so future runs stay consistent.

## Reference map

- `assets/style.css` — the canonical stylesheet (508-validated palette, snip pattern, chips, CSS-injected disclaimer). Copy, don't fork. It lacks the `.toc` rules, the `.sitenav` rules and the phone-width rules; add all three on copy as described in "Page table of contents", "Meeting Navigator link" and "Phone widths".
- `references/page-template.md` — page anatomy, markup skeleton, and the exact patterns for facts/snips/chips/flags/appendix/footer. Its relative-link instructions are superseded by "Project-file links: files in `Dialogue/` only", its outward links lack the new-tab attributes that "Video and document links open in a new tab" requires, and its skeleton lacks the TOC and the two Meeting Navigator links, which "Page table of contents" and "Meeting Navigator link" add.
- `references/legal-anchors.md` — verified citation catalog with URLs, holdings, verification dates, and volatility notes; instructions for adding anchors.
- "GASB accounting anchors" (in this file) — verified GASB statements, Rev 1102.03, and the NH handbook, with fiscal-year vintages, for accounting flags. Not yet in `references/legal-anchors.md`.
- "Board policy anchors" (in this file): the Claremont School Board policy index (Google Doc `1JmygIGNaVc8ZfaQWtoIA25tRaBGw2Oh5k5ARsGlreqg`), how to read a policy, the date rule, the severity rule, and routing tables from documents and subjects to policy codes.
- `scripts/condense_dialogue.py` — dialogue CSV → compact analysis view.
- `scripts/validate_pages.py` — structural, accessibility, and convention checks; run before delivering.