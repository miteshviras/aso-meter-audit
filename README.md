# ASO Meter audit skill

**An App Store Optimization (ASO) audit for AI agents.** Give your agent an App Store or Google Play link, or open an app project, and it scores the listing, checks it against store policy, and writes a report with exact fixes and ready-to-paste text.

```sh
npx aso-meter-audit
```

Then, in Claude Code:

```
Audit this listing: https://apps.apple.com/us/app/your-app/id123456789
```

Made by [ASO Meter](https://asometer.com). Free and MIT licensed. It works on its own, and gets better data when you connect the optional [ASO Meter MCP server](#connect-aso-meter-optional).

<a href="https://www.buymeacoffee.com/miteshviras329"><img src="https://img.buymeacoffee.com/button-api/?text=Buy%20me%20a%20coffee&amp;emoji=&amp;slug=miteshviras329&amp;button_colour=FFDD00&amp;font_colour=000000&amp;font_family=Cookie&amp;outline_colour=000000&amp;coffee_colour=ffffff" alt="Buy me a coffee" height="50"></a>

---

## Contents

- [What it does](#what-it-does)
- [What you get](#what-you-get)
- [Install](#install)
- [Usage](#usage)
- [Modes](#modes)
- [Where the data comes from](#where-the-data-comes-from)
- [Connect ASO Meter (optional)](#connect-aso-meter-optional)
- [Scoring](#scoring)
- [Policy check](#policy-check)
- [Quality gates](#quality-gates)
- [Deeper checks](#deeper-checks)
- [Fixes and tests](#fixes-and-tests)
- [The report](#the-report)
- [What it can't check](#what-it-cant-check)
- [Platform reference](#platform-reference)
- [Privacy and safety](#privacy-and-safety)
- [FAQ](#faq)
- [Development](#development)
- [Credits and license](#credits-and-license)

---

## What it does

- **Scores the listing** on a 7-pillar, 155-point rubric: title, icon, keywords, description, screenshots, preview video, and ratings and reviews. iOS and Android are scored separately.
- **Checks store policy.** It checks the current metadata and every suggested change against Apple's App Store Review Guidelines and Google Play's policies, rating each problem as a violation, a risk or advisory. A fix that breaks policy is never suggested.
- **Shows its sources.** Every number is tagged with where it came from. Anything it couldn't check is left out of the score and listed, never guessed. It never invents search volumes or benchmarks.
- **Quotes your listing.** Each finding quotes the real text, count or screenshot it's about. You won't get generic advice like "add a call to action".
- **Goes deeper than a score.** It also builds:
  - a keyword plan with gaps against competitors
  - a review analysis with themes, trend and reply templates
  - a first-impression check
  - freshness, size, stability and category checks
  - localisation and seasonal plans
  - a category playbook
- **Writes the fix for you.** You get:
  - 2 or 3 ready-to-paste versions of each weak field, checked against limits and policy
  - a shot-by-shot screenshot plan
  - an A/B test plan that uses only what each store can really test
- **Works before you submit.** Inside an app project it reads your Fastlane metadata. It can audit it on its own, compare it with what's live, or run a pre-launch checklist.

## What you get

Each full audit writes a folder `aso-audit/<app>-<date>/` into your project:

| File | What it is |
|---|---|
| `report.html` | Interactive, works offline, light and dark mode. Score cards, a pillar checklist with evidence and fixes for every point, and a **live score**: tick the fixes you plan to make and watch the grade change. Plus all the sections listed in [The report](#the-report) |
| `report.md` | The same findings as plain Markdown, for an editor or a pull request |
| `action-plan.md` | A P0 / P1 / P2 checklist that pastes into Notion, Linear or GitHub issues, with effort, design need, owner and exact action, plus a 4-phase roadmap |
| `metadata/*.txt` | The recommended text for each changed field, named like Fastlane's files, ready to paste or drop into `fastlane/metadata/` |

In chat you get a summary of at most 30 lines:
- the grade, its label and how much of the rubric could be checked
- the pillar breakdown
- three top issues and three to five quick wins
- what couldn't be checked
- where the files are

Ask about one part ("review my screenshots", "is my title allowed?") and it runs only that part, without the full report.

## Install

### Claude Code

```sh
npx aso-meter-audit            # for all your projects (~/.claude/skills/aso-audit)
npx aso-meter-audit --project  # this project only (./.claude/skills/aso-audit)
```

Use `--project` and commit `.claude/skills/aso-audit/` to share the skill with your team.

### Other agents

```sh
npx aso-meter-audit --agents           # ~/.agents/skills/aso-audit (Codex and other agents that read it)
npx aso-meter-audit --dir path/to/skills
```

`--dir` works for any agent that reads skill folders: it installs to `<path>/aso-audit/SKILL.md`. If your agent has no skills folder, point its rules or instructions file at that `SKILL.md`.

### claude.ai

Zip the `skills/aso-audit` folder from this repo and upload it under **Settings → Capabilities → Skills**.

### As a Claude Code plugin

This repo is also a plugin (`.claude-plugin/plugin.json`, with the skill in `skills/aso-audit/`). To try it from a clone:

```sh
claude --plugin-dir ./aso-meter-audit
```

### Without installing anything

If your agent is connected to the ASO Meter MCP server, its `audit` prompt (`/mcp__asometer__audit` in Claude Code) serves the same instructions.

### All installer options

| Option | What it does |
|---|---|
| *(none)* | Install to `~/.claude/skills/aso-audit` |
| `--project` | Install to `./.claude/skills/aso-audit` |
| `--agents` | Install to `~/.agents/skills/aso-audit` |
| `--dir <path>` | Install to `<path>/aso-audit` |
| `--uninstall` | Remove the skill from the place chosen by the other options |
| `-h`, `--help` | Show help |

**Update:** run the same command again. The old copy is replaced, so files dropped from a newer version don't stay behind.

**Uninstall:** `npx aso-meter-audit --uninstall` (add `--project`, `--agents` or `--dir` if you installed it there).

Needs Node.js 18 or later, only for the installer. The skill itself is one Markdown file.

## Usage

The skill starts on its own when you paste a store link or talk about your listing. You don't need a special command.

**One platform**

```
Audit this listing: https://play.google.com/store/apps/details?id=com.your.app
```

**Both platforms in one report**

```
Audit https://apps.apple.com/us/app/your-app/id123456789
and https://play.google.com/store/apps/details?id=com.your.app
```

**With competitors** (up to 3)

```
Audit https://apps.apple.com/us/app/your-app/id123456789
Competitors: https://apps.apple.com/us/app/rival-one/id111, https://apps.apple.com/us/app/rival-two/id222
```

**Before you submit** (inside an app project)

```
Audit my store listing
```

**One part only**

```
Review my screenshots: https://apps.apple.com/us/app/your-app/id123456789
Is my Play Store title allowed by Google's policy?
Write better subtitle options for my app
Build a keyword plan for my app
Write replies to my latest negative reviews
Plan an A/B test for my screenshots
```

**Give it more for a better audit**
- your iOS keyword field (it's private)
- your icon and screenshots, if your agent can't open images
- how often you reply to reviews
- App Store Connect or Play Console exports: impressions, conversion, search terms, Android vitals, app size
- keyword data from a tool you use

## Modes

| You give it | Mode | What happens |
|---|---|---|
| A store link, App Store id or Play package name | **Live** | Audits the live listing |
| Nothing, inside an app project | **Project** | Reads the store metadata in the repo and audits that. Adds a pre-launch checklist if the app isn't live |
| A link, while inside the app's project | **Compare** | Audits the live listing, then shows field by field what your pending metadata would change and whether it raises or lowers the score |
| A question about one part | **Focused** | Runs only the matching checks |

In project mode it looks for, in this order:

| Source | Files |
|---|---|
| Fastlane iOS | `fastlane/metadata/<locale>/name.txt`, `subtitle.txt`, `keywords.txt`, `promotional_text.txt`, `description.txt`, `release_notes.txt`, and `fastlane/screenshots/<locale>/` |
| Fastlane Android | `fastlane/metadata/android/<locale>/title.txt`, `short_description.txt`, `full_description.txt`, `changelogs/`, `images/` |
| ASO Meter website files | `asometer-docs/app.md` |
| Xcode / Gradle | `Info.plist`, `*.xcodeproj`, `app/build.gradle*`, `AndroidManifest.xml`. These give the app id only, which it uses to find the live listing |

## Where the data comes from

Every fact in the report carries one of these tags:

| Tag | Source |
|---|---|
| `[store]` | The live App Store or Google Play page |
| `[ASO Meter]` | An ASO Meter audit (scraped listing, ranks, reviews) |
| `[project]` | A file in your repo |
| `[user]` | Something you told the agent, or an export you gave it |
| `[estimate]` | The agent's judgement, with its reason |

**Rules it follows**
- It never invents search volumes, download counts, conversion rates, category benchmarks or "X% of users" claims. If a number isn't available, it says so.
- Findings (what it saw) are kept apart from ideas (what it thinks might work). Each idea says how to check it.
- Apple Ads popularity is described as what it is: an index from 5 to 100, not a search count.

**How it gets the listing**

1. **ASO Meter MCP, if connected.** It gets the full scraped listing, up to 100 reviews, the ratings breakdown, real search ranks for the app's keywords and similar apps. It reuses a recent audit for free when there is one.
2. **Otherwise, the store page.** Play links get `&hl=en&gl=us`; App Store listings use Apple's public lookup API and the page.
3. **If that fails, it asks you** for each missing field, one at a time, so it never scores something it didn't see.

## Connect ASO Meter (optional)

Connecting the ASO Meter MCP server gives the audit real data instead of what a web fetch can see:

| Without ASO Meter | With ASO Meter |
|---|---|
| Whatever the store page returns (often missing the Play short description) | The full scraped listing |
| Keyword criteria 3.3 to 3.5 usually unverified | Real search ranks for the app's keywords |
| A few visible reviews | Up to 100 reviews, with themes, trend and sentiment |
| No ratings breakdown | The star histogram (criterion 7.2) |
| — | ASO Meter's own 0 to 100 score and findings, shown next to the grade |
| — | A link to the full report in the ASO Meter web app |

The same server also lets your agent draft and sync your app's website with ASO Meter.

### Setup

1. Sign in at **https://builder.asometer.com/connect** and create an access token.
2. Add the server to your agent:

**Claude Code**

```sh
claude mcp add --scope user --transport http asometer https://builder.asometer.com/mcp --header "Authorization: Bearer <token>"
```

**Cursor** (`~/.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "asometer": {
      "url": "https://builder.asometer.com/mcp",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```

**VS Code** (run "MCP: Open User Configuration")

```json
{
  "servers": {
    "asometer": {
      "type": "http",
      "url": "https://builder.asometer.com/mcp",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```

**Codex** (`~/.codex/config.toml`)

```toml
[mcp_servers.asometer]
url = "https://builder.asometer.com/mcp"
http_headers = { "Authorization" = "Bearer <token>" }
```

**Gemini CLI**

```sh
gemini mcp add --scope user --transport http --header "Authorization: Bearer <token>" asometer https://builder.asometer.com/mcp
```

Keep the token in your user settings, not in the project, so it never gets committed.

### Tools and credits

| Tool | Cost | What it does |
|---|---|---|
| `list_audits` | Free | Your latest audits and how many credits you have |
| `start_audit` | 1 audit credit | Starts an ASO Meter audit of a store link |
| `get_audit` | Free | Status of an audit and, once done, its data |

The skill always **asks before spending a credit** and offers to reuse an audit of the same app from the last 7 days for free. A failed or stuck audit gives the credit back. MCP calls count toward your plan's monthly MCP allowance.

## Scoring

Each criterion scores its full points or 0. The only exception is 7.1 (rating), which has fixed tiers.

### Pillar 1: Title + subtitle (iOS) / title + short description (Android), 25 points

| # | Passes when | Pts |
|---|---|---|
| 1.1 | No root word appears in both fields (brand excepted) | 5 |
| 1.2 | At least 80% of each limit is used: title ≥ 24/30, subtitle ≥ 24/30 or short description ≥ 64/80 | 5 |
| 1.3 | The main search term is in the first 15 characters of the title, or right after a short brand name | 5 |
| 1.4 | Title and subtitle words combine into at least 2 extra realistic search phrases | 5 |
| 1.5 | iOS: the subtitle adds new keywords and a reason to download. Android: the short description is a natural sentence with the main keyword once, not starting with the brand, no emoji or ALL CAPS | 5 |

### Pillar 2: Icon, 20 points (needs the image)

| # | Passes when | Pts |
|---|---|---|
| 2.1 | Still clear at 29 to 40 px; no text; one strong shape | 5 |
| 2.2 | Matches the app's colours and logo in the screenshots | 5 |
| 2.3 | Colour and shape clearly differ from similar apps | 5 |
| 2.4 | Strong contrast on light and dark backgrounds; not muted or busy | 5 |

### Pillar 3: Keywords, 25 points

| # | iOS passes when | Android passes when | Pts |
|---|---|---|---|
| 3.1 | Keyword field: single words, commas without spaces, singular forms, no repeats of title or subtitle words, no articles or prepositions, no "app", no app name, no competitor or Apple trademarks | 5 to 7 keyword themes appear naturally in the full description | 5 |
| 3.2 | Keyword field uses 95 to 100 of 100 characters | Main term at about 1% to 3% of words, no term above 3% | 5 |
| 3.3 | At least 3 checked terms rank in the top 50, or you show popularity data | Same | 5 |
| 3.4 | The main term ranks in the top 10 | Same | 5 |
| 3.5 | Outranks at least one named competitor on a shared term | Same | 5 |

Android density bands: 0% missing, under 1% light, 1% to 3% healthy, above 3% stuffing risk, above 5% likely penalised.

### Pillar 4: Description, 25 points

| # | Passes when | Pts |
|---|---|---|
| 4.1 | Easy to scan: short paragraphs, line breaks, bullets or headings | 5 |
| 4.2 | The first 170 characters (about 3 lines) say what the app does and for whom | 5 |
| 4.3 | The opening adds something the title and subtitle don't. Android: main keyword in the first sentence. iOS: judged on persuasion only, because Apple doesn't index the description | 5 |
| 4.4 | iOS: a clear call to action. Android: a closing line that invites use without "download now", "free" or other banned phrases | 5 |
| 4.5 | One tone across description and release notes, and the latest notes say what changed | 5 |

### Pillar 5: Screenshots, 25 points (needs the images)

| # | Passes when | Pts |
|---|---|---|
| 5.1 | iOS has 7 to 10, Android 6 to 8 | 5 |
| 5.2 | Captions stand out from the background; one main element per frame; consistent style | 5 |
| 5.3 | At least 80% have a caption readable on a phone without zooming | 5 |
| 5.4 | The first three sell the app: main benefit first, then core features or what makes it different. No splash, login or empty screens | 5 |
| 5.5 | The set tells a story: hook, core features, supporting features, then proof or a closing benefit. On Google Play, no "Download now", ranking, "free" or download-count text | 5 |

### Pillar 6: Preview video, 20 points

| # | Passes when | Pts |
|---|---|---|
| 6.1 | Has a preview video (iOS) or YouTube video (Android) | 5 |
| 6.2 | The first 5 seconds show the app working, without sound (autoplay is muted) | 5 |
| 6.3 | On-screen text uses at least 2 keywords from the title, subtitle or keyword field | 5 |
| 6.4 | Ends on a benefit or call to action | 5 |

### Pillar 7: Ratings and reviews, 15 points

| # | Passes when | Pts |
|---|---|---|
| 7.1 | Rating 4.5+ = 5, 4.0 to 4.49 = 3, 3.5 to 3.99 = 1, below 3.5 = 0 | 5 |
| 7.2 | At least 50% of ratings are 5 stars | 5 |
| 7.3 | The developer replies to most recent negative reviews, personally | 5 |

### The grade

```
Grade    = points passed ÷ points that could be checked × 100
Coverage = points that could be checked ÷ 155
```

| Grade | Label |
|---|---|
| 90 to 100 | Excellent |
| 75 to 89 | Good |
| 60 to 74 | Needs work |
| 40 to 59 | Poor |
| below 40 | Critical |

When coverage is below 70%, the grade is called **partial**. In two-platform audits, a gap of more than 15 points between iOS and Android is flagged, with the pillars that cause it.

**Why not just use the ASO Meter score?** They measure different things. ASO Meter's score is a weighted check of 9 areas, including release notes, trust signals and competitors. This grade is the 155-point rubric. When both are available, the report shows them side by side and never averages them. Findings ASO Meter has that the rubric doesn't cover are added to the action plan.

## Policy check

Current metadata and every suggestion are checked. Each problem gets a severity:

| Severity | Meaning | Priority |
|---|---|---|
| Violation | Likely rejection or removal | Always P0 |
| Risk | May trigger review or a ranking penalty | P0 or P1 |
| Advisory | Best practice, not strictly enforced | P2 |

**Both stores**
- no competitor names, trademarks or app names you don't own, anywhere ("alternative to X" and "unofficial" included)
- no claims about features the app doesn't have; screenshots and videos show the real app
- no fake, incentivised or gated reviews (no "Do you like the app?" before the review prompt)
- in-app purchases and subscriptions disclosed when the app is called free and core features need payment
- health, medical and financial claims need evidence; no measurements claimed from phone sensors alone
- AI features: disclose third-party AI data sharing; on Google Play, users can report offensive AI output

**Apple** (App Store Review Guidelines 2.3, 4.1, 5.1.2)
- name, subtitle and keywords:
  - no prices or "free"
  - no other platform names
  - no irrelevant popular terms
  - no Apple product names unless it's real compatibility
  - no stuffing
- no "also on Android" in the description
- screenshots show the app in use, suitable for a 4+ rating

**Google Play** (Metadata, Spam, IP, Health, Financial and Reviews policies)
- **title:** none of these:
  - `#1`, `best`, `top`, `free`, `no ads`, `ad free`, `new`, `hot`, `sale`, `discount` or `limited time`
  - `download now`, `install now`, `play now`, `try now`, `update now` or `get it now`
  - ranking or award claims
  - emoji
  - ALL CAPS (unless it's the brand)
  - repeated symbols
- **short description:** the same, plus no star ratings, testimonials or performance claims
- **full description:** no testimonials, ratings or download claims, prices or promotions, "download now" calls, or keyword repetition
- **screenshots:** no "#1", "Best", "Top", "Sale", "Free", "Download now", ranking or download-count text
- **finance apps:** the financial features declaration is required

## Quality gates

Flagged whatever the score:

| Level | Gate |
|---|---|
| Critical | Any field over its character limit |
| Critical | Main keyword missing from the title |
| Critical | Rating below 3.5 |
| Critical | iOS keyword field with spaces after commas, or words repeated from the title or subtitle |
| Critical | Any policy violation |
| High | Rating between 3.5 and 4.0 |
| High | Fewer than 5 screenshots |
| High | No preview video |
| High | No update in more than 90 days |
| High | Fewer than 100 ratings |
| High | Less than 80% of the title or second line used |
| High | Android: main keyword missing from the first sentence, or density under 1% |
| Medium | Fewer than 3 languages |
| Medium | No promotional text (iOS) |
| Medium | No feature graphic (Android) |
| Medium | App size above 100 MB (when known) |

## Deeper checks

A full audit also runs these. Each feeds the action plan.

| Check | What it covers |
|---|---|
| **Keyword plan** | Keywords the listing targets now, with real ranks if ASO Meter is connected; new candidates split into primary, secondary and long-tail, each with relevance, likely difficulty (marked as an estimate) and intent; a gap map against competitors (opportunities, differentiators, crowded terms); a placement map per platform; the proposed iOS keyword field as one exact 100-character string |
| **Reviews** | Sentiment split; themes (performance, bugs, design, features asked for, pricing, support) with counts and quotes; trend over time and versions that caused complaints; words users use, as keyword and caption ideas; reply templates (acknowledge, understand, act, next step); how to ask for ratings with the official in-app prompts |
| **First impression** | What people see before tapping "more" on each store, and which persuasion signals the listing uses or could add within policy: social proof, authority, specific numbers, benefits over features |
| **Freshness and stability** | Days since the last update and update rhythm, app size, Android vitals if you share them, category fit and secondary category. Labelled as signals, not proven ranking weights |
| **Localisation** | Languages covered, the next 3 to 5 to add, per-language keyword research (not translation), extra iOS keyword space from locales, notes for Chinese, Japanese and Korean |
| **Category playbook** | Keyword themes and screenshot styles that suit the app's category (games, productivity, health, finance, shopping, social, education) |
| **Seasonal moments** | The next 2 or 3 moments for the category and when to update (2 to 4 weeks ahead), using iOS promotional text, which changes without review |
| **Pre-launch checklist** | For apps not live yet: metadata, assets, category, content rating, privacy policy, localisation, stability, and a plan for the first reviews |
| **Competitors** | A side-by-side table (text, keyword themes, screenshot style, video, icon, rating), pillar scores and gaps, and differentiation ideas |

## Fixes and tests

**Each failed criterion gets**
- **what we saw**, with its source
- **why it matters**, with no made-up numbers
- up to three fixes:
  - **A. Copy only** (under 2 hours)
  - **B. Design and copy** (1 to 2 days)
  - **C. Bigger change**: a video, an in-app change, a language, a test or a team process

The skill knows 16 common patterns and how to fix each at all three levels. Examples: an empty promotional text, the brand leading the Android short description, a logo-only feature graphic, unreadable captions, too much keyword density, words repeated across iOS fields, and release notes that only say "Bug fixes".

**Copy lab:** 2 or 3 ready-to-paste versions of each weak text field, with length and a policy check.

**Screenshot plan:** each slot's screen and caption, in the order hook, core, supporting, proof.

**Test plan:** up to 3 native A/B tests with a hypothesis, the store tool, one element per test, at least 7 days (14 preferred on Google Play), and conversion as the main metric. It's honest about what each store can test:

| Element | iOS Product Page Optimization | Google Play store listing experiments |
|---|---|---|
| Icon, screenshots, video | Yes | Yes |
| Feature graphic | — | Yes |
| Short and full description | No | Yes |
| Title, subtitle, keywords | No: ship one change per release and compare before and after | Title: no |

## The report

`report.html` contains:

1. **Header:** icon, name, platforms, category, store link, date, data sources and the ASO Meter report link.
2. **Score cards:**
   - an audit grade per platform, fixed at audit time
   - the ASO Meter score
   - a live score card with an iOS / Android switch inside it
   
   Single-platform reports show the missing platform as N/A and an "iOS only" or "Android only" badge.
3. **Pillar checklist:** every criterion with pass, fail or unverified, its evidence and fixes A, B and C. Tick a fix to see its effect on the live score.
4. **Analysis:** policy check, quality gates, review themes, first impression, keyword plan.
5. **Plans:** action plan, copy lab, screenshot plan, test plan, competitor table.
6. **What I couldn't check**, with how to check it.

All scores come from one data array with one scoring function, and the live score is checked to equal the audit grade on first load. Typed totals and "getter" bugs can't make the cards disagree.

`action-plan.md` sorts every item into:

| Priority | What | When |
|---|---|---|
| P0 | Policy violations, critical gates, and failures worth 5+ points in title or keywords | Within 2 weeks |
| P1 | What users see before tapping "more": icon, first 3 screenshots, video, short description, rating | Within 4 weeks |
| P2 | Polish | Within 8 weeks |

…and ends with a roadmap:

| Phase | When | What |
|---|---|---|
| Foundation | Weeks 1 to 2 | Policy fixes, critical gates, title, second line, keyword field |
| Expansion | Weeks 3 to 6 | Screenshots, video, feature graphic, review replies, top languages |
| Optimisation | Weeks 7 to 12 | A/B tests, more languages, keyword rotation; re-audit at week 8 |
| Scale | Months 4 to 6 | Seasonal calendar, custom product pages or store listings, ads keywords aligned with ASO |

**After the audit** the agent offers to:
- run a competitor comparison
- copy the new text into your Fastlane files, after you approve each field
- update your ASO Meter website text
- re-audit once the changes are live
- save the audit to your ASO Meter account, where you can open and share it (with the ASO Meter MCP connected; 1 MCP call, no credits)

## What it can't check

It's stated in every report, never guessed:

| Item | Why | How to fill the gap |
|---|---|---|
| iOS keyword field | It's private | Paste it, or keep it in `fastlane/metadata/<locale>/keywords.txt` |
| iOS preview video | The App Store loads it in the browser, so a fetch can miss it | The agent asks you |
| Icon and screenshot quality | Needs the images | Use an agent that can open images, or attach or describe them |
| Developer replies to reviews | Not in public data | Tell the agent how often you reply |
| Downloads, conversion rate, search volume | Not public | Paste App Store Connect or Play Console exports |
| App size, Android vitals | Not always public | Paste them from App Store Connect or Play Console |

## Platform reference

| | iOS App Store | Google Play |
|---|---|---|
| Title | 30, indexed (highest weight) | 30, indexed (highest weight). The old 50 limit is gone |
| Second line | Subtitle 30, indexed | Short description 80, indexed |
| Keyword field | 100, private, indexed | None |
| Description | 4,000, **not indexed** | 4,000, indexed |
| Promotional text | 170, not indexed, changes without review | None |
| Release notes | 4,000, not indexed | 500, not indexed |
| Screenshots | Up to 10 per device size; first 3 show in search | 2 to 8 per device type |
| Video | Up to 3, 15 to 30 s, real app footage, muted autoplay | 1 YouTube link, promotional footage allowed |
| Icon | 1024×1024, no transparency | 512×512 PNG |
| Feature graphic | None | 1024×500 |
| Text changes go live | After app review | Usually within hours |

## Privacy and safety

- The skill is a Markdown file. It has no scripts, runs no commands of its own, and asks for no pre-approved tools.
- The installer only copies that file. It makes no network calls and changes no settings.
- Your source code is not sent anywhere. Without the MCP, the agent only reads public store pages. With it, only the store link goes to ASO Meter.
- The agent writes report files freely, but changes your metadata files, `asometer-docs/` or website text only after you approve each change.
- A live ASO Meter audit needs your yes before it spends a credit.

As with any third-party skill, read `SKILL.md` before installing it, and don't run new skills in a session that holds a write-enabled App Store Connect or Play Console key.

## FAQ

**Do I need an ASO Meter account?**
No. The skill works on its own from public store pages. An account adds real ranks, reviews and ratings data.

**Which agents does it work with?**
Claude Code (skill or plugin), claude.ai (upload), and any agent that reads `SKILL.md` folders or can be pointed at one. The ASO Meter MCP works with Claude Code, Cursor, VS Code, Codex and Gemini CLI.

**Does it support other countries and languages?**
It audits the store country in your link (`/us/`, `/gb/`…). In project mode it uses `en-US` or your first locale and lists the others. The localisation check suggests which languages to add.

**Why is part of my score "unverified"?**
Something needed for that criterion wasn't available, such as the iOS keyword field or the screenshots. It's left out of the grade rather than failed, and the report says how to provide it.

**Why doesn't it give conversion benchmarks or search volumes?**
Public benchmarks are rarely sourced, and search volumes aren't published by Apple or Google. The skill uses your own exports or a tool's numbers when you give them, and labels them.

**Will it change my App Store listing?**
No. It writes files in your project. You paste the changes into App Store Connect or Play Console, or let the agent update your Fastlane files after you approve them.

**How do I update?**
Run `npx aso-meter-audit` again.

## Development

```
aso-meter-audit/
├── skills/aso-audit/SKILL.md   # the skill (built, don't edit by hand)
├── scripts/build-skill.mjs     # builds SKILL.md from the ASO Meter MCP instructions
├── bin/aso-meter-audit.mjs     # the installer (npx aso-meter-audit)
├── .claude-plugin/plugin.json  # Claude Code plugin manifest
├── test/                       # installer and build tests
├── package.json
├── README.md
└── LICENSE
```

`SKILL.md` is built from the ASO Meter MCP's audit instructions (`aso-meter-backend/resources/mcp/audit.md`), so the skill and the MCP never drift. The build adds the frontmatter and rewrites the few lines that treat the MCP as optional. It fails if one of those lines changed in the source.

```sh
npm run build:skill    # rebuild SKILL.md (expects ../aso-meter-backend, or pass a path)
npm test               # installer tests, and a check that SKILL.md is up to date
npm pack --dry-run     # see what gets published
node bin/aso-meter-audit.mjs --dir ./tmp   # try the installer
```

**Release**

1. Edit `audit.md` in the backend, then `npm run build:skill`.
2. Bump `version` in `package.json` and `.claude-plugin/plugin.json`.
3. `npm test`
4. `npm publish`

Found a scoring edge case or a policy rule that's out of date? Open an issue with the store link, the criterion, and what the right result should be.

## Credits and license

MIT © ASO Meter. See [LICENSE](LICENSE).

The rubric and checks are adapted from two MIT-licensed projects:

- [aso-auditor](https://github.com/vagabond911/aso-auditor) by Vageesh Kollupuram Velusamy
- [claude-aso-audit-skill](https://github.com/FelixGraeber/claude-aso-audit-skill) by Felix Graeber

Sourcing rules are informed by OpenASO's write-up [Claude skills for ASO](https://openaso.thirdtechapps.com/blog/claude-skills-for-aso/).
