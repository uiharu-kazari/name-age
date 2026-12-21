# Changelog

All times are Japan Standard Time (UTC+9) on 21 December 2026. The project started from an
empty folder at 10:35.

## v0.2.0 — 11:27 (event version v2)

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
- Published as the event's v1 at 11:20 was v0.1.1.

## v0.1.1 — 11:19

- Fixed: the name field showed a heavy red box when focused.
- Fixed: the "typical one born" label on the chart collided with the peak label.

## v0.1.0 — 11:03 (first public version)

- Data pipeline from the SSA national baby-name files (1880–2025) and the SSA Period Life
  Table, 2023.
- Type a name, get the typical age of its living bearers, a generation verdict, the
  births-versus-still-alive chart and a ledger of facts.
- English and Chinese interface.
- Deployed to https://nameage.pages.dev.
