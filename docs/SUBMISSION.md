# Name Age: submission package

Merry Shipmas 2026 · Open Build + Nebius power-up · builder @kazari

- Live: https://nameage.pages.dev
- Code: https://github.com/uiharu-kazari/name-age
- Usage counter (public): https://nameage.pages.dev/api/stats

## Pitch

**Type a first name. See how old it sounds.**

One sentence: Name Age tells you the typical age of the living Americans who share a
first name, worked out from 145 years of birth records, so anyone choosing or carrying an
English name can see which generation it belongs to.

## Short description (140 characters, as entered in the event app)

Type any first name and see how old it sounds, from 145 years of US birth records. For
the curious and English learners picking a name.

## Long description

Every first name carries an age. Linda sounds 73. Jennifer sounds 47. Liam sounds 9.
People born in the US pick this up without thinking; everyone else has to guess. Millions
of English learners choose their own English name, often from a textbook or a teacher's
list, and have no way to know that Cherry reads as a grandmother or that Kevin is
somebody's dad.

Name Age answers the question in one step. Type a name and the page shows:

- the middle age of the estimated living people with that name, as one large number;
- a stamp with the generation it belongs to (Boomer name, Gen X name, playground name,
  comeback, rare in the US and so on);
- a chart from 1880 to 2025 of babies given the name each year against how many of them
  are estimated to be alive now;
- "How did we get 73?", which opens the three steps with that name's own figures;
- "Does it fit you?": enter your birth year and see how many years older or younger the
  name sounds than you, where it ranked the year you were born, and what Americans your
  age are actually called;
- an optional note written by an open model on Nebius Token Factory about how the name
  lands with Americans, shown with the model name and its measured response time;
- a share image for image-first platforms, and a link to the exact result;
- "Which name is older?": ten pairs of well-known names, pick the older-sounding one, get
  a score to send to a friend. It uses the same computed ages.

The number is arithmetic on public records. No model guesses it. The interface is in
English and Chinese, needs no account, and answers as you type.

## Who it is for, and the problem

- **English learners choosing or carrying an English name**, especially Chinese speakers,
  for whom picking an English name is routine. They cannot hear how dated a name sounds.
- **Curious native speakers** who want to see their own name's generation and send the
  result to a friend or a parent.
- Also useful to expecting parents and writers naming characters.

## What makes it different

- The answer is computed, and the page shows the working. Baby-name sites show
  popularity; they do not tell you how old the people with the name are today, which
  needs the life table as well as the birth counts.
- It says what it does not know: US births only, small-sample warnings, "rare in the US"
  instead of "rare", and a plain "no record" for names outside the data.
- AI is used for one optional thing it is suited to (connotations), is labelled, and
  never produces a number.
- It has its own look: a birth-registry ledger with a rubber stamp, not a dashboard.

## Technical architecture

- **Data pipeline** (`scripts/build_data.py`, no dependencies): reads the SSA national
  baby-name files for 1880–2025 and the SSA Period Life Table, 2023, and writes 464 small
  JSON files keyed by the first two letters of a name (105,966 names), plus the top names
  for each birth year. A lookup downloads one slice, typically 10–100 KB.
  `scripts/build_game.mts` lists the 320 best-known names for the game by running the
  page's own statistics code over the same files.
- **Front end**: React 19, TypeScript, Vite, Tailwind CSS 4, TanStack Query, Zustand.
  The statistics run in the browser (`src/lib/stats.ts`), the chart is hand-written SVG,
  the share image is drawn on a canvas. Fonts are self-hosted.
- **Hosting**: Cloudflare Pages. Four Pages Functions: `/api/impression` (the Nebius
  call, cached in D1, daily cap), `/api/event` and `/api/stats` (anonymous usage counts
  in D1), and one that rewrites the link-preview text for a shared name or score.
- **Tests**: `pnpm test` runs 20 unit tests on the statistics and the game, including
  checks against the published data.

## Nebius Token Factory evidence

