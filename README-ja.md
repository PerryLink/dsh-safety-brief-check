# dsh-safety-brief-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` デフォルト PTC モード対応） · Node `^24.22.3 || >=26.13.1` · オフライン読み取り専用ローカルプラグイン
<!-- /automd:compat -->

## 概要

`dsh-safety-brief-check` は建設現場の安全担当者・資料担当者・監理者向けの DeepSeek Harness 安全技術ブリーフィング記録監査プラグインです。フラットな JSON または YAML の安全技術交底記録を読み込み、同梱の 7 ルール（`SB-001`–`SB-007`）に基づき、双方署名カバレッジ、交底日と施工日の前後関係、対象職種カバレッジ、施工部位・説明者情報、三者署名欄、安全内容キーワードを検証し、Markdown レポートと構造化 JSON を出力します。

![dsh-safety-brief-check ツール結果カード](docs/assets/dsh-safety-brief-check-tool-card-2026-12-13.png)

> **法令階層・境界声明**：国務院令第 393 号第 27 条に基づく `SB-002`（被説明者全員の署名と重複なし）のみ `error` 級とし、その他は `warn` / `info` を上限とします。JGJ 59-2011 第 3.1.3 条は推奨条項（旧強制条項 4.0.1・5.0.3 は住建部公告 2022 年第 164 号で廃止）であり、GB 50656-2011 は引用せず、地方ルールも内蔵しません。署名照合は氏名一致のみで代筆判定はできず、内容確認も字面語句のみを対象とします。

## クイックスタート

1. プラグインをインストールします：

   ```sh
   dsh plugin --profile <name> add dsh-safety-brief-check
   ```

2. profile で有効化します：

   ```yaml
   - insert:
       - id: dsh-safety-brief-check
         name: dsh-safety-brief-check
   ```

3. インストールを確認し同梱サンプルを実行します：

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-brief-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-brief-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --json
   ```

   同梱サンプル（`samples/quickstart/input/SB-001-unsafe.json`）は `{"tool":"safety_brief_check","issueCount":2,"summary":{"error":0,"warn":2,"info":0},"skippedCount":5}` を返します。

![dsh-safety-brief-check クイックスタート結果](docs/assets/quickstart.png)

アンインストール：`dsh plugin --profile <name> remove dsh-safety-brief-check`。

## 主な機能

- **法定署名カバレッジ検証（`error` 級）**：国務院令第 393 号第 27 条に基づき被説明者全員の署名と重複なしを検査（`SB-002`）。
- **時系列・職種カバレッジ検証**：交底日と着工日の順序（`SB-003`）および実際参加職種の網羅性（`SB-004`）を検査。
- **ヘッダー・三者署名欄・字面内容検証**：施工部位・説明者（`SB-005`）、三者署名欄（`SB-006`）、危険/手順/緊急キーワード（`SB-007`）、組織必須欄（`SB-001`）を検査。
- **厳格なルールパス解決**：指定 `rulesFile` が存在しない場合は黙って既定へ戻さず明示エラーを返します。
- **透明なスキップ報告**：列欠落や未設定項目は `skipped` に記録します。

## 動作の仕組み

![dsh-safety-brief-check 検証フロー図](docs/assets/dsh-safety-brief-check-flow-v5-light.svg)

`safety_brief_check` はメモリ内で JSON/YAML 記録を読み込み、`rules/safety-brief-check.yaml` の 7 ルールを評価して Markdown と `reportJson` を読み取り専用で返します。

## コマンド・ツール・UI

1 つの読み取り専用ツールのみを登録し、スラッシュコマンドや Web ルートは追加しません：

| ツール名 | パラメータ | 説明 |
|---|---|---|
| `safety_brief_check` | `file` / `material`（いずれか必須）、`rulesFile`（任意）、`only`（任意） | 安全技術交底記録を監査し、差異・スキップ項目・構造化 JSON を返す |

## 設定

そのまま利用でき、`cordis.yml` で 5 つの設定キー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）を任意に上書きできます：

```yaml
- insert:
    - id: dsh-safety-brief-check
      name: dsh-safety-brief-check
      config:
        disabledRules: [SB-007]
        skipNotes: プロジェクト安全交底実施細則に基づく確認
```

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン読み取り専用**：`network: false`、`writes: []`、`external: []`。
- **氏名照合のみ**：`SB-002` は代筆や筆跡真偽を判定できません。
- **字面語句検査のみ**：`SB-007` は技術対策の十分性を判断しません。
- **地方ルール非内蔵**：カスタム `rulesFile` で追加してください。

## 互換性

| 項目 | 要件 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` デフォルト PTC モード対応） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| パッケージマネージャ | `pnpm@11.28.5` |
| 実行環境 | クロスプラットフォーム純 ESM |

## 拡張と応用

- **組織必須欄の有効化**：`rules/safety-brief-check.yaml` を複製して `SB-001` の `requiredFields` を設定し `rulesFile` で指定します。
- **署名・時系列の重点検証**：`only: ["SB-002", "SB-003", "SB-006"]` を渡します。

## FAQ

**なぜ `SB-002` だけが `error` 級なのですか？**
現行行政法規（国務院令第 393 号第 27 条）に直接対応するのが `SB-002` のみであるためです。

**交底日が着工日より後なら必ず違反ですか？**
いいえ。工程変更に伴う補足交底は正常な運用であり、`SB-003` は確認用の `warn` として通知します。

**存在しない `rulesFile` を指定しても既定ルールに戻らないのはなぜですか？**
誤設定に気づかず既定ルールで監査したと誤認するリスクを防ぐためです。

## エコシステムと相互運用

`tools` サービスのみに `safety_brief_check` を登録し、`dsh-safety-ledger-check` 等と併用できます。全体一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

[Apache License 2.0](LICENSE) ライセンスで公開されています。
