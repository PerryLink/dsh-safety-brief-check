# dsh-safety-brief-check 截图分镜（Screenshot Storyboard）

用于维护 DSH Desktop 市场展示素材与回归校验，所有截图均基于脱敏样例 `samples/quickstart/input/SB-001-unsafe.json`。

## 镜头 1：工具结果卡总览（现有主图）

- **素材路径**：`docs/assets/dsh-safety-brief-check-tool-card-2026-12-13.png`
- **展示重点**：`safety_brief_check` 输出的 `issueCount: 2`（`warn: 2`）、`skippedCount: 5` 及条款依据与复核建议。

## 镜头 2：核对流程示意

- **素材路径**：`docs/assets/dsh-safety-brief-check-flow-v5-light.svg`
- **展示重点**：扁平 JSON/YAML 交底记录 → 严格加载 `rules/safety-brief-check.yaml`（`SB-001`–`SB-007`）→ Markdown + `reportJson` 只读输出流程。

## 镜头 3：快速上手演示（Quickstart）

- **素材路径**：`docs/assets/quickstart.png`
- **触发提示词**：`用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。`
- **脱敏要求**：仅使用随包脱敏样例，不含真实施工项目名称、人员姓名或身份证号，保持国务院令第 393 号仅 `SB-002` 为 `error` 级的合规口径。
