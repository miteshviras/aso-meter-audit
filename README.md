# ASO Meter audit skill

An App Store Optimization audit for AI agents. Give your agent an App Store or Google Play link, or open an app project, and it:

- scores the listing on a 7-pillar, 155-point rubric (title, icon, keywords, description, screenshots, video, ratings)
- checks Apple and Google metadata policy
- tags every number with where it came from, and keeps what it couldn't check out of the score
- writes `report.html` (interactive, works offline), `action-plan.md` (a P0/P1/P2 checklist) and ready-to-paste metadata files

Works on its own. Connect the [ASO Meter](https://asometer.com) MCP server and it also uses real scraped data: live search ranks for the app's keywords, up to 100 reviews, the ratings breakdown and ASO Meter's own score.

## Install

Claude Code, for all projects:

```sh
npx aso-meter-audit
```

| Option | Installs to |
|---|---|
| *(none)* | `~/.claude/skills/aso-audit` |
| `--project` | `./.claude/skills/aso-audit` (commit it to share with your team) |
| `--agents` | `~/.agents/skills/aso-audit` (Codex and other agents that read it) |
| `--dir <path>` | `<path>/aso-audit` |
| `--uninstall` | removes it from the chosen place |

Run the same command again to update.

**Claude Code plugin:** this repo is also a plugin (`.claude-plugin/plugin.json`, skill in `skills/aso-audit/`).

**claude.ai:** zip the `skills/aso-audit` folder and upload it under Settings → Capabilities → Skills.

## Use

```
Audit this listing: https://apps.apple.com/us/app/your-app/id123456789
```

```
Audit both: https://apps.apple.com/... and https://play.google.com/store/apps/details?id=com.your.app
Competitors: https://apps.apple.com/..., https://apps.apple.com/...
```

Inside an app project with Fastlane metadata, just ask "Audit my store listing". It reads `fastlane/metadata/` and can compare it with the live listing.

## Connect ASO Meter (optional)

1. Create a token at https://builder.asometer.com/connect
2. Add the server (Claude Code):

```sh
claude mcp add --scope user --transport http asometer https://builder.asometer.com/mcp --header "Authorization: Bearer <token>"
```

A live ASO Meter audit uses 1 audit credit. The agent asks before spending one and reuses recent audits for free.

## Scoring

| Pillar | Points |
|---|---|
| 1. Title + subtitle / short description | 25 |
| 2. Icon | 20 |
| 3. Keywords | 25 |
| 4. Description | 25 |
| 5. Screenshots | 25 |
| 6. Preview video | 20 |
| 7. Ratings and reviews | 15 |
| **Total** | **155** |

Grade = passed points ÷ points that could be checked × 100. The report also shows coverage (how much of the 155 could be checked).

## License

MIT. Adapted from [aso-auditor](https://github.com/vagabond911/aso-auditor) and [claude-aso-audit-skill](https://github.com/FelixGraeber/claude-aso-audit-skill), both MIT.
