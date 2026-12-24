# dsh-safety-brief-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,262** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-safety-brief-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-safety-brief-check` é um plugin do DeepSeek Harness para técnicos de segurança em obras, controladores documentais e supervisores que auditam registros de instrução técnica de segurança. Ele lê um registro plano em JSON ou YAML, avalia 7 regras versionadas (`SB-001` a `SB-007`) e sinaliza assinaturas ausentes, inversões cronológicas entre a data da instrução e a data da obra, funções não cobertas, metadados ausentes de local/instrutor, campos de assinatura tripartite faltantes e termos de segurança omitidos.

![dsh-safety-brief-check tool result card](docs/assets/dsh-safety-brief-check-tool-card-2026-12-13.png)

> **Aviso de hierarquia normativa e limites**: Apenas `SB-002` (todo trabalhador instruído aparece na lista de assinaturas sem duplicatas) tem severidade `error`, fundamentada diretamente no artigo 27 do Regulamento de Gestão de Segurança da Construção (Decreto n.º 393 do Conselho de Estado). Todas as demais regras são limitadas a `warn` ou `info`. A cláusula 3.1.3 da JGJ 59-2011 é uma cláusula de inspeção recomendada (as antigas cláusulas obrigatórias 4.0.1 e 5.0.3 foram revogadas pelo Anúncio MOHURD n.º 164 de 2022), e a GB 50656-2011 não é citada intencionalmente porque a cláusula 10.0.6 perdeu força obrigatória sob o mesmo anúncio e a redação pré-turno aparecia apenas em notas explicativas. A Lei de Segurança no Trabalho (119 artigos) não exige instrução pré-turno, e regras provinciais pré-turno não são codificadas de forma fixa. A verificação de assinaturas compara apenas nomes e não detecta assinatura por procuração; a verificação de conteúdo busca apenas termos literais e não avalia adequação técnica.

## Início rápido

1. Instale o plugin:

   ```sh
   dsh plugin --profile <name> add dsh-safety-brief-check
   ```

2. Ative-o no seu perfil (usa por padrão o conjunto de regras incluído):

   ```yaml
   - insert:
       - id: dsh-safety-brief-check
         name: dsh-safety-brief-check
   ```

3. Verifique a instalação e execute a amostra incluída:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-safety-brief-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --json
   ```

   A execução da amostra (`samples/quickstart/input/SB-001-unsafe.json`) retorna `{"tool":"safety_brief_check","issueCount":2,"summary":{"error":0,"warn":2,"info":0},"skippedCount":5}`.

![dsh-safety-brief-check quickstart output](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-safety-brief-check`.

## Recursos principais

- **Cobertura legal de assinaturas (`error`)**: Verifica sob o artigo 27 do Decreto n.º 393 do Conselho de Estado se cada trabalhador instruído aparece na lista de assinaturas sem duplicatas (`SB-002`).
- **Cronologia e cobertura de funções**: Verifica se a data da instrução não é posterior à data da obra (`SB-003`; instruções complementares no meio da obra são normais e devem ser registradas) e se as funções instruídas cobrem as funções ativas (`SB-004`, ignorada quando as funções reais são omitidas).
- **Cabeçalho e conteúdo literal**: Verifica local de trabalho e instrutor (`SB-005`), campos de assinatura tripartite para instrutor, receptor e oficial de segurança (`SB-006`), presença literal de termos de risco, procedimento e emergência (`SB-007`), além de campos institucionais opcionais (`SB-001`, vazia e ignorada por padrão).
- **Resolução estrita de regras**: Lança erro se um `rulesFile` configurado não for encontrado, em vez de recuar silenciosamente para as regras padrão.
- **Relatório explícito de omissões**: Colunas ausentes, campos institucionais não configurados ou regras desativadas são listados em `skipped` com motivos explícitos.

## Como funciona

![dsh-safety-brief-check flow diagram](docs/assets/dsh-safety-brief-check-flow-v5-light.svg)

`safety_brief_check` analisa um registro plano JSON ou YAML em memória, carrega estritamente `rules/safety-brief-check.yaml`, avalia as 7 regras e retorna um relatório Markdown mais `reportJson` estruturado sem modificar o arquivo de entrada.

## Comandos, ferramentas e interface

Este plugin registra 1 ferramenta somente leitura e não adiciona comandos de barra, subcomandos CLI ou rotas web:

| Ferramenta | Parâmetros | Descrição |
|---|---|---|
| `safety_brief_check` | `file` / `material` (um obrigatório), `rulesFile` (opcional), `only` (opcional) | Audita um registro de instrução técnica de segurança e retorna achados, regras ignoradas e JSON estruturado |

## Configuração

Funciona pronto para uso com 5 chaves opcionais em `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-safety-brief-check
      name: dsh-safety-brief-check
      config:
        disabledRules: [SB-007]
        skipNotes: Following project safety briefing guidelines
```

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves de configuração, campos de entrada e as 7 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: Declara `network: false`, `writes: []`, `external: []`; nunca faz chamadas de rede, invoca modelos externos ou altera arquivos de origem.
- **Apenas comparação de nomes**: `SB-002` verifica listas de nomes e não detecta assinaturas falsificadas ou por procuração.
- **Apenas palavras-chave literais**: `SB-007` verifica somente termos literais de risco/procedimento/emergência e não julga se as medidas cobrem os perigos reais do canteiro.
- **Sem predefinições provinciais pré-turno**: Adicione campos obrigatórios locais ou corporativos por meio de um `rulesFile` personalizado.

## Compatibilidade

| Item | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Gerenciador de pacotes | `pnpm@11.7.0` |
| Tempo de execução | ESM puro multiplataforma, sem vinculações nativas |

## Extensões e uso avançado

- **Ativar campos institucionais obrigatórios**: Copie `rules/safety-brief-check.yaml`, preencha `requiredFields` de `SB-001` e aponte `rulesFile` para o seu arquivo personalizado.
- **Verificação direcionada de assinaturas e datas**: Passe `only: ["SB-002", "SB-003", "SB-006"]` para focar em assinaturas e cronologia.

## Perguntas frequentes

**Por que `SB-002` é a única regra de nível `error`?**  
Apenas `SB-002` corresponde diretamente a uma regulamentação administrativa vinculante (artigo 27 do Decreto n.º 393 do Conselho de Estado). Todas as demais regras derivam de normas recomendadas ou princípios gerais e são limitadas a `warn` ou `info`.

**Uma data de instrução posterior ao início da obra é sempre uma infração?**  
Não. Instruções complementares no meio da obra por mudanças de processo ou novas tarefas são normais; `SB-003` emite `warn` para que o revisor confirme se o registro anota esse contexto.

**Por que um caminho inválido em `rulesFile` lança erro em vez de usar o padrão?**  
A resolução estrita impede que revisores presumam que um conjunto personalizado foi executado quando o caminho estava incorreto.

## Ecossistema e interoperabilidade

`dsh-safety-brief-check` injeta apenas `tools`, registra uma única ferramenta (`safety_brief_check`) e não adiciona chaves de serviço, slots de UI ou ouvintes de eventos. Consulte [docs/family.md](docs/family.md) para o catálogo completo da família PerryLink.

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licenciado sob [Apache License 2.0](LICENSE).

<!-- automd:footer -->
