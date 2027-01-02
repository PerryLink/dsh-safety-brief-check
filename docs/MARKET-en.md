# Safety Brief Record Check (dsh-safety-brief-check)

An offline, read-only DeepSeek Harness plugin for construction safety officers, document controllers, and supervisors. It reads a flat JSON or YAML safety technical briefing record and evaluates 7 versioned rules (`SB-001`–`SB-007`) for statutory signature coverage, briefing-before-work chronology, trade coverage, site/briefer metadata, tripartite signature slots, and safety content keywords.

> **Regulatory Hierarchy & Boundary Notice**: Only `SB-002` (every briefed worker appears in the signature list without duplicates) carries `error` severity under State Council Decree No. 393 Article 27; all other rules cap at `warn` or `info`. JGJ 59-2011 Clause 3.1.3 is recommended (former mandatory clauses 4.0.1 and 5.0.3 repealed by MOHURD Announcement No. 164 of 2022), GB 50656-2011 is intentionally not cited, and provincial pre-shift rules are not hardcoded.

## 30-Second Quick Start

```sh
dsh plugin --profile <name> add dsh-safety-brief-check
```

Send this prompt right after install:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

Bundled sample: `samples/quickstart/input/SB-001-unsafe.json`. Expected output: `issueCount: 2` (`error: 0, warn: 2, info: 0`), `skippedCount: 5`.

## Core Capabilities

- **Statutory signature coverage (`SB-002`, `error`)**: Verifies every briefed worker is in the signature list with no duplicate signatures.
- **Chronology & trade coverage (`SB-003`, `SB-004`)**: Checks briefing date vs. work date and active trade coverage.
- **Header, tripartite slots & literal content (`SB-005`, `SB-006`, `SB-007`, `SB-001`)**: Checks work location, briefer, tripartite signature slots, hazard/procedure/emergency terms, and optional institutional required fields.
- **Offline read-only & strict path resolution**: `network: false`, `writes: []`; invalid `rulesFile` paths throw explicitly instead of silently falling back.

## Configuration & Boundary

Supports 5 optional keys (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`), documented in [docs/configuration.md](configuration.md). Matches names only (cannot detect proxy signing) and literal keywords only (does not evaluate technical adequacy).
