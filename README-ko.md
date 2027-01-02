# dsh-safety-brief-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` 기본 PTC 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 읽기 전용 로컬 플러그인
<!-- /automd:compat -->

## 개요

`dsh-safety-brief-check`는 건설 현장 안전관리자, 자료 담당자 및 감리자를 위한 DeepSeek Harness 안전기술 교육(교대) 기록 검증 플러그인입니다. 평면 JSON 또는 YAML 형식의 안전기술 교대 기록을 읽어 내장된 7개 규칙(`SB-001`–`SB-007`)으로 쌍방 서명 커버리지, 교육일·시공일 순서, 직종 커버리지, 시공 부위·교육자 정보, 3자 서명란 및 안전 핵심 키워드를 검증하고 Markdown 보고서와 구조화된 JSON을 출력합니다.

![dsh-safety-brief-check 도구 결과 카드](docs/assets/dsh-safety-brief-check-tool-card-2026-12-13.png)

> **법규 계층 및 경계 안내**: 국무원령 제393호 제27조에 직접 근거한 `SB-002`(피교육자 전원 서명 및 중복 없음)만 `error` 등급이며, 나머지 규칙은 `warn` 또는 `info`로 상한 제한됩니다. JGJ 59-2011 제3.1.3조는 권고 조항(구 강제 조항 4.0.1·5.0.3은 주건부 공고 2022년 제164호로 폐지)이며, GB 50656-2011은 인용하지 않고 지방 규정도 내장하지 않습니다. 서명 검증은 이름 대조만 수행하며 대리 서명을 식별할 수 없고, 내용 검증은 문자 키워드만 확인합니다.

## 빠른 시작

1. 플러그인 설치:

   ```sh
   dsh plugin --profile <name> add dsh-safety-brief-check
   ```

2. profile에서 활성화:

   ```yaml
   - insert:
       - id: dsh-safety-brief-check
         name: dsh-safety-brief-check
   ```

3. 설치 확인 및 내장 샘플 실행:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-brief-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-brief-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --json
   ```

   내장 샘플(`samples/quickstart/input/SB-001-unsafe.json`) 실행 결과는 `{"tool":"safety_brief_check","issueCount":2,"summary":{"error":0,"warn":2,"info":0},"skippedCount":5}`입니다.

![dsh-safety-brief-check 빠른 시작 결과](docs/assets/quickstart.png)

제거 명령: `dsh plugin --profile <name> remove dsh-safety-brief-check`.

## 핵심 기능

- **법정 서명 커버리지 검증(`error`)**: 국무원령 제393호 제27조에 따라 피교육자 전원 서명 및 중복 없음을 점검(`SB-002`).
- **시계열 및 직종 커버리지**: 교육일이 시공일보다 늦지 않은지(`SB-003`), 교육 대상 직종이 실제 참여 직종을 포함하는지(`SB-004`) 점검.
- **헤더·3자 서명란·키워드 검증**: 시공 부위·교육자(`SB-005`), 3자 서명란(`SB-006`), 위험/절차/비상 키워드(`SB-007`), 기관 필수 항목(`SB-001`) 검증.
- **엄격한 규칙 경로 해석**: `rulesFile`을 찾지 못하면 기본 규칙으로 조용히 대체하지 않고 오류를 반환.
- **투명한 건너뜀 보고**: 누락 열이나 미설정 항목은 `skipped`에 기록.

## 동작 원리

![dsh-safety-brief-check 검증 흐름도](docs/assets/dsh-safety-brief-check-flow-v5-light.svg)

`safety_brief_check`는 메모리에서 JSON/YAML 기록을 읽고 `rules/safety-brief-check.yaml`의 7개 규칙을 적용해 원본 수정 없이 Markdown과 `reportJson`을 반환합니다.

## 명령어, 도구 및 UI

읽기 전용 도구 1개만 등록하며 별도 슬래시 명령어나 웹 라우트를 추가하지 않습니다:

| 도구명 | 매개변수 | 설명 |
|---|---|---|
| `safety_brief_check` | `file` / `material`(택1), `rulesFile`(선택), `only`(선택) | 안전기술 교대 기록을 검증하고 등급별 차이, 건너뜀 항목, JSON 반환 |

## 설정

기본 상태로 바로 사용할 수 있으며 `cordis.yml`에서 5개 설정 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`)를 선택적으로 덮어쓸 수 있습니다:

```yaml
- insert:
    - id: dsh-safety-brief-check
      name: dsh-safety-brief-check
      config:
        disabledRules: [SB-007]
        skipNotes: 프로젝트 안전기술 교대 시행세칙에 따라 검토
```

자세한 설정과 7개 규칙은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **완전 오프라인 읽기 전용**: `network: false`, `writes: []`, `external: []`.
- **이름 대조만 수행**: `SB-002`는 필적 진위나 대리 서명을 판별할 수 없습니다.
- **문자 키워드만 검사**: `SB-007`은 안전 기술 대책의 적정성을 판단하지 않습니다.
- **지방 규정 미내장**: 사용자 정의 `rulesFile`로 추가하세요.

## 호환성

| 항목 | 요구 사항 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` 기본 PTC 모드 지원) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 패키지 관리자 | `pnpm@11.28.5` |
| 실행 환경 | 크로스 플랫폼 순수 ESM |

## 확장 및 고급 활용

- **기관 필수 항목 활성화**: `rules/safety-brief-check.yaml`을 복사해 `SB-001` `requiredFields`를 채우고 `rulesFile`로 지정하세요.
- **서명·시계열 집중 검증**: `only: ["SB-002", "SB-003", "SB-006"]`을 전달하세요.

## FAQ

**왜 `SB-002`만 `error` 등급인가요?**
현행 행정법규(국무원령 제393호 제27조)에 직접 대응하는 규칙이 `SB-002`뿐이기 때문입니다.

**교육일이 착공일보다 늦으면 무조건 위반인가요?**
아니요. 공정 변경에 따른 보충 교육은 정상이며 `SB-003`은 확인용 `warn`만 표시합니다.

**잘못된 `rulesFile` 경로일 때 기본 규칙으로 대체하지 않는 이유는?**
경로 오설정을 놓친 채 기본 규칙 결과를 사용자 규칙 결과로 오인하는 사고를 방지하기 위함입니다.

## 생태계 및 상호운용

`tools` 서비스에 `safety_brief_check` 1개만 등록하며 `dsh-safety-ledger-check` 등과 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

[Apache License 2.0](LICENSE) 라이선스를 따릅니다.
