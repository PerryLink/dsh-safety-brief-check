# dsh-safety-brief-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Nur-Lese-Plugin
<!-- /automd:compat -->

## Überblick

`dsh-safety-brief-check` ist ein DeepSeek-Harness-Plugin für Arbeitssicherheitsbeauftragte, Dokumentationsstellen und Bauüberwacher zur Prüfung sicherheitstechnischer Unterweisungsprotokolle. Es liest ein flaches JSON- oder YAML-Protokoll, wertet 7 versionierte Regeln (`SB-001`–`SB-007`) aus und meldet fehlende oder doppelte Unterschriften, Datumsvertauschungen, nicht abgedeckte Gewerke, fehlende Kopfdaten, fehlende Dreiparteien-Unterschriftsfelder sowie fehlende Sicherheits-Schlüsselbegriffe.

![dsh-safety-brief-check Toolkarte](docs/assets/dsh-safety-brief-check-tool-card-2026-12-13.png)

> **Normenhierarchie & Abgrenzung**: Nur `SB-002` (alle unterwiesenen Personen unterschreiben ohne Duplikate) trägt den Schweregrad `error` gemäß Art. 27 des Staatsratsdekrets Nr. 393; alle übrigen Regeln sind auf `warn` oder `info` begrenzt. JGJ 59-2011 Abschn. 3.1.3 ist eine Empfehlungsklausel (frühere Pflichtklauseln 4.0.1/5.0.3 wurden durch MOHURD-Bekanntmachung Nr. 164/2022 aufgehoben); GB 50656-2011 wird bewusst nicht zitiert und regionale Schichtbeginn-Regeln sind nicht fest einprogrammiert. Unterschriftsprüfungen vergleichen nur Namen; Inhaltsprüfungen suchen nur wörtliche Begriffe.

## Schnellstart

1. Plugin installieren:

   ```sh
   dsh plugin --profile <name> add dsh-safety-brief-check
   ```

2. Im Profile aktivieren:

   ```yaml
   - insert:
       - id: dsh-safety-brief-check
         name: dsh-safety-brief-check
   ```

3. Installation prüfen und Beispiel ausführen:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-brief-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-brief-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --json
   ```

   Das Beispiel (`samples/quickstart/input/SB-001-unsafe.json`) liefert `{"tool":"safety_brief_check","issueCount":2,"summary":{"error":0,"warn":2,"info":0},"skippedCount":5}`.

![dsh-safety-brief-check Quickstart-Ausgabe](docs/assets/quickstart.png)

Deinstallation: `dsh plugin --profile <name> remove dsh-safety-brief-check`.

## Kernfunktionen

- **Gesetzliche Unterschriftsabdeckung (`error`)**: `SB-002` prüft gemäß Staatsratsdekret Nr. 393 Art. 27 die vollständige, duplikatfreie Unterzeichnung.
- **Chronologie & Gewerkeabdeckung**: Prüft Unterweisungs- vs. Baubeginndatum (`SB-003`) und aktive Gewerke (`SB-004`).
- **Kopfdaten, Dreiparteien-Unterschriften & Stichworte**: Prüft Einsatzort/Unterweiser (`SB-005`), drei Unterschriftsfelder (`SB-006`), Gefahr/Verfahren/Notfall-Begriffe (`SB-007`) und optionale Pflichtfelder (`SB-001`).
- **Strikte Regelpfad-Auflösung**: Ein ungültiges `rulesFile` löst sofort einen Fehler aus statt stillschweigend zurückzufallen.
- **Explizite Skips**: Fehlende Spalten oder deaktivierte Regeln erscheinen in `skipped`.

## Funktionsweise

![dsh-safety-brief-check Ablaufdiagramm](docs/assets/dsh-safety-brief-check-flow-v5-light.svg)

`safety_brief_check` liest das JSON/YAML-Protokoll im Speicher, lädt strikt `rules/safety-brief-check.yaml`, prüft 7 Regeln und liefert Markdown plus `reportJson` schreibgeschützt zurück.

## Befehle, Tools & UI

Registriert 1 Nur-Lese-Tool ohne Slash-Befehle oder Web-Routen:

| Tool | Parameter | Beschreibung |
|---|---|---|
| `safety_brief_check` | `file` / `material` (eines erforderlich), `rulesFile` (optional), `only` (optional) | Prüft ein Sicherheitsunterweisungsprotokoll und gibt Befunde, Skips und JSON zurück |

## Konfiguration

Sofort einsatzbereit; 5 optionale Schlüssel in `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-safety-brief-check
      name: dsh-safety-brief-check
      config:
        disabledRules: [SB-007]
        skipNotes: Gemäß Projekt-Sicherheitsunterweisungsrichtlinie
```

Alle Details stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & schreibgeschützt**: `network: false`, `writes: []`, `external: []`.
- **Nur Namensabgleich**: `SB-002` erkennt keine Vertretungs- oder gefälschten Unterschriften.
- **Nur wörtliche Begriffe**: `SB-007` bewertet nicht die technische Wirksamkeit von Schutzmaßnahmen.
- **Keine regionalen Presets**: Eigene Felder über `rulesFile` ergänzen.

## Kompatibilität

| Punkt | Anforderung |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Paketmanager | `pnpm@11.28.5` |
| Laufzeit | Plattformübergreifendes reines ESM |

## Erweiterungen & fortgeschrittene Nutzung

- **Eigene Pflichtfelder**: `rules/safety-brief-check.yaml` kopieren, `requiredFields` in `SB-001` eintragen und per `rulesFile` einbinden.
- **Gezielte Prüfung**: `only: ["SB-002", "SB-003", "SB-006"]` übergeben.

## FAQ

**Warum ist nur `SB-002` auf Stufe `error`?**
Nur `SB-002` leitet sich unmittelbar aus einer verbindlichen Verwaltungsverordnung (Staatsratsdekret Nr. 393 Art. 27) ab.

**Ist ein Unterweisungsdatum nach Baubeginn immer ein Verstoß?**
Nein. Nachtragsunterweisungen bei Verfahrensänderungen sind normal; `SB-003` gibt nur eine `warn`-Meldung aus.

**Warum bricht ein ungültiges `rulesFile` mit Fehler ab statt den Standard zu nutzen?**
Damit Prüfer nicht irrtümlich annehmen, ihre eigene Regeldatei sei angewendet worden.

## Ökosystem & Interoperabilität

Registriert ausschließlich `safety_brief_check` unter `tools` und ergänzt `dsh-safety-ledger-check`. Gesamtübersicht in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Lizenziert unter [Apache License 2.0](LICENSE).
