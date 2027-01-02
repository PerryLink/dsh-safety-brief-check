# dsh-safety-brief-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-safety-brief-check` 是面向施工專案安全員、資料員與監理人員的 DeepSeek Harness 安全技術交底紀錄核對外掛。它讀取一份扁平 JSON 或 YAML 格式的安全技術交底紀錄，套用隨附的 7 條版本化規則（`SB-001` 至 `SB-007`），逐項核對雙方簽字覆蓋、交底與施工日期先後、被交底工種覆蓋、工程部位與交底人資訊、三方簽字欄以及交底內容關鍵要素，輸出 Markdown 差異清單與結構化結果。

![dsh-safety-brief-check 工具結果卡片](docs/assets/dsh-safety-brief-check-tool-card-2026-12-13.png)

> **法規層級與核對邊界聲明**：僅《建設工程安全生產管理條例》（國務院令第 393 號）第二十七條對應的 `SB-002`（雙方簽字覆蓋且無重複簽字）為 `error` 級；其餘規則均不超過 `warn` / `info`。JGJ 59-2011 第 3.1.3 條為推薦性檢查評定條款（原強制性條文 4.0.1、5.0.3 已由住建部公告 2022 年第 164 號廢止）；本規則庫不引用 GB 50656-2011，不內建地方班前會規則。簽字核對僅比對姓名清單，無法識別代簽；內容核對僅做字面詞檢測，不判斷技術措施是否充分。

## 快速上手

1. 安裝外掛：

   ```sh
   dsh plugin --profile <name> add dsh-safety-brief-check
   ```

2. 在 profile 中啟用（使用預設隨附規則庫）：

   ```yaml
   - insert:
       - id: dsh-safety-brief-check
         name: dsh-safety-brief-check
   ```

3. 驗證安裝並執行隨附範例：

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-brief-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-brief-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --json
   ```

   隨附範例（`samples/quickstart/input/SB-001-unsafe.json`）會回傳 `{"tool":"safety_brief_check","issueCount":2,"summary":{"error":0,"warn":2,"info":0},"skippedCount":5}`。

   **首跑對話範例**：*「用 `safety_brief_check` 核驗 `samples/quickstart/input/SB-001-unsafe.json`，檢查安全交底的簽字覆蓋與關鍵要素缺項。」*

![dsh-safety-brief-check 快速範例執行結果](docs/assets/quickstart.png)

移除命令：`dsh plugin --profile <name> remove dsh-safety-brief-check`。

## 核心能力

- **法定簽字覆蓋核對（`error` 級）**：依據國務院令第 393 號第二十七條，核對每名被交底人是否均出現在簽字名單中且無重複簽字（`SB-002`）。
- **時序與工種覆蓋核對**：檢查交底日期是否不晚於施工日期（`SB-003`），以及被交底工種是否覆蓋實際參建工種（`SB-004`）。
- **表頭要素與內容字面核對**：核對工程部位與交底人（`SB-005`）、交底人/被交底人/專職安全員三方簽字欄（`SB-006`）、交底內容危險/操作規程/應急字面要素（`SB-007`），並支援自訂本機構必填欄（`SB-001`，預設 `skipped`）。
- **嚴格規則路徑解析**：`rulesFile` 找不到時直接報錯而不靜默回退。
- **未執行項透明揭露**：缺欄、未設定本機構必填欄或停用規則均記錄在 `skipped`。

## 工作原理

![dsh-safety-brief-check 核對流程圖](docs/assets/dsh-safety-brief-check-flow-v5-light.svg)

`safety_brief_check` 在本機記憶體中讀取扁平 JSON 或 YAML 安全技術交底紀錄，嚴格載入 `rules/safety-brief-check.yaml` 並逐條執行 7 項核對，回傳帶條款依據與覆核建議的 Markdown 報告及結構化 `reportJson`，全程唯讀不改動原件。

## 命令、工具與介面

本外掛僅向 DeepSeek Harness 註冊 1 個唯讀工具，不新增斜線命令、CLI 子命令或 Web 路由：

| 工具名 | 參數 | 說明 |
|---|---|---|
| `safety_brief_check` | `file` / `material`（二選一）、`rulesFile`（可選）、`only`（可選） | 核對安全技術交底紀錄並回傳分級差異、未執行項與結構化 JSON |

## 配置

預設即可使用，可在 `cordis.yml` 中按需覆蓋 5 個設定鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）：

```yaml
- insert:
    - id: dsh-safety-brief-check
      name: dsh-safety-brief-check
      config:
        disabledRules: [SB-007]
        skipNotes: 按專案安全技術交底實施細則覆核
```

完整設定參數、輸入欄位與 7 條規則明細見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純離線唯讀**：`network: false`、`writes: []`、`external: []`，不連網、不呼叫外部模型、不改寫原件。
- **無法識別代簽與真實性**：`SB-002` 僅核對姓名清單，無法鑑別筆跡真偽或代簽。
- **僅做字面詞檢測**：`SB-007` 僅檢查字面詞，不評判技術措施是否充分。
- **不內建地方班前會規則**：請透過自訂 `rulesFile` 設定。

## 相容性

| 項目 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 套件管理器 | `pnpm@11.28.5` |
| 執行環境 | 全平台純 ESM，無原生依賴 |

## 擴充與進階

- **啟用本機構必填欄檢查**：複製 `rules/safety-brief-check.yaml`，在 `SB-001` 的 `requiredFields` 填入必填欄位，並透過 `rulesFile` 指定。
- **快速核對法定簽字與時序**：傳入 `only: ["SB-002", "SB-003", "SB-006"]`。

## FAQ

**為什麼只有 `SB-002` 是 `error` 級？**
僅 `SB-002` 直接對應現行行政法規《建設工程安全生產管理條例》（國務院令第 393 號）第二十七條；其餘條款封頂 `warn` 或 `info`。

**交底日期晚於開工日期一定是違規嗎？**
不一定。施工中途補充交底屬正常情形，`SB-003` 僅作 `warn` 提示。

**為什麼設定錯誤的 `rulesFile` 路徑不會自動回退？**
嚴格路徑解析可防止審核人誤以為已按自訂規則庫完成核對。

## 生態與互操作

`dsh-safety-brief-check` 僅注入 `tools` 服務並註冊單一工具 `safety_brief_check`，可與 `dsh-safety-ledger-check` 等施工安全外掛組合使用。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

本專案基於 [Apache License 2.0](LICENSE) 開源。
