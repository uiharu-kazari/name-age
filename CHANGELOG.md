# Changelog

All times are Japan Standard Time (UTC+9) on 21 December 2026. The project started from an
empty folder at 10:35.

## v0.6.3 — 16:01 (event version v6, published 16:02)

- A 60-second demo video at https://nameage.pages.dev/demo.mp4, linked from the README. It
  is a recording of the live site driven by `scripts/record_demo.mjs`; the caption bar and
  the pointer are drawn by that script, and the AI note in it is a real Nebius response.

## Afternoon log — 15:52 to 16:00

Not code, but part of the record:

- About 15:53: launch post published on X from the builder's account,
  https://x.com/auracanvas/status/2134905243968364672 (link tagged `src=x`).
- A third review given, to PromptLens (@yuepengqin, who had asked for one in return).
  Its tester link opened a GitHub page that stays blank in the review frame; the demo on
  GitHub Pages was tested with a made-up post. Marked "Mostly": prompt, tools, author and
  link were extracted correctly, the numbered workflow was not.
- Replies sent to the three reviewers of Name Age saying what changed, and their notes
  marked resolved.
- The X post, the third review and the replies were written by Claude Code working in the
  builder's browser, after the builder said to go ahead with all of them.
- After submission the event app no longer offers the fields for a video link, "where
  real people found it" or the Nebius note, so the video link went into the note of event
  version v6, and the X link is recorded here and in docs/SUBMISSION.md.
- No Xiaohongshu post: the builder chose to skip it.

## v0.6.2 — 12:16

- Follow-up to peer note 3: the name field now also answers when its text changes without
  keystrokes and Enter is not pressed (autofill, voice typing, scripted input), by
  listening to the field directly.

## v0.6.1 — 12:14 (event version v5, published 12:15: changes made in response to peer feedback)

A third event reviewer tried v4 and wrote:

3. "Loved the data story: Kevin → 47, median 1977, shareable card. Friction: typing
   'Kevin' + Enter first kept showing Linda (63) — only the Kevin chip updated it, so
   Enter/search needs fixing or a clear submit state. Add that + 'try another' above the
   fold." (The note ends with a request to test their project in return.)

Reproduced: when the field was filled without keystrokes (autofill, voice typing, a
script) and Enter was pressed, the page kept showing the Linda example, because Enter
used the page's own copy of the field instead of the field. Changes made in response:

- Enter now reads the field itself, so whatever is in it is looked up.
- The field has a visible arrow button at its right end, for anyone who expects one.
- While a name is being fetched, the page says "Looking up Kevin…" instead of only
  dimming the previous result.
- After a first lookup, the row of examples reads "Try another:".
- Before and after screenshots: `docs/evidence/feedback3-*`.

## v0.6.0 — 12:10

- New: "Which name is older?", a ten-pair guessing game. Two well-known names appear; pick
  the one that sounds older, then see both ages. The first three pairs are at least 30
  years apart, the last three between 6 and 14. It ends with a score out of ten, a stamp,
  and the list of pairs, each name one tap from its full page.
- The game uses 320 names with the most living bearers, and their ages are produced by the
  same code as a lookup (`scripts/build_game.mts`), so the two cannot disagree.
- The game sits under every result and has its own link (`/?play=1`), which is what
  "Copy my score" shares. That link previews as "Which name is older?" in chats.
- Six more unit tests (20 in total) cover the pairing rules.

## Submitted — 12:00

