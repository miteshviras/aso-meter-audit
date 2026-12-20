---
name: aso-audit
description: >
  App Store Optimization (ASO) audit for iOS App Store and Google Play listings. Use when the
  user pastes an apps.apple.com or play.google.com link, asks to audit, score or review an app
  listing, its title, subtitle, keywords, description, screenshots, icon, preview video or
  ratings, asks why an app doesn't rank or convert, or wants better store copy. Also use inside
  an app project to check Fastlane store metadata before submitting. Scores a 7-pillar,
  155-point rubric, checks Apple and Google policy, and writes an HTML report, an action plan
  and ready-to-paste metadata.
license: MIT
---

# ASO audit (by ASO Meter)

Score an App Store or Google Play listing on the 7-pillar, 155-point rubric below, check it against store policy, and write a report the user can act on: a scored HTML report, an action plan, and ready-to-paste copy. Use today's date for the report.

## 0. Rules that apply to every step

1. **Every number has a source.** Tag each fact in the report with where it came from: `[store]` (the live listing), `[ASO Meter]` (from `get_audit`), `[project]` (a file in this repo), `[user]` (the user told you), `[estimate]` (your judgement, with the reason). Never invent search volume, download counts, conversion rates or "X% of users" claims. If you can't get a number, say it is unknown.
2. **Verified and unverified stay apart.** A criterion you could not check is marked `unverified`, left out of the score, and listed under "What I couldn't check". It is never auto-failed and never auto-passed.
3. **Quote the listing.** Every finding and every fix quotes the real text, count or screenshot it is about. "Add a CTA" is not a finding. "Your description ends with 'Thanks for using Acme!' and has no call to action" is.
4. **Binary scoring.** Each criterion scores its full points or 0. The one exception is 7.1 (rating), which has fixed tiers.
5. **Policy beats score.** A fix that breaks Apple or Google policy (section 5) is never recommended, however many points it would add. A current policy violation is always P0.
6. **Ask before spending.** If the ASO Meter tools are connected, `start_audit` spends one of the user's audit credits. Ask first. Reading an existing audit with `list_audits` or `get_audit` is free.
7. **Change nothing without a yes.** Write report files freely. Edit the user's store metadata files, `asometer-docs/` or the website only after they approve the exact change.

## 1. Pick the mode

| The user gives you | Mode | Data source |
|---|---|---|
| An App Store or Google Play link, app id or package name | **Live** | ASO Meter audit (section 2), else the store page |
| Nothing, inside an app project | **Project** | Store metadata files in the repo (section 3) |
| A link and they're in the app's project | **Compare** | Both: score the live listing, then show what the project's pending metadata would change |

Two links (iOS and Android) means two platform audits in one report. One link means a single-platform report. Say which platform is missing and that adding it unlocks the platform comparison.

Competitor links (up to 3) turn on the competitor comparison (section 8).

## 2. Get live data

### 2.1 With ASO Meter (preferred)

Use this when the ASO Meter MCP server is connected: its tools are `list_audits`, `start_audit` and `get_audit` (in Claude Code they appear as `mcp__asometer__list_audits` and so on). It gives real scraped data and real search ranks instead of guesses. If it isn't connected, go to 2.2, and at the end mention once that connecting it adds live ranks, reviews and ratings data: create a token at https://builder.asometer.com/connect.

1. Call `list_audits` with the app id (the number after `id` in an App Store link, or the `id=` package name in a Play link). If a **completed** audit of the same app and platform is less than 7 days old, offer to use it. It costs nothing.
2. Otherwise ask: "Running an ASO Meter audit uses 1 credit (you have N). It gets the live listing, reviews, ratings breakdown and real search ranks for its keywords. Go ahead?" On yes, call `start_audit` with the store link.
3. Call `get_audit` every 5 to 10 seconds until `status` is `completed` or `failed`. It usually takes under 2 minutes. On `failed`, show `error_message` (the credit is returned automatically) and fall back to 2.2.

What `get_audit` returns, and what it covers:

