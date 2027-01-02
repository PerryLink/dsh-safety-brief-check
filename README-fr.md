# dsh-safety-brief-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-safety-brief-check` est un plugin DeepSeek Harness destiné aux responsables sécurité chantier, documentalistes et superviseurs pour auditer les comptes rendus de consignes techniques de sécurité. Il lit un fichier JSON ou YAML plat, applique 7 règles versionnées (`SB-001`–`SB-007`) et signale signatures manquantes ou en double, dates inversées, métiers non couverts, métadonnées absentes, emplacements de signature tripartite et termes clés de sécurité.

![Carte résultat dsh-safety-brief-check](docs/assets/dsh-safety-brief-check-tool-card-2026-12-13.png)

> **Hiérarchie réglementaire et périmètre** : Seule `SB-002` (chaque travailleur sensibilisé figure sur la liste des signatures sans doublon) porte la sévérité `error`, fondée sur l'art. 27 du Décret n° 393 du Conseil d'État. Les autres règles sont plafonnées à `warn` ou `info`. La clause 3.1.3 de JGJ 59-2011 est recommandée (anciennes clauses obligatoires 4.0.1 et 5.0.3 abrogées par l'Annonce MOHURD n° 164 de 2022) ; GB 50656-2011 n'est pas citée et aucune règle provinciale pré-poste n'est codée en dur. Le contrôle des signatures compare uniquement les noms et celui du contenu uniquement les mots littéraux.

## Démarrage rapide

1. Installez le plugin :

   ```sh
   dsh plugin --profile <name> add dsh-safety-brief-check
   ```

2. Activez-le dans votre profile :

   ```yaml
   - insert:
       - id: dsh-safety-brief-check
         name: dsh-safety-brief-check
   ```

3. Vérifiez l'installation et lancez l'exemple inclus :

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-brief-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-brief-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --json
   ```

   L'exemple (`samples/quickstart/input/SB-001-unsafe.json`) renvoie `{"tool":"safety_brief_check","issueCount":2,"summary":{"error":0,"warn":2,"info":0},"skippedCount":5}`.

![Sortie quickstart dsh-safety-brief-check](docs/assets/quickstart.png)

Désinstallation : `dsh plugin --profile <name> remove dsh-safety-brief-check`.

## Fonctionnalités clés

- **Couverture légale des signatures (`error`)** : `SB-002` vérifie selon le Décret 393 art. 27 que chaque travailleur sensibilisé a signé sans doublon.
- **Chronologie et couverture des métiers** : Vérifie la date de briefing par rapport aux travaux (`SB-003`) et les métiers présents (`SB-004`).
- **En-tête, signatures tripartites et mots clés** : Contrôle zone/formateur (`SB-005`), trois signatures (`SB-006`), termes danger/procédure/urgence (`SB-007`) et champs obligatoires internes (`SB-001`).
- **Résolution stricte des règles** : Un `rulesFile` introuvable lève une erreur explicite sans repli silencieux.
- **Ignorés transparents** : Colonnes absentes ou règles désactivées consignées dans `skipped`.

## Fonctionnement

![Diagramme de flux dsh-safety-brief-check](docs/assets/dsh-safety-brief-check-flow-v5-light.svg)

`safety_brief_check` lit le fichier JSON/YAML en mémoire, charge strictement `rules/safety-brief-check.yaml`, exécute 7 règles et retourne un rapport Markdown plus `reportJson` en lecture seule.

## Commandes, outils et interface

Enregistre 1 outil en lecture seule sans commande slash ni route web :

| Outil | Paramètres | Description |
|---|---|---|
| `safety_brief_check` | `file` / `material` (un requis), `rulesFile` (optionnel), `only` (optionnel) | Audite un relevé de briefing sécurité et retourne constats, ignorés et JSON |

## Configuration

Prêt à l'emploi ; 5 clés optionnelles dans `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) :

```yaml
- insert:
    - id: dsh-safety-brief-check
      name: dsh-safety-brief-check
      config:
        disabledRules: [SB-007]
        skipNotes: Selon les consignes sécurité du chantier
```

Voir [docs/configuration.md](docs/configuration.md) pour tous les paramètres et règles.

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []`.
- **Comparaison de noms uniquement** : `SB-002` ne détecte pas les signatures par procuration.
- **Mots-clés littéraux uniquement** : `SB-007` n'évalue pas la pertinence technique des mesures.
- **Sans préréglages provinciaux** : Utilisez un `rulesFile` personnalisé.

## Compatibilité

| Élément | Exigence |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gestionnaire de paquets | `pnpm@11.28.5` |
| Environnement | ESM pur multiplateforme |

## Extensions et usage avancé

- **Champs obligatoires internes** : Copiez `rules/safety-brief-check.yaml`, renseignez `requiredFields` dans `SB-001` et indiquez `rulesFile`.
- **Contrôle ciblé** : Passez `only: ["SB-002", "SB-003", "SB-006"]`.

## FAQ

**Pourquoi seule `SB-002` est-elle de niveau `error` ?**
Seule `SB-002` correspond directement à un règlement administratif contraignant (Décret 393 art. 27).

**Une date de briefing postérieure au début des travaux est-elle toujours une infraction ?**
Non. Les briefings complémentaires en cours de chantier sont normaux ; `SB-003` émet uniquement un `warn`.

**Pourquoi un `rulesFile` invalide échoue-t-il au lieu d'utiliser les règles par défaut ?**
Pour éviter que le vérificateur ne croie à tort que son jeu de règles personnalisé a été exécuté.

## Écosystème et interopérabilité

Enregistre uniquement `safety_brief_check` sur `tools` et se combine avec `dsh-safety-ledger-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licence [Apache License 2.0](LICENSE).