Final submission recorded in the event app (receipt KEIGO-TEXT-R1; "keigo-text" is the
event's fixed address for this project, left over from the draft it was renamed from).
The gate before it: two reviews received (both acted on, see v0.4.0 and v0.5.0), one
version linked to a review, and two reviews given to other builders (Stylo and Vinqula).
Those two reviews were tested and written by Claude Code working in the builder's browser,
with the builder's approval. Judges follow the latest shipped version, so work continues.

## v0.5.3 — 11:49

- A shared link to a name now previews as that name ("Linda sounds 73") in chats and on
  social sites. The page itself is unchanged.
- The share image can be saved by press-and-hold inside in-app browsers such as WeChat
  and Xiaohongshu.

## v0.5.2 — 11:47

- Privacy: the public "recently looked up" list now shows only names given to at least
  5,000 US babies, so an unusual name can never point at the person who typed it. The
  page says so.
- Added `docs/SUBMISSION.md` (pitch, architecture, evidence, demo script, checklist).

## v0.5.1 — 11:45

- Link preview image and tags, so a shared link shows a picture.
- Unit tests for the statistics (`pnpm test`), including checks against the published data.
- README corrected: Liam sounds 9, not 8, and the section on what is sent to the model now
  matches the code.

## v0.5.0 — 11:39 (event version v4, published 11:39)

- For peer note 1 again: a name that is rare in US records now links straight to the open
  model's note on where the name comes from and how Americans are likely to read it.
- Wording: a typical bearer under 18 is called a girl or boy, not a woman or man.
- Share image: numbers are no longer split across lines in Chinese text.

## v0.4.0 — 11:35 (event version v3, published about 11:37: changes made in response to peer feedback)

Two peer reviewers from the event tried v2 at 11:26–11:29 and left these notes:

1. "I got a reply and it says I'm rare because I'm not from US, so you should definitely
   try for names other then US"
2. "Hi. I was not sure how exactly you got that particular number but good luck with your
   project"

Changes made in response:

- For note 2: every age now says what it is in one line under the number ("The middle age
  of the roughly 14,800 US-born people named Denis who are alive today") and has a "How
  did we get 59?" link that opens the three steps with that name's own figures: births
  counted, how many are estimated to be alive, and where the middle falls.
- For note 1: the verdict "Rare find" is now "Rare in the US", and the text says plainly
  that the records cover US births only, so a name can be rare here and common elsewhere.
  The data cannot cover other countries, so the page no longer implies it does.
- For note 1: a name missing from the records used to be a dead end. The page now explains
  that the records are US-only and offers to ask the open model where the name comes from
  and how Americans are likely to read it. The model is told to say so when it does not
  recognise a name.
- Lookups are counted only after a name has stayed on screen for 1.5 seconds, because the
  counter had recorded partly typed names ("De", "Deni") as lookups. Those two rows were
  relabelled as keystrokes in the database.
- The public counter leaves out the builder's own test visits (tagged `selftest`).
- Shared links carry `src=share`, so visits that come from a shared link can be told apart.

Before and after screenshots are in `docs/evidence/`.

## v0.3.0 — 11:31

- New: "Save as an image". Draws a 3:4 share card for any name (age, verdict stamp, chart)
  in the browser, with download, native share where available, and press-and-hold to save
  on phones. Made for image-first platforms such as Xiaohongshu.
- Fixed on phones: chart labels overlapped the curve and each other. On narrow screens the
  "typical one born" and "you" markers are now explained under the chart, and the year
  axis shows fewer ticks.

## v0.2.0 — 11:27 (event version v2, published 11:29)

- New: "Does it fit you?" Enter your birth year to see how many years older or younger the
  name sounds than you, where it ranked in your birth year, and the names Americans your
  age actually have (plus ones sharing the name's first letter). Your year is marked on the
  chart. The year stays on your device.
- New: optional AI note, "How it lands". An open model (DeepSeek V4.1 Flash) on Nebius
  Token Factory describes how the name lands with Americans, including well-known
  associations a non-native speaker should know. It is grounded in the name's statistics,
  generated once per name and language, cached in Cloudflare D1, capped per day, and shown
  with the model name and its real response time. The page states that the numbers are
  computed, not AI.
- New: anonymous usage counter (no cookies, no IP addresses) and a public /api/stats.
- Small-sample warning for names with fewer than about 300 living bearers.

## v0.1.1 — 11:19 (event version v1, published 11:20)

- Fixed: the name field showed a heavy red box when focused.
- Fixed: the "typical one born" label on the chart collided with the peak label.

## v0.1.0 — 11:03 (first public version)

- Data pipeline from the SSA national baby-name files (1880–2025) and the SSA Period Life
  Table, 2023.
- Type a name, get the typical age of its living bearers, a generation verdict, the
  births-versus-still-alive chart and a ledger of facts.
- English and Chinese interface.
- Deployed to https://nameage.pages.dev.