| Field | Use it for |
|---|---|
| `listing.title`, `subtitle` (iOS), `shortDescription`, `description` | Pillars 1, 3, 4. On iOS, `shortDescription` is the first lines of the description, not a store field |
| `listing.icon`, `screenshots`, `featureGraphic`, `video`, `videoImage` | Pillars 2, 5, 6. These are image and video URLs |
| `listing.score`, `ratingsCount`, `histogram`, `reviews` (up to 100, text and stars) | Pillar 7 |
| `listing.updated`, `version`, `releaseNotes`, `languages`, `offersIAP`, `similar` | Freshness, localisation, competitors |
| `keywords[]`: `term`, `rank` (position in that store's search, null if not in the results checked), `in_title`, `in_short_description`, `in_description` | Pillar 3.3 to 3.5, with real ranks |
| `aso_meter.score`, `categories`, `top_issues` | ASO Meter's own 0 to 100 score. Show it next to yours (section 6.3) |
| `screenshot_review` | ASO Meter's AI review of the screenshots, if it has finished. Use it as evidence for Pillar 5, tagged `[ASO Meter]` |
| `report_url` | Link to the full report in the ASO Meter web app |

The audit does not contain: the iOS keyword field (it's private), developer replies to reviews, conversion or download numbers, and Apple Ads popularity. Get those from the user or mark them unverified.

### 2.2 Without ASO Meter

If the user says no, has no credits, or the audit fails: fetch the store page yourself.

- Google Play: add `&hl=en&gl=us` to the link.
- App Store: add `?l=en` to the link. The iTunes lookup API (`https://itunes.apple.com/lookup?id=<id>&country=us`) returns title, description, rating, rating count, screenshot URLs and release notes as JSON.

If a fetch fails twice, or returns fewer than 3 usable fields, ask for the missing fields **one at a time**, in this order. Don't ask for all of them at once:

- iOS: title, subtitle, promotional text, keyword field (App Store Connect → App Information), description, number of screenshots and device sizes, preview video yes/no, rating and rating count.
- Android: title, short description (Play often hides it from fetches, so never assume it's empty), full description, number of screenshots, preview video (YouTube link), feature graphic (lifestyle, product or logo-only), rating and rating count.

Tag every answer `[user]`.

### 2.3 Things you must always ask about

- **iOS keyword field.** Private. Ask the user to paste it, or read it from the project (section 3). Without it, 3.1 and 3.2 are unverified on iOS.
- **iOS preview video.** If `listing.video` is empty, ask before scoring Pillar 6: the App Store loads videos in the browser, so a fetch can miss them. Never fail 6.1 on a fetch alone.
- **Icon and screenshots.** If you can view images, open the URLs from `get_audit` (or the store page) and look at every screenshot. If you can't, ask the user to attach them or describe each one in a sentence: what it shows and its caption. With neither, Pillars 2 and 5 are unverified.
- **Developer replies (7.3).** Ask whether they reply to reviews and roughly how often, or mark unverified.

## 3. Project mode: read the metadata in the repo

Look for store metadata in this order and use the first that has text:

| Source | Files |
|---|---|
| Fastlane iOS | `fastlane/metadata/<locale>/name.txt`, `subtitle.txt`, `keywords.txt`, `promotional_text.txt`, `description.txt`, `release_notes.txt`; screenshots in `fastlane/screenshots/<locale>/` |
| Fastlane Android | `fastlane/metadata/android/<locale>/title.txt`, `short_description.txt`, `full_description.txt`, `changelogs/`, `images/phoneScreenshots/`, `images/featureGraphic.*`, `images/icon.*` |
| ASO Meter website files | `asometer-docs/app.md` (app name, tagline, description, features) |
| Xcode / Gradle | `Info.plist` / `*.xcodeproj` (bundle id, display name), `app/build.gradle*` and `AndroidManifest.xml` (application id, label). Identifiers only: use them to find the live listing and switch to Live or Compare mode |

Use `en-US` (or the first locale) as primary and list the other locales found. Tag everything `[project]`. Project mode has no ratings, ranks or reviews, so Pillar 7 and 3.3 to 3.5 are unverified unless you also fetch the live listing.

## 4. Score: 7 pillars, 155 points

Fill this table per platform before scoring. Count characters exactly (a code snippet is fine).

| Field | Value | Length / limit | Used |
|---|---|---|---|
| Title | | n / 30 | % |
| Subtitle (iOS) / Short description (Android) | | n / 30 or n / 80 | % |
| Keyword field (iOS) | | n / 100 | % |
| Promotional text (iOS) | | n / 170 | % |
| Description | | n / 4000 | |
| Screenshots | | n / 10 (iOS) or n / 8 (Android) | |
| Preview video | | | |
| Feature graphic (Android) | | 1024×500 | |
| Rating / ratings count | | | |
| Last update | | days ago | |

### Pillar 1: Title + subtitle (iOS) / title + short description (Android), 25

| # | Criterion | Pts | Pass |
|---|---|---|---|
| 1.1 | No repeated keywords across title and subtitle / short description | 5 | No root word appears in both (brand name excepted) |
| 1.2 | At least 80% of each limit used | 5 | Title ≥ 24/30; subtitle ≥ 24/30 or short description ≥ 64/80 |
| 1.3 | Main keyword early | 5 | The main search term is in the first 15 characters of the title, or straight after a short brand name |
| 1.4 | Words combine into more search terms | 5 | Title + subtitle words form at least 2 extra realistic search phrases |
| 1.5 | iOS: subtitle adds a benefit, not the brand. Android: short description is a natural sentence | 5 | iOS: new keywords plus a reason to download. Android: a full sentence, main keyword once, doesn't start with the brand name |

### Pillar 2: Icon, 20 (needs the image)

| # | Criterion | Pts | Pass |
|---|---|---|---|
| 2.1 | Readable small | 5 | Still clear at about 40 px; no small text; one focal shape |
| 2.2 | On brand | 5 | Matches the app's colours and logo in the screenshots |
| 2.3 | Stands out from competitors | 5 | Colour and shape differ clearly from the similar apps (`listing.similar` or the competitors given) |
| 2.4 | Eye-catching in a results list | 5 | Strong contrast against white and dark backgrounds; not muted or busy |

### Pillar 3: Keywords, 25

iOS:

| # | Criterion | Pts | Pass |
|---|---|---|---|
| 3.1 | Keyword field is clean | 5 | Single words, commas without spaces, no words already in title or subtitle, no plurals of words already there, no "app", no competitor names |
| 3.2 | Keyword field is full | 5 | 95 to 100 of 100 characters |
| 3.3 | Targets terms people search | 5 | At least 3 checked terms rank in the top 50 `[ASO Meter]`, or the user shows popularity data. Apple Ads popularity is an index from 5 to 100, not a search count: say so |
| 3.4 | Ranks well for its main term | 5 | Main term ranks in the top 10 |
| 3.5 | Beats a competitor somewhere | 5 | Outranks at least one named competitor on a shared term (needs competitor rank data; else unverified) |

Android:

| # | Criterion | Pts | Pass |
|---|---|---|---|
| 3.1 | 5 to 7 keyword themes in the full description | 5 | Each theme appears naturally in a sentence, not in a list |
| 3.2 | Healthy density | 5 | Main term at about 1% to 2% of words; no single term above 3%; no phrase repeated more than 3 times in a row of sentences |
| 3.3 | Targets terms people search | 5 | As iOS 3.3 |
| 3.4 | Ranks well for its main term | 5 | As iOS 3.4 |
| 3.5 | Beats a competitor somewhere | 5 | As iOS 3.5 |

Compute density as mentions ÷ total words × 100 and show the numbers.

### Pillar 4: Description, 25

| # | Criterion | Pts | Pass |
|---|---|---|---|
| 4.1 | Easy to scan | 5 | Short paragraphs, line breaks, bullets or headings; not one block of text |
| 4.2 | Strong opening | 5 | The first 170 characters (what shows before "more") state what the app does and for whom, not "Welcome to…" |
| 4.3 | Adds to title and subtitle | 5 | The opening says something the title and subtitle don't. Android: main keyword in the first sentence. iOS: the description is not indexed, so it is judged on persuasion only, never keyword use |
| 4.4 | Has a call to action | 5 | At least one clear prompt to download or start |
| 4.5 | One voice, fresh release notes | 5 | Same tone across description and release notes; latest release notes say what changed (not only "Bug fixes") |

### Pillar 5: Screenshots, 25 (needs the images)

| # | Criterion | Pts | Pass |
|---|---|---|---|
| 5.1 | Enough of them | 5 | iOS 7 to 10, Android 6 to 8 |
| 5.2 | Clear contrast and hierarchy | 5 | Caption text clearly stands out from the background; one main element per frame |
| 5.3 | Captioned | 5 | At least 80% have a caption you can read on a phone without zooming |
| 5.4 | First three sell the app | 5 | Shot 1: the main benefit. Shots 2 and 3: what makes it different or a key use. Not a splash, login or empty screen |
| 5.5 | Ends with a reason to act | 5 | The last shot closes with a benefit, proof (rating, awards) or a call to action |

Note the iOS 6.9" (1320×2868) and 13" iPad (2064×2752) sizes as required when the app supports those devices.

### Pillar 6: Preview video, 20

| # | Criterion | Pts | Pass |
|---|---|---|---|
| 6.1 | Has a video | 5 | At least one preview video (iOS) or YouTube video (Android) |
| 6.2 | Value in the first 5 seconds, without sound | 5 | Autoplay is muted on both stores; the first 5 seconds show the app working, not a logo intro |
| 6.3 | On-screen text repeats key terms | 5 | Overlays use at least 2 keywords from title, subtitle or keyword field |
| 6.4 | Clear ending | 5 | Ends on a benefit or call to action, not a black frame |

If there is no video, 6.2 to 6.4 score 0 and the fix is one P1 item, not four.

### Pillar 7: Ratings and reviews, 15

| # | Criterion | Pts | Pass |
|---|---|---|---|
| 7.1 | Rating | 5 | 4.5+ = 5, 4.0 to 4.49 = 3, 3.5 to 3.99 = 1, below 3.5 = 0 |
| 7.2 | Mostly 5-star | 5 | At least 50% of ratings are 5 stars (`listing.histogram`); else use the share in `listing.reviews` and say it's a sample |
| 7.3 | Replies to reviews | 5 | The developer replies to most recent negative reviews, in a personal way `[user]` |

From `listing.reviews`, also list the top 3 complaint themes and top 3 praise themes, each with a short quote and its count. These feed the action plan and the screenshot and description copy.

## 5. Policy check

Check current metadata and every suggested change. A violation is P0 and is never suggested as a fix.

**Both stores**: no competitor names or trademarks you don't own; nothing misleading about what the app does; no prices or "free" claims that aren't true; no fake reviews or offers for reviews; health, medical and financial claims need evidence; screenshots must show the real app.

**Apple** (App Store Review Guidelines 2.3): no keyword stuffing in title or subtitle; no other platform names ("Android"); no Apple trademarks used wrongly; no prices in the name; keyword field must not hold competitor or celebrity names; preview videos show only real app footage.

**Google Play** (Metadata policy): title has no "free", "best", "#1", "top", "new", "sale", "download now", ranking or award claims, no emoji, no ALL CAPS unless it's the brand, no repeated symbols; no user testimonials in the description; no keyword lists or repeated keywords; short description has no calls to action like "download now" or performance claims.

Output a table: field, rule, store, quote, fix.

## 6. Totals

### 6.1 Grade

- Raw score = sum of passed criteria. Scored max = 155 minus the points of unverified criteria.
- **Grade = raw ÷ scored max × 100**, rounded. Also show **coverage = scored max ÷ 155**. Below 70% coverage, call the grade "partial" in the headline.
- Labels: 90 to 100 Excellent, 75 to 89 Good, 60 to 74 Needs work, 40 to 59 Poor, below 40 Critical.
- Two platforms: score each on its own. If they differ by more than 15 points, say which pillars cause it.

### 6.2 Quality gates (always flagged, whatever the score)

Critical: any field over its limit; main keyword missing from the title; rating below 3.5; iOS keyword field with spaces after commas or words repeated from title or subtitle; a policy violation.
High: rating 3.5 to 4.0; fewer than 5 screenshots; no preview video; no update for more than 90 days; under 100 ratings.

### 6.3 ASO Meter score

If you used an ASO Meter audit, show `aso_meter.score` next to your grade. They measure different things: ASO Meter's score is a weighted check of 9 areas, including release notes, trust signals and competitors; this grade is the 155-point rubric. Don't average them. Where ASO Meter's `top_issues` found something the rubric doesn't cover, add it to the action plan with its `fix`, tagged `[ASO Meter]`.

## 7. Fixes

For every failed criterion write one finding:

- **What we saw**: the quote or count, with its source tag.
- **Why it matters**: one sentence about ranking or conversion, with no made-up numbers.
- **Fix**, in up to three versions:
  - **A. Copy only** (under 2 hours, in App Store Connect or Play Console)
  - **B. Design and copy** (1 to 2 days: new screenshots, icon or feature graphic)
  - **C. Bigger change** (a video, a review prompt in the app, a localisation, an A/B test)

Common patterns to recognise: empty iOS promotional text; brand name leading the Android short description; logo-only feature graphic; captions too small to read; main keywords missing from the Android description; density above 3%; words repeated across iOS title, subtitle and keyword field; title under 20 characters; no review replies; first screenshot is a splash or login screen; no closing screenshot; short description repeats the title; phrases instead of single words in the iOS keyword field; rating below 4.0 with no review plan; release notes that only say "Bug fixes".

### 7.1 Copy lab

Write 2 or 3 ready-to-paste versions for each text field that failed, plus the current one as baseline:

| Field | Version | Text | Length | Passes policy | What it tests |
|---|---|---|---|---|---|

Rules: count characters and stay within limits; title is brand + main keyword (+ qualifier); iOS subtitle adds new keywords and a benefit; Android short description is a full sentence that doesn't start with the brand; new iOS keyword field is a full 100-character string with no repeats; use words from real reviews where they fit. Change one field per test: at least 7 days for App Store Product Page Optimization, 14 days for Play Store listing experiments.

### 7.2 Screenshot plan

If Pillar 5 lost points, give a shot-by-shot plan: for each slot, what screen to show and the caption (under 6 words where possible), built from the top benefits and the review praise themes.

## 8. Competitor comparison

Only with competitor links, or when the user picks some from `listing.similar`. Score each one on the same rubric (from its store page, or an ASO Meter audit if the user agrees to spend the credits). Show one column per app with pillar scores, the gap to the best one, and the 3 pillars where the user's app is furthest behind. Those become P0 items. Also list keywords competitors use in their titles that the user's app doesn't.

## 9. Write the report

Create a folder `aso-audit/<app-slug>-<YYYY-MM-DD>/` in the current project (or the current folder if there's no project) with:

### 9.1 `report.html`

One self-contained file that works when opened offline: inline CSS and plain JavaScript, no external scripts, fonts or images except the listing's own icon and screenshot URLs. It contains:

1. **Header**: icon, app name, platform(s), store link, audit date, data sources used, and the ASO Meter `report_url` if there is one.
2. **Score cards**: audit grade per platform with label and coverage (fixed at audit time), ASO Meter score if used, and a **live score** card. In two-platform reports the live card has an iOS / Android switch.
3. **Pillar checklist**: one collapsible section per pillar with a bar (score / max). Each criterion row shows pass, fail or unverified, its points, the evidence quote and the fix. Failed and passed rows have a checkbox; ticking it recalculates the live score, so the user can see what a fix is worth. Unverified rows have no checkbox and don't count.
4. **Policy check** table, **quality gates**, **review themes**.
5. **Action plan** table (section 9.2), **copy lab**, **screenshot plan**, **competitor table** if any.
6. **What I couldn't check**, each with how to check it.

Keep all scores in one array, for example `const CRITERIA = [{id:"1.1", pillar:1, pts:5, ios:"pass", android:"fail"}, …]`, and compute every total from it with one function. Store the audit-time grade as plain constants computed once from that array, never from the checkboxes, so the two can't drift. Keep it accessible: real buttons and checkboxes with labels, readable contrast, works on a phone.

### 9.2 `action-plan.md`

A checklist that pastes into Notion, Linear or GitHub issues. One item per failed criterion, policy violation or quality gate, sorted:

- **P0**: policy violations, quality-gate criticals, and any failure worth 5+ points in Pillars 1 or 3. Do within 2 weeks.
- **P1**: things users see before tapping "more": icon, first 3 screenshots, video, short description, rating. Within 4 weeks.
- **P2**: polish. Within 8 weeks.

Format: `- [ ] **[P0] 1.2 Title uses 14/30 characters (iOS)**. Effort: low. Design: no. Owner: ___` followed by the exact action on the next line.

End with a short plan: week 1 to 2 copy changes (one submission), weeks 3 to 6 design changes and one A/B test, week 8 re-audit with ASO Meter to measure the change.

### 9.3 `metadata/` (only when there are text fixes)

The recommended version of each changed field as its own `.txt` file, named like Fastlane's (`name.txt`, `subtitle.txt`, `keywords.txt`, `title.txt`, `short_description.txt`…), checked against the limits and policy.

## 10. Finish

Reply in chat in at most 30 lines: the grade(s) with label and coverage, the ASO Meter score if used, the pillar breakdown, exactly three top issues, three to five quick wins, what you couldn't check, and the paths to the report files. Then offer, in one question:

- run a competitor comparison
- copy the recommended text into the project's Fastlane files (Project or Compare mode, after the user approves each field)
- update the app's ASO Meter website text to match (only if the ASO Meter MCP is connected: call `get_instructions` with command `sync`)
- re-audit after the changes go live, to compare scores

---

Rubric and checks adapted from aso-auditor by Vageesh Kollupuram Velusamy (MIT) and claude-aso-audit-skill by Felix Graeber (MIT).