- Code: `functions/api/impression.ts`
  (https://github.com/uiharu-kazari/name-age/blob/main/functions/api/impression.ts)
- Endpoint `https://api.tokenfactory.nebius.com/v1/chat/completions`, model
  `deepseek-ai/DeepSeek-V4.1-Flash-1017-fast`.
- Real request, visible to anyone: open a name, press "Ask an open model how … lands with
  Americans". The page shows the model name and the response time measured on the server
  (1.4–1.9 s for the first answer in our runs; later visitors get the stored answer and
  the page says so).
- The API key is a Cloudflare Pages secret and is not in the repository.
- What got in the way: reasoning models returned empty content at a low `max_tokens`
  because the budget was spent on reasoning. Fixed by raising the limit and setting
  `reasoning_effort: "low"`.

## Starting point

Started from an empty folder on 21 December 2026 at 10:35 JST, about six and a half hours
before the deadline. No earlier code, design or data work went into it. The event project
record was an earlier draft entry for a different idea ("Keigo Text"); it was renamed, and
nothing from that idea is used here.
Claude Code (Claude Fable 5.2) wrote the code under the builder's direction.

## What was built, in order

See `CHANGELOG.md` for the full list. Times are JST on 21 December.

| Time | Version | What |
| --- | --- | --- |
| 10:35 | — | Empty folder |
| 11:03 | v0.1.0 | Data pipeline, lookup, chart, verdict, English and Chinese, deployed |
| 11:19 | v0.1.1 | Focus and chart label fixes (event v1) |
| 11:27 | v0.2.0 | "Does it fit you?", Nebius AI note, anonymous counter (event v2) |
| 11:31 | v0.3.0 | Share image, phone chart fixes |
| 11:35 | v0.4.0 | Changes from peer feedback (event v3) |
| 11:39 | v0.5.0 | More from peer feedback, wording (event v4) |
| 11:45 | v0.5.1 | Link preview image, unit tests |
| 11:47 | v0.5.2 | Only common names on the public "recently looked up" list |
| 11:49 | v0.5.3 | Per-name link previews; share image saves inside in-app browsers |
| 12:00 | — | Final submission recorded (receipt KEIGO-TEXT-R1) |
| 12:10 | v0.6.0 | "Which name is older?" game |
| 12:14 | v0.6.1 | Enter fix, go arrow, "Looking up…" state from a third peer note (event v5) |
| 12:16 | v0.6.2 | The name field answers text that arrives without keystrokes |
| 15:53 | — | Launch post on X: https://x.com/auracanvas/status/2134905243968364672 |
| 16:01 | v0.6.3 | 60-second demo video at https://nameage.pages.dev/demo.mp4 (event v6, 16:02, the version judges open) |

## Changes made because of feedback

Two event reviewers tried v2 and a third tried v4. All three notes led to changes the
same day. Before and after screenshots are in `docs/evidence/`.

| Note | Change |
| --- | --- |
| "I was not sure how exactly you got that particular number" | Every age now states what it is in one line and opens the three steps with that name's own figures (event v3) |
| "it says I'm rare because I'm not from US, so you should definitely try for names other then US" | "Rare find" became "Rare in the US"; the page says the records cover US births only; rare and missing names link to an open-model note on where the name comes from (event v3 and v4) |

| "typing 'Kevin' + Enter first kept showing Linda … Enter/search needs fixing or a clear submit state. Add that + 'try another' above the fold" | Reproduced with a field filled without keystrokes. Enter now reads the field itself; the field has a visible arrow button; a "Looking up Kevin…" line shows while fetching; the examples row reads "Try another:" after a lookup (event v5) |

The data cannot be extended to other countries in a day, so the fix was to stop implying
it could, and to give those visitors something useful instead of a dead end.

## Reviews given

The event asks each builder to test two other projects; a third was given in return for
a review received. All three were tested and written by Claude Code working in the
builder's browser, with the builder's approval, and sent under the builder's handle:

- **Stylo** (@vinay-2): used the chat for several minutes with a made-up request. Marked
  "Mostly". Notes: the outfits arrived as names and a total with no pictures or links
  until asked; the tester's messages and sizes showed up in the site's public message feed.
- **Vinqula** (@denis): the main feature needs a Mac app download and connected accounts,
  which the tester did not do. Marked "Got stuck", and the note says so: the page shows no
  real drafted reply, pricing is not stated, and the testimonials read like placeholders.
- **PromptLens** (@yuepengqin): the tester link opened a GitHub page that stays blank in
  the review frame, so the demo on GitHub Pages was used, with a made-up post. Marked
  "Mostly": the quoted prompt, five tools, author and link came out right and the card
  saved; the numbered workflow came out empty and the suggested use was off.

## Real usage so far

Measured by the site's own anonymous counter (no cookies, no IP addresses). As of 12:15
JST on 21 December, excluding the builder's test visits:

- 8 visitors, 3 completed lookups (Vinay, Denis, Kevin), 1 AI note requested.
- The three lookups match the three event peer reviewers' notes. The other visits made
  no lookup. Several arrived within minutes of the submission, when the event platform
  took its own screenshot of the page for the voting card, so they are probably automated
  checks; that is a guess.
- One message was posted in the event's café chat at 12:01 with a link tagged `src=cafe`.
  No visit with that tag has been recorded yet.
- A launch post went out on X at about 15:53 with a link tagged `src=x`:
  https://x.com/auracanvas/status/2134905243968364672. Visits with that tag will show in
  the live numbers below.
- **No outside users can be claimed yet** (checked again at 16:00: still 8 visitors and 3
  lookups, none tagged `x` or `cafe`).

Live numbers: https://nameage.pages.dev/api/stats, split by source. Visits from
`app.merryshipmas.com`, `cafe` and peer testers are participants, not outside users.

## 60-second demo video

Recorded and published: https://nameage.pages.dev/demo.mp4 (65 seconds, silent, with
captions). It is a recording of the live site driven by `scripts/record_demo.mjs`. The
event app stopped offering the video-link field once the project was submitted, so the
link lives here, in the README, and in the change note of event version v6.

