# Page template — anatomy and markup patterns

Every meeting page follows the same anatomy so readers can move between meetings without relearning the layout. The stylesheet (`assets/style.css`, deployed as `Output/HTML/style.css`) supplies all presentation; pages carry structure only.

## File conventions

- Path: `Output/HTML/{base}.HTML` — `{base}` is the meeting's video/CSV base name verbatim, extension `.HTML` uppercase.
- `<title>`: MAP.md's meeting heading plus a short qualifier (e.g. `Claremont School Board — August 5, 2026 | Regular meeting`).
- All links to project files are relative to `Output/HTML/` and percent-encode spaces: `../Dialogue/Claremont%20School%20Board%20-%208526.CSV`, `../../Input/Videos/...`, `../../Input/SupportingDocuments/MAP.md`.
- Cross-page links use the sibling file name, also percent-encoded, optionally with a `#flag-N` fragment.

## Skeleton

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{Meeting heading} | {qualifier}</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>

<header>
  <h1>{Meeting heading exactly as in MAP.md}</h1>
  <p class="subtitle">{One-sentence framing: meeting type, what the page was generated from.} Timestamps link to the same moment in the Cablecast recording.</p>
  <!-- That sentence (or the same wording in the timeline intro) is required on any
       page whose timestamps deep-link; see "Timestamp deep links" below. -->
  <dl class="facts">
    <div><dt>Body</dt><dd>…</dd></div>
    <div><dt>Date</dt><dd>{Day-of-week}, {Month D, YYYY}</dd></div>
    <div><dt>Start time</dt><dd>{scheduled}; {actual anchors: nonpublic times, adjournment, recording duration}</dd></div>
    <div><dt>Location</dt><dd>{from the agenda; if unstated, say "Not stated in available records" + best contextual hint}</dd></div>
    <div><dt>Recording</dt><dd><a href="{Cablecast URL}">Cablecast: {exact gallery title}</a> {duration + coverage caveat}</dd></div>
    <div><dt>Minutes</dt><dd>{links, or "None located in the district's public shares as of {date}"}</dd></div>
  </dl>
</header>

<main id="main">
  <h2 id="participants">Participants</h2>   <!-- one table, see below -->
  <h2 id="agenda">Agenda</h2>               <!-- official items + disposition -->
  <h2 id="topics">Discussion timeline</h2>  <!-- chronological topics -->
  <h2 id="flags">Items flagged for review</h2>
  <h2 id="appendix">Appendix — source files</h2>
</main>

<footer class="pagefoot">
  <p>Generated {date} for the Government Transparency Project from {inputs}. {Transcript-quality caveats: diarization state, known label corrections.} Flags are generated review aids, not determinations of law, and may be incomplete or wrong — verify against the recording and primary sources before relying on them.</p>
