# dsh-safety-brief-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,262**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-safety-brief-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-safety-brief-check` 是面向施工项目安全员、资料员与监理人员的 DeepSeek Harness 安全技术交底记录核对插件。它读取一份扁平 JSON 或 YAML 格式的安全技术交底记录，套用随包的 7 条版本化规则（`SB-001` 至 `SB-007`），逐项核对双方签字覆盖、交底与施工日期先后、被交底工种覆盖、工程部位与交底人信息、三方签字栏以及交底内容关键要素，输出 Markdown 差异清单与结构化结果，供现场复核。

![dsh-safety-brief-check 工具结果卡片](docs/assets/dsh-safety-brief-check-tool-card-2026-12-13.png)

> **法规层级与核对边界声明**：仅《建设工程安全生产管理条例》（国务院令第 393 号）第二十七条对应的 `SB-002`（双方签字覆盖且无重复签字）为 `error` 级；其余规则均不超过 `warn` / `info`。JGJ 59-2011 第 3.1.3 条为推荐性检查评定条款（原强制性条文 4.0.1、5.0.3 已由住建部公告 2022 年第 164 号废止）；GB 50656-2011 第 10.0.6 条因同公告失去强制性且「班前」表述仅见于条文说明，故本规则库完全不引用 GB 50656-2011；《安全生产法》（119 条）无「班前」规定，省级班前会属地方文件不出厂内置。签字核对仅比对姓名清单，无法识别代签；内容核对仅做字面词检测，不判断技术措施是否充分。

## 快速上手

1. 安装插件：

   ```sh
   dsh plugin --profile <name> add dsh-safety-brief-check
   ```

2. 在 profile 中启用（使用默认随包规则库）：

   ```yaml
   - insert:
       - id: dsh-safety-brief-check
         name: dsh-safety-brief-check
   ```

3. 验证安装并运行自带样例：

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-brief-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-brief-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --json
   ```

   自带样例（`samples/quickstart/input/SB-001-unsafe.json`）会返回 `{"tool":"safety_brief_check","issueCount":2,"summary":{"error":0,"warn":2,"info":0},"skippedCount":5}`。

   **首跑对话示例**：*「用 `safety_brief_check` 核验 `samples/quickstart/input/SB-001-unsafe.json`，检查班前安全交底的签字覆盖与关键要素缺项。」*

![dsh-safety-brief-check 快速样例运行结果](docs/assets/quickstart.png)

卸载命令：`dsh plugin --profile <name> remove dsh-safety-brief-check`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **法定签字覆盖核对（`error` 级）**：依据国务院令第 393 号第二十七条，核对每名被交底人是否均出现在签字名单中且无重复签字（`SB-002`）。
- **时序与工种覆盖核对**：检查交底日期是否不晚于施工日期（`SB-003`，中途补充交底属正常情形应在记录中注明），以及被交底工种是否覆盖实际参建工种（`SB-004`，未提供实际工种时记入 `skipped`）。
- **表头要素与内容字面核对**：核对工程部位与交底人（`SB-005`）、交底人/被交底人/专职安全员三方签字位置（`SB-006`）、交底内容是否字面涉及危险、操作规程与应急要素（`SB-007`），并支持配置本机构必填栏（`SB-001`，出厂留空默认 `skipped`）。
- **严格规则路径解析**：`rulesFile` 找不到时直接报错而不静默回退，避免误用错误版本规则库。
- **未执行项透明披露**：缺列、未配置本机构必填栏或停用规则均记录在 `skipped` 中，不静默通过。

## 工作原理

![dsh-safety-brief-check 核对流程图](docs/assets/dsh-safety-brief-check-flow-v5-light.svg)

`safety_brief_check` 在本地内存中读取扁平 JSON 或 YAML 安全技术交底记录，严格加载 `rules/safety-brief-check.yaml` 并逐条执行 7 项核对，返回带条款依据与复核建议的 Markdown 报告及结构化 `reportJson`，全程只读不改动原件。

## 命令、工具与界面

本插件仅向 DeepSeek Harness 注册 1 个只读工具，不新增斜杠命令、CLI 子命令或 Web 路由：

| 工具名 | 参数 | 说明 |
|---|---|---|
| `safety_brief_check` | `file` / `material`（二选一）、`rulesFile`（可选）、`only`（可选） | 核对安全技术交底记录并返回分级差异、未执行项与结构化 JSON |

## 配置

默认即可使用，可在 `cordis.yml` 中按需覆盖 5 个配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）：

```yaml
- insert:
    - id: dsh-safety-brief-check
      name: dsh-safety-brief-check
      config:
        disabledRules: [SB-007]
        skipNotes: 按项目安全技术交底实施细则复核
```

完整的配置参数、输入字段说明与 7 条规则明细见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯离线只读**：`network: false`、`writes: []`、`external: []`，不联网、不调用外部模型、不改写交底记录原件。
- **无法识别代签与真实性**：`SB-002` 仅核对被交底人名单与签字名单的姓名匹配，无法鉴别笔迹真伪或代签。
- **仅做字面词检测**：`SB-007` 仅检查交底内容是否包含危险、操作规程、应急等字面词，不评判安全技术措施是否针对现场实际风险。
- **不内置地方班前会规则**：如需核对省级班前会或企业专属必填项，请通过自定义 `rulesFile` 配置。

## 兼容性

| 项目 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 包管理器 | `pnpm@11.28.5` |
| 运行环境 | 全平台纯 ESM，无原生依赖 |

## 扩展与进阶

- **启用本机构必填栏检查**：复制 `rules/safety-brief-check.yaml`，在 `SB-001` 的 `requiredFields` 中填入本单位要求必填的栏目，并通过 `rulesFile` 指定。
- **快速核对法定签字与时序**：传入 `only: ["SB-002", "SB-003", "SB-006"]` 专注检查签字完整性与日期先后。

## FAQ

**为什么只有 `SB-002` 是 `error` 级？**
因为只有 `SB-002` 直接对应现行行政法规《建设工程安全生产管理条例》（国务院令第 393 号）第二十七条；其余条款来自推荐性规范或原则推论，按引用纪律封顶 `warn` 或 `info`。

**交底日期晚于开工日期一定是违规吗？**
不一定。施工中途变更工艺或新增工序进行的补充交底属于正常情形，`SB-003` 仅作 `warn` 提示，请在记录中注明补充交底背景即可。

**为什么配置了错误的 `rulesFile` 路径不会自动回退到默认规则？**
本插件采用严格路径解析策略，找不到指定规则文件时直接报错，防止审核人误以为已按自定义规则库完成核对。

## 生态与互操作

`dsh-safety-brief-check` 仅注入 `tools` 服务并注册单一工具 `safety_brief_check`，不占用服务键、客户端 slot 或事件监听，可与 `dsh-safety-ledger-check` 等施工安全核对插件组合使用。完整的 PerryLink 插件家族清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

本项目基于 [Apache License 2.0](LICENSE) 开源。

<!-- automd:footer -->
<!-- /automd:footer -->
