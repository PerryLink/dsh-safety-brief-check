# dsh-safety-brief-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` default PTC mode) · Node `^24.22.3 || >=26.13.1` · Offline read-only local plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,262** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-safety-brief-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-safety-brief-check` is a DeepSeek Harness plugin for construction safety officers, document controllers, and supervisors to audit safety technical briefing records. It reads a flat JSON or YAML briefing record, evaluates 7 versioned rules (`SB-001` through `SB-007`), and flags missing recipient signatures, chronological inversions between briefing and work dates, uncovered trades, missing site/briefer metadata, missing tripartite signature slots, and missing safety topic terms.

![dsh-safety-brief-check tool result card](docs/assets/dsh-safety-brief-check-tool-card-2026-12-13.png)

> **Regulatory Hierarchy & Boundary Notice**: Only `SB-002` (every briefed worker appears in the signature list without duplicate signatures) carries `error` severity, directly grounded in Article 27 of the Regulations on Construction Safety Management (State Council Decree No. 393). All other rules cap at `warn` or `info`. JGJ 59-2011 Clause 3.1.3 is a recommended inspection clause (former mandatory clauses 4.0.1 and 5.0.3 were repealed by MOHURD Announcement No. 164 of 2022), and GB 50656-2011 is intentionally not cited because Clause 10.0.6 lost mandatory force under the same announcement and pre-shift wording appeared only in explanatory notes. The Work Safety Law (119 articles) contains no pre-shift briefing mandate, and provincial pre-shift rules are not hardcoded. Signature checks match names only and cannot detect proxy signing; content checks match literal terms only and do not evaluate technical adequacy.

## Quick Start

1. Install the plugin:

   ```sh
   dsh plugin --profile <name> add dsh-safety-brief-check
   ```

2. Enable it in your profile (defaults to the bundled ruleset):

   ```yaml
   - insert:
       - id: dsh-safety-brief-check
         name: dsh-safety-brief-check
   ```

3. Verify installation and run the bundled sample:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-brief-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-brief-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --json
   ```

   Running the sample (`samples/quickstart/input/SB-001-unsafe.json`) returns `{"tool":"safety_brief_check","issueCount":2,"summary":{"error":0,"warn":2,"info":0},"skippedCount":5}`.

   **First-run chat prompt:** *"Run `safety_brief_check` on `samples/quickstart/input/SB-001-unsafe.json` to audit worker signature coverage and missing safety-briefing items."*

![dsh-safety-brief-check quickstart output](docs/assets/quickstart.png)

To uninstall: `dsh plugin --profile <name> remove dsh-safety-brief-check`.

## Core Capabilities

- **Statutory signature coverage (`error`)**: Verifies under State Council Decree No. 393 Article 27 that every briefed worker appears in the signature list with no duplicate signatures (`SB-002`).
- **Chronology & trade coverage**: Checks that the briefing date is not later than the construction date (`SB-003`; mid-project supplementary briefings are normal and should be noted) and that briefed trades cover active site trades (`SB-004`, skipped when actual trades are omitted).
- **Header & literal content checks**: Verifies work location and briefer (`SB-005`), tripartite signature slots for briefer, recipient, and dedicated safety officer (`SB-006`), literal presence of hazard, procedure, and emergency terms (`SB-007`), plus optional institutional required fields (`SB-001`, empty and skipped by default).
- **Strict ruleset path resolution**: Throws an error if a configured `rulesFile` cannot be found instead of silently falling back to the bundled ruleset.
- **Explicit skip reporting**: Missing columns, unconfigured institutional fields, or disabled rules are listed in `skipped` with explicit reasons.

## How It Works

![dsh-safety-brief-check flow diagram](docs/assets/dsh-safety-brief-check-flow-v5-light.svg)

`safety_brief_check` parses a flat JSON or YAML briefing record in memory, strictly loads `rules/safety-brief-check.yaml`, evaluates all 7 rules, and returns a Markdown report plus structured `reportJson` without modifying the input file.

## Commands, Tools & UI

This plugin registers 1 read-only tool and adds no slash commands, CLI subcommands, or web routes:

| Tool | Parameters | Description |
|---|---|---|
| `safety_brief_check` | `file` / `material` (one required), `rulesFile` (optional), `only` (optional) | Audits a safety technical briefing record and returns findings, skipped rules, and structured JSON |

## Configuration

Works out of the box with 5 optional keys in `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-safety-brief-check
      name: dsh-safety-brief-check
      config:
        disabledRules: [SB-007]
        skipNotes: Following project safety briefing guidelines
```

See [docs/configuration.md](docs/configuration.md) for full configuration keys, input fields, and all 7 rules.

## Security Boundaries, Permissions & Known Limitations

- **Offline & read-only**: Declares `network: false`, `writes: []`, `external: []`; never makes network requests, invokes external models, or modifies source files.
- **Name matching only**: `SB-002` checks name lists and cannot detect forged or proxy signatures.
- **Literal keyword check only**: `SB-007` checks only for literal hazard/procedure/emergency terms and does not judge whether measures address actual site hazards.
- **No provincial pre-shift presets**: Add local or corporate required fields via a custom `rulesFile`.

## Compatibility

| Item | Requirement |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` default PTC mode) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Package manager | `pnpm@11.28.5` |
| Runtime | Cross-platform pure ESM, zero native bindings |

## Extensions & Advanced Usage

- **Enable institutional required fields**: Copy `rules/safety-brief-check.yaml`, populate `SB-001` `requiredFields`, and point `rulesFile` to your custom file.
- **Targeted signature & date check**: Pass `only: ["SB-002", "SB-003", "SB-006"]` to focus on signatures and briefing chronology.

## FAQ

**Why is `SB-002` the only `error`-level rule?**
Only `SB-002` maps directly to a binding administrative regulation (State Council Decree No. 393 Article 27). All other rules derive from recommended standards or general principles and cap at `warn` or `info`.

**Is a briefing date later than the construction start date always a violation?**
No. Mid-project supplementary briefings for process changes or new tasks are normal; `SB-003` raises a `warn` so reviewers can verify that the record notes the supplementary context.

**Why does an invalid `rulesFile` path throw an error instead of using defaults?**
Strict resolution prevents reviewers from assuming a custom ruleset ran when the path was actually misconfigured.

## Ecosystem & Interoperability

`dsh-safety-brief-check` injects only `tools`, registers a single tool (`safety_brief_check`), and adds no service keys, UI slots, or event listeners. See [docs/family.md](docs/family.md) for the full PerryLink plugin family catalog.

## Development & License

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/SB-001-unsafe.json`)*

Licensed under [Apache License 2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
