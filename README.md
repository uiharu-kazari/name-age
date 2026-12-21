# Name Age

**How old does your name sound?** Type any first name and see the typical age of the
people who carry it, worked out from 145 years of US birth records.

Live: https://nameage.pages.dev

[![Name Age showing that Jennifer sounds 47](docs/demo-poster.jpg)](https://nameage.pages.dev/demo.mp4)

**[Watch the 60-second demo](https://nameage.pages.dev/demo.mp4)**: a recording of the live
site, driven by `scripts/record_demo.mjs`. The caption bar and the red pointer are drawn by
that script; everything else is the site as visitors get it.

Linda sounds 73. Jennifer sounds 47. Liam sounds 9. The answer comes from data, not a
language model: every lookup reads real birth counts and a real life table.

## What it does

- **Age of a name.** The median age of the estimated living US-born bearers of the name.
- **Births vs. still alive.** A chart from 1880 to 2025: how many babies received the name
  each year, and how many of them are estimated to be alive today.
- **A verdict.** Great-grandparent name, Boomer name, Gen X name, Millennial name, Gen Z
  name, playground name, timeless, comeback or rare in the US.
- **How did we get that number?** One click opens the three steps with the name's own
  figures: births counted, how many are estimated to be alive, where the middle falls.
- **English and Chinese.** Many English learners choose their own English name; this shows
  whether the one they picked sounds like a classmate or like a grandparent.
- **Does it fit you?** Enter your birth year: see how much older or younger the name sounds
  than you, and which names Americans your age actually have.
- **How it lands (optional AI note).** An open model on Nebius Token Factory describes how
  the name lands with Americans today. See "Where the open model is used" below.
- **Save as an image.** A share card drawn in the browser, for image-first platforms.
- **Which name is older?** A ten-pair guessing game drawn from the 320 best-known names,
  using the same ages a lookup shows. The first pairs are decades apart; the last three are
  only a few years apart. The score can be shared as a link.

## How the number is made

1. Births per year come from the US Social Security Administration's national baby-name
   files, 1880 to 2025 (public domain). A name is listed for a year only if at least five
   babies received it.
2. Each year's births are multiplied by the chance of surviving from birth to today, taken
   from the SSA Period Life Table, 2023 (as used in the 2026 Trustees Report), separately
   for men and women.
3. The typical age is the median of that estimated living population; the "half of them
   are between" range is its interquartile range.

It covers people born in the US only and ignores migration. Treat it as a well-grounded
estimate, not a census.

## Where the open model is used (Nebius Token Factory)

The only AI feature is the optional "How it lands" note. Everything else is arithmetic on
public records.

- Code: [`functions/api/impression.ts`](functions/api/impression.ts)
- Endpoint: `https://api.tokenfactory.nebius.com/v1/chat/completions`
- Model ID: `deepseek-ai/DeepSeek-V4.1-Flash-1017-fast`
- The server computes the name's statistics itself and sends only those to the model. The
  one thing a visitor controls is the name, which is cut down to letters only, 15 at most,
  so there is no room for a prompt of their own.
- A name that is missing from the US records can still be sent: the model is told the name
  is not in the records and is asked where it comes from, or to say plainly that it does
  not recognise it.
- Each name and language is generated once and stored in Cloudflare D1; new generations
  are capped per day. The app shows the model name and the measured response time next to
  every note, and labels it as AI-written.
- The API key is a Cloudflare Pages secret (`NEBIUS_API_KEY`); it is not in this repository.

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, TanStack Query, Zustand, Lucide. Static site
on Cloudflare Pages, with four small Pages Functions and a D1 database (`schema.sql`).
The data pipeline is one Python script with no dependencies, plus a short Node script that
lists the names for the game:

```sh
python3 -I scripts/build_data.py <folder with yobYYYY.txt files> public/data \
  scripts/source/ssa-period-life-table-2023.json
node scripts/build_game.mts   # Node 24: writes public/data/game.json with the page's own statistics code
pnpm install
pnpm dev
pnpm test   # unit tests for the statistics and the game, including checks against the published data
```

The names data is split into 464 small files by the first two letters of the name, so a
lookup downloads only the slice it needs.

## Usage counting

The site counts visits and lookups without cookies, accounts or IP addresses: a random id
kept in the browser, the event type, the name looked up, the language and where the
visitor came from. It honours Do Not Track. Totals are public at
[`/api/stats`](https://nameage.pages.dev/api/stats). The builder's own test visits are
tagged and left out.

## Feedback during the event

Peer reviewers' notes, what changed because of them, and before and after screenshots are
in [CHANGELOG.md](CHANGELOG.md) (v0.4.0, v0.5.0 and v0.6.1) and
[`docs/evidence/`](docs/evidence).

## Starting point (Merry Shipmas 2026)

This project started from an empty folder on 21 December 2026 at 10:35 JST (01:35 UTC),
about six and a half hours before the submission deadline. The first commit is the
`create-vite` React + TypeScript template plus the first working version. There was no
earlier code, design or data work. See [CHANGELOG.md](CHANGELOG.md) for each release.

Tools used: Claude Code (Claude Fable 5.2) wrote the code under the builder's direction.
Fonts: Fraunces and IBM Plex Mono (SIL Open Font License), self-hosted.

## License

Code: MIT. Data: US government public domain.