</footer>
</body>
</html>
```

Do not add the disclaimer text to the HTML — `style.css` injects it after the body content via `body::after`. Do not add `<style>` blocks or inline `style=` attributes.

## Participants table

Columns: Name | Role | Participation. One row per person in the record: members (mark absentees with `<strong>Absent</strong>` and note written submissions), administrators, clerk, guests (auditor, treasurer), honorees, and each citizens'-comment speaker ("Citizens' comments — Ward N" as the role). Spell names per the official minutes; when the dialogue CSV uses a different label, keep a parenthetical (`labeled "Mike Campbell" in the dialogue file — see method note`). A caption states the sourcing rule.

## Agenda table

Columns: Taken up (timestamp or scheduled time) | Item | Agenda text / disposition. A timestamp in "Taken up" gets the seekto deep link (see "Timestamp deep links"); a scheduled clock time ("6:00 p.m.") stays plain text. The third cell is a snippet (pattern below) that leads with the official agenda wording in quotes, then the disposition — motions, seconds, amendments, vote tallies with names on split votes. Note floor amendments explicitly. If no agenda was posted, say the item list is reconstructed from the chair's transitions.

## Discussion timeline table

Columns: Time | Topic | What was said | Flags. Time is `H:MM:SS` from the CSV, wrapped in a seekto deep link (see "Timestamp deep links" below). "What was said" is a snippet that front-loads concrete material — figures, quotes, vote counts — before color. The Flags cell holds zero or more chips linking to flag cards:

```html
<a class="chip chip-high" href="#flag-1">HIGH</a>
<!-- chip-high | chip-med | chip-obs | chip-pos -->
```

## Timestamp deep links

Every displayed `H:MM:SS` is an anchor into the meeting's remote video, so a reader can check any claim against the recording in one click:

```html
<td class="num"><a href="{Remote video URL}&amp;seekto={seconds}">0:31:54</a></td>
<!-- e.g. href="https://reflect-claremont.cablecast.tv/internetchannel/show/17473?site=1&amp;seekto=1914" -->
```

- `{Remote video URL}` is the meeting's `Remote video:` link from MAP.md, verbatim. It already carries `?site=1`, which is why `seekto` joins with `&` — write it as `&amp;` so the HTML stays valid.
- `{seconds}` = h×3600 + m×60 + s of the displayed time. For table rows, take the CSV's `Start (sec)` integer and render the visible `H:MM:SS` from that same number, so text and link cannot disagree. The validator errors on any mismatch.
- Link every displayed time, wherever it appears: agenda "Taken up" cells, timeline Time cells, in-prose mentions ("…was revisited and confirmed at 0:36:25"), and flag-cite ranges — link each endpoint of a range separately.
- Leave plain, with no link: values that name the recording's extent rather than a watchable moment — durations ("recording runs 1:17:43"), end/cutoff points ("cuts off mid-sentence at 1:10:07"), and the duration parenthetical after the Recording link; clock times of day ("6:00 p.m."); and shorthand that isn't full `H:MM:SS` ("–0:56"). A duration link invites a click that seeks to dead air at the end of the stream.
- Say what the links do, once per page, in the subtitle or the timeline intro, using this exact wording: "Timestamps link to the same moment in the Cablecast recording" — the validator requires that phrase on any page with seekto links (continuing the sentence afterward is fine: "…recording (video links also in the appendix).").
- Provenance and its caveat: `&seekto={seconds}` is the project's convention (Kevin, 2026-08-19). Cablecast does not publicly document the parameter; if a spot-check ever shows the player ignoring it, tell the user rather than silently switching to another parameter — a wrong guess that jumps to the wrong moment is worse than a link that merely opens the show page.
- If MAP.md has no `Remote video:` line for the meeting, print plain timestamps throughout and note the absence in the method footer. Never guess a show ID or borrow another meeting's URL.

## The snippet pattern (dense view, 508-safe)

```html
<span class="snip" tabindex="0">Full text goes here — the stylesheet clamps it
to two lines and expands it on hover, keyboard focus, or focus-within. The full
text is always in the DOM, so assistive technology reads it regardless.</span>
```

`tabindex="0"` is load-bearing: it is what makes the expansion keyboard-operable (WCAG 2.1.1) and it triggers the caret affordance in the CSS. Never convey the hidden text via `title=` attributes or JavaScript tooltips — those fail keyboard and touch users.

## Flag cards

```html
<article class="flag flag-high" id="flag-1">  <!-- flag-high|flag-med|flag-obs|flag-pos -->
  <h3><span class="chip chip-high">HIGH</span> {Specific claim, not a vague theme}</h3>
  <p>{What happened, grounded in the record with timestamps; why it matters under the cited rule;
     any mitigation stated in the meeting — fairness builds credibility.}</p>
  <p class="cite">Sources: <a href="{primary-source URL}">{Citation (holding in a few words)}</a>; …</p>
</article>
```

Precede the cards with the standing caveat paragraph: flags are a reviewer's aid, not findings of violation, not legal advice; each flag cites the rule it rests on. Order cards HIGH → MEDIUM → OBSERVATION → POSITIVE, and include POSITIVE cards where earned.

## Appendix

Three subsections, `<ul class="compact">` lists:

1. **Official and public sources** — Cablecast show link (exact gallery title), Drive packet folder with document count, each packet document by its exact Drive name (typos included, with a `<span class="tag">` note that the typo is the district's), minutes links, and explicit negatives ("No packet … exists in [share] (verified {date})").
2. **Project files** — relative links to the dialogue CSV, video, diarized transcript JSON, and MAP.md, introduced by "relative links work when this page is opened from `Output/HTML/`".
3. **Laws and rules cited on this page** — every citation that appears in the flags, grouped (state / session laws / federal), so a reader can audit the legal basis in one place.