The script it follows, with the lines a voice-over would say:

| Time | On screen | Say |
| --- | --- | --- |
| 0:00–0:06 | Home page, cursor in the name field | "Every first name has an age. If you didn't grow up in the US, you can't hear it." |
| 0:06–0:16 | Type "Linda". The 73 counts up, the stamp lands, the chart draws | "Linda sounds 73. That's the middle age of the Lindas alive today, from 145 years of birth records." |
| 0:16–0:24 | Click "How did we get 73?" | "It isn't an AI guess. Here are the births, the people still alive, and the middle." |
| 0:24–0:34 | Type "Cherry" with the Chinese interface, then "Coco" | "English learners pick names like Cherry, which reads as a grandmother, and Coco, who is 13." |
| 0:34–0:44 | Enter a birth year in "Does it fit you?", scroll the list of names | "Put in your birth year to see how far off your name is, and what people your age are called." |
| 0:44–0:52 | Press the AI note button; point at the model name and seconds | "One optional note comes from an open model on Nebius, with the model and response time shown." |
| 0:52–1:00 | "Save as an image", the card appears | "Save a card, send it to a friend. Built today, from an empty folder. nameage.pages.dev." |

## Recommended screenshots

1. Desktop, "Linda": the 73, the stamp and the full chart in one frame.
2. Desktop, "Denis" with "How did we get 59?" open (`docs/evidence/feedback2-after…`).
3. Phone width, Chinese interface, "Cherry".
4. "Does it fit you?" with a birth year and the list of names.
5. The AI note with the model name and response time line.
6. A share card (`zh-cherry.png` or `en-linda.png`).
7. Before and after pair for one piece of feedback.
8. The game: one revealed pair, and the score screen.

## Final checklist

- [x] Live link works without sign-up, on desktop and phone widths
- [x] Public repository with the Nebius code and model ID; key not in the repository
- [x] Event versions v1–v4 published with change notes
- [x] 3 reviews received; v3, v4 and v5 are each linked to one
- [x] Submission draft saved: what it does, live link, repository, what feedback taught
- [x] Nebius proof link saved in the event app
- [x] Two other apps reviewed (see "Reviews given")
- [x] Submitted at 12:00 JST, receipt KEIGO-TEXT-R1; judges follow the latest version
- [x] Reviewers answered in the event inbox; all three notes marked resolved
- [x] 60-second video recorded and linked from the README
- [x] Launch post on X
- [ ] Not possible after submission: the event app's video-link, "where real people found
      it" and Nebius tech-note fields are no longer shown
- [ ] Keep bringing outside users until 23 December (direct messages, WeChat, Xiaohongshu)
