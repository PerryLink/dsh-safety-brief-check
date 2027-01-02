# dsh-safety-brief-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura
<!-- /automd:compat -->

## Visão geral

`dsh-safety-brief-check` é um plugin DeepSeek Harness para técnicos de segurança, controladores de documentos e fiscais de obra auditarem registros de orientação técnica de segurança. Lê um registro JSON ou YAML plano, aplica 7 regras versionadas (`SB-001`–`SB-007`) e aponta assinaturas ausentes ou duplicadas, inversões de data entre orientação e execução, ofícios descobertos, metadados ausentes, campos de assinatura tripartite e termos essenciais de segurança.

![Cartão de resultado dsh-safety-brief-check](docs/assets/dsh-safety-brief-check-tool-card-2026-12-13.png)

> **Aviso de hierarquia normativa e limites**: Apenas `SB-002` (cada trabalhador orientado consta na lista de assinaturas sem duplicidade) tem severidade `error`, baseada no art. 27 do Decreto n.º 393 do Conselho de Estado. As demais regras limitam-se a `warn` ou `info`. A cláusula 3.1.3 da JGJ 59-2011 é recomendada (antigas cláusulas obrigatórias 4.0.1 e 5.0.3 revogadas pelo Comunicado MOHURD n.º 164 de 2022); a GB 50656-2011 não é citada e regras provinciais pré-turno não são embutidas. Assinaturas são conferidas apenas por nome e conteúdo apenas por palavras literais.

## Início rápido

1. Instale o plugin:

   ```sh
   dsh plugin --profile <name> add dsh-safety-brief-check
   ```

2. Ative-o no profile:

   ```yaml
   - insert:
       - id: dsh-safety-brief-check
         name: dsh-safety-brief-check
   ```

3. Verifique a instalação e execute a amostra incluída:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-brief-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-brief-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --json
   ```

   A amostra (`samples/quickstart/input/SB-001-unsafe.json`) retorna `{"tool":"safety_brief_check","issueCount":2,"summary":{"error":0,"warn":2,"info":0},"skippedCount":5}`.

![Saída quickstart dsh-safety-brief-check](docs/assets/quickstart.png)

Desinstalação: `dsh plugin --profile <name> remove dsh-safety-brief-check`.

## Principais recursos

- **Cobertura legal de assinaturas (`error`)**: `SB-002` verifica pelo Decreto 393 art. 27 se todos os trabalhadores orientados assinaram sem duplicidade.
- **Cronologia e cobertura de ofícios**: Verifica data da orientação vs. obra (`SB-003`) e ofícios ativos (`SB-004`).
- **Cabeçalho, assinatura tripartite e conteúdo literal**: Confere local/instrutor (`SB-005`), três campos de assinatura (`SB-006`), termos de risco/procedimento/emergência (`SB-007`) e campos institucionais opcionais (`SB-001`).
- **Resolução estrita de regras**: Lança erro se `rulesFile` não for encontrado, sem fallback silencioso.
- **Pulos transparentes**: Colunas ausentes ou regras desativadas entram em `skipped`.

## Como funciona

![Fluxograma dsh-safety-brief-check](docs/assets/dsh-safety-brief-check-flow-v5-light.svg)

`safety_brief_check` lê o registro JSON/YAML em memória, carrega estritamente `rules/safety-brief-check.yaml`, executa 7 regras e retorna relatório Markdown e `reportJson` sem alterar o arquivo original.

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura, sem comandos slash ou rotas web:

| Ferramenta | Parâmetros | Descrição |
|---|---|---|
| `safety_brief_check` | `file` / `material` (um obrigatório), `rulesFile` (opcional), `only` (opcional) | Audita registro de orientação técnica de segurança e retorna achados, pulos e JSON |

## Configuração

Funciona de imediato; no `cordis.yml` aceita 5 chaves opcionais (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-safety-brief-check
      name: dsh-safety-brief-check
      config:
        disabledRules: [SB-007]
        skipNotes: Conforme diretrizes de orientação de segurança da obra
```

Detalhes completos em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`.
- **Apenas correspondência de nomes**: `SB-002` não detecta assinaturas falsas ou por terceiros.
- **Apenas palavras-chave literais**: `SB-007` não julga a adequação técnica das medidas.
- **Sem predefinições provinciais**: Configure campos próprios via `rulesFile`.

## Compatibilidade

| Item | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gerenciador de pacotes | `pnpm@11.28.5` |
| Ambiente | ESM puro multiplataforma |

## Extensões e uso avançado

- **Campos institucionais**: Copie `rules/safety-brief-check.yaml`, preencha `requiredFields` em `SB-001` e informe `rulesFile`.
- **Auditoria direcionada**: Passe `only: ["SB-002", "SB-003", "SB-006"]`.

## FAQ

**Por que apenas `SB-002` é nível `error`?**
Apenas `SB-002` decorre diretamente de regulamento administrativo vinculante (Decreto 393 art. 27).

**Uma orientação após o início da obra é sempre irregular?**
Não. Orientações complementares por alteração de processo são normais; `SB-003` emite apenas `warn`.

**Por que um `rulesFile` inválido gera erro em vez de usar o padrão?**
Para evitar que o revisor acredite erroneamente que sua lista personalizada foi aplicada.

## Ecossistema e interoperabilidade

Registra apenas `safety_brief_check` em `tools` e combina com `dsh-safety-ledger-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licenciado sob [Apache License 2.0](LICENSE).
