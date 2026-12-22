# dsh-safety-brief-check 配置与规则参考

本文档汇总 `dsh-safety-brief-check` 的插件配置项、工具输入参数与完整规则清单（默认规则文件：`rules/safety-brief-check.yaml`）。

## 插件配置项

在 DeepSeek Harness 配置文件的 `dsh-safety-brief-check` 插件节点下支持以下选项：

| 配置项 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/safety-brief-check.yaml` | 规则库路径（绝对路径 → 模块祖先目录 → 工作目录；找不到时直接报错，不静默回退） |
| `disabledRules` | `string[]` | `[]` | 停用的规则编号列表；被停用规则将记录于 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅运行指定规则编号；与工具参数 `only` 同时存在时后者优先 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的机构内部备注 |
| `timeoutMs` | `number` | `120000` | 单次核对协作式超时预算（毫秒） |

## 工具输入参数（`safety_brief_check`）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | `string` | 与 `material` 二选一 | 本地安全技术交底记录绝对路径（JSON / YAML） |
| `material` | `string` | 与 `file` 二选一 | 内联交底记录文本（JSON / YAML） |
| `rulesFile` | `string` | 否 | 单次调用覆盖规则库路径 |
| `only` | `string[]` | 否 | 单次调用仅执行指定规则编号 |

## 内置规则清单

> 依据《建设工程安全生产管理条例》（国务院令第 393 号）、《建筑施工安全技术统一规范》（GB 50870-2013）与《建筑施工安全检查标准》（JGJ 59-2011）。仅行政法规第二十七条对应的 `SB-002` 为 `error`；因 JGJ 59-2011 第 3.1.3 条属推荐性条款（原强制性条文 4.0.1 与 5.0.3 已被住建部公告 2022 年第 164 号废止），且 GB 50656-2011 第 10.0.6 条失去强制性效力，本规则库不引用 GB 50656-2011，其余规则均封顶 `warn` 或 `info`。

| 规则编号 | 默认级别 | 依据来源 | 检查内容 | 关键参数与默认行为 |
|---|---|---|---|---|
| `SB-001` | `info` | GB 50870-2013 第 8.2.3 条 | 核查记录是否填写本机构表式要求的必填栏目 | `requiredFields: []`（出厂留空，默认 `skipped`） |
| `SB-002` | `error` | 国务院令第 393 号第二十七条 | 核查每名被交底人是否均在签字名单中出现且无重复签字 | 唯一 `error` 规则；仅比对姓名清单（去空白） |
| `SB-003` | `warn` | 第二十七条（原则推论） | 核查交底日期是否不晚于施工日期（同一天视为不晚于） | 墙上时钟比较；中途补充交底应在记录注明 |
| `SB-004` | `warn` | JGJ 59-2011 第 3.1.3 条第 3 款第 2）项 | 核查被交底工种是否覆盖实际参建工种 | `requireTradeMatch: true`；未提供实际工种时 `skipped` |
| `SB-005` | `warn` | GB 50870-2013 第 8.2.1 条 | 核查记录是否写明工程部位与交底人 | `requireHeader: true` |
| `SB-006` | `warn` | JGJ 59-2011 第 3.1.3 条第 3 款第 4）项 | 核查表头是否留有交底人、被交底人、专职安全员三方签字位置 | `parties: ["交底人", "被交底人", "专职安全员"]` |
| `SB-007` | `warn` | GB 50870-2013 第 8.2.3 条 | 核查交底内容是否涉及危险因素、操作规程与应急措施 | `terms` / `contentColumns`；字面关键词检测 |

## 自定义规则示例

```yaml
# cordis.yml 中的插件配置示例
- insert:
    - id: dsh-safety-brief-check
      name: dsh-safety-brief-check
      config:
        disabledRules: [SB-007]
        skipNotes: 本机构实施细则第 4 条
        timeoutMs: 180000
```
