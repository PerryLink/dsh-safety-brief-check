# dsh-safety-brief-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` डिफ़ॉल्ट PTC मोड के लिए अनुकूलित) · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन रीड-ओनली लोकल प्लगइन
<!-- /automd:compat -->

## परिचय

`dsh-safety-brief-check` निर्माण स्थल के सुरक्षा अधिकारियों, दस्तावेज़ नियंत्रकों और पर्यवेक्षकों के लिए एक ऑफ़लाइन रीड-ओनली DeepSeek Harness प्लगइन है। यह JSON या YAML सुरक्षा तकनीकी ब्रीफ़िंग रिकॉर्ड पढ़ता है और 7 संस्करणित नियमों (`SB-001`–`SB-007`) के माध्यम से हस्ताक्षर कवरेज, ब्रीफ़िंग व कार्य तिथि क्रम, ट्रेड कवरेज, कार्यस्थल/ब्रीफ़र मेटाडेटा, त्रिपक्षीय हस्ताक्षर स्लॉट और सुरक्षा विषय शब्दों की जांच करता है।

![dsh-safety-brief-check टूल परिणाम कार्ड](docs/assets/dsh-safety-brief-check-tool-card-2026-12-13.png)

> **विनियामक पदानुक्रम एवं सीमा सूचना**: केवल स्टेट काउंसिल डिक्री सं. 393 अनुच्छेद 27 पर आधारित `SB-002` (प्रत्येक कर्मी का हस्ताक्षर और कोई दोहराव नहीं) `error` स्तर का है; अन्य सभी नियम `warn` या `info` पर सीमित हैं। JGJ 59-2011 खंड 3.1.3 अनुशंसित है (पूर्व अनिवार्य खंड 4.0.1 व 5.0.3 MOHURD 2022 घोषणा 164 द्वारा निरस्त), GB 50656-2011 उद्धृत नहीं है और प्रांतीय प्री-शिफ़्ट नियम हार्डकोड नहीं हैं। हस्ताक्षर जांच केवल नाम मिलाती है और सामग्री जांच केवल शाब्दिक शब्द देखती है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

   ```sh
   dsh plugin --profile <name> add dsh-safety-brief-check
   ```

2. अपने profile में सक्षम करें:

   ```yaml
   - insert:
       - id: dsh-safety-brief-check
         name: dsh-safety-brief-check
   ```

3. इंस्टॉलेशन सत्यापित करें और बंडल सैंपल चलाएं:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-brief-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-brief-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --json
   ```

   बंडल सैंपल (`samples/quickstart/input/SB-001-unsafe.json`) का परिणाम: `{"tool":"safety_brief_check","issueCount":2,"summary":{"error":0,"warn":2,"info":0},"skippedCount":5}`।

![dsh-safety-brief-check क्विकस्टार्ट आउटपुट](docs/assets/quickstart.png)

अनइंस्टॉल: `dsh plugin --profile <name> remove dsh-safety-brief-check`।

## मुख्य क्षमताएं

- **वैधानिक हस्ताक्षर कवरेज (`error`)**: `SB-002` हर ब्रीफ़ किए गए कर्मी की हस्ताक्षर उपस्थिति और डुप्लिकेट-मुक्त सूची सत्यापित करता है।
- **तिथि क्रम व ट्रेड कवरेज**: ब्रीफ़िंग तिथि बनाम कार्य तिथि (`SB-003`) तथा सक्रिय ट्रेड कवरेज (`SB-004`) की जांच।
- **हेडर, त्रिपक्षीय स्लॉट व शाब्दिक सामग्री**: कार्यस्थल व ब्रीफ़र (`SB-005`), त्रिपक्षीय हस्ताक्षर (`SB-006`), खतरा/प्रक्रिया/आपातकालीन शब्द (`SB-007`) और वैकल्पिक संस्थागत फ़ील्ड (`SB-001`)।
- **सख्त नियम-फ़ाइल पथ**: गलत `rulesFile` पथ पर चुपचाप फ़ॉलबैक नहीं करता बल्कि स्पष्ट त्रुटि देता है।
- **स्पष्ट स्किप रिपोर्टिंग**: अनुपस्थित कॉलम या निष्क्रिय नियम `skipped` में दर्ज होते हैं।

## कार्यप्रणाली

![dsh-safety-brief-check फ़्लो आरेख](docs/assets/dsh-safety-brief-check-flow-v5-light.svg)

`safety_brief_check` मेमोरी में JSON/YAML रिकॉर्ड पढ़ता है, `rules/safety-brief-check.yaml` के 7 नियम चलाता है और मूल फ़ाइल बदले बिना Markdown व `reportJson` लौटाता है।

## कमांड, टूल और UI

यह 1 रीड-ओनली टूल पंजीकृत करता है और कोई स्लैश कमांड या वेब रूट नहीं जोड़ता:

| टूल | पैरामीटर | विवरण |
|---|---|---|
| `safety_brief_check` | `file` / `material` (एक अनिवार्य), `rulesFile` (वैकल्पिक), `only` (वैकल्पिक) | सुरक्षा ब्रीफ़िंग रिकॉर्ड जांचता है और निष्कर्ष, स्किप व JSON लौटाता है |

## कॉन्फ़िगरेशन

बिना कॉन्फ़िगरेशन के चलता है; `cordis.yml` में 5 वैकल्पिक कुंजियां (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) ओवरराइड की जा सकती हैं:

```yaml
- insert:
    - id: dsh-safety-brief-check
      name: dsh-safety-brief-check
      config:
        disabledRules: [SB-007]
        skipNotes: परियोजना सुरक्षा ब्रीफ़िंग दिशानिर्देशों के अनुसार
```

पूर्ण विवरण [docs/configuration.md](docs/configuration.md) में देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **ऑफ़लाइन व रीड-ओनली**: `network: false`, `writes: []`, `external: []`।
- **केवल नाम मिलान**: `SB-002` प्रॉक्सी या जाली हस्ताक्षर नहीं पहचान सकता।
- **केवल शाब्दिक जांच**: `SB-007` तकनीकी उपायों की पर्याप्तता नहीं आंकता।
- **प्रांतीय प्रीसेट नहीं**: कस्टम `rulesFile` से जोड़ें।

## संगतता

| आइटम | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` डिफ़ॉल्ट PTC मोड के लिए अनुकूलित) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| पैकेज मैनेजर | `pnpm@11.28.5` |
| रनटाइम | क्रॉस-प्लेटफ़ॉर्म शुद्ध ESM |

## विस्तार और उन्नत उपयोग

- **संस्थागत अनिवार्य फ़ील्ड**: `rules/safety-brief-check.yaml` कॉपी कर `SB-001` `requiredFields` भरें और `rulesFile` दें।
- **लक्षित जांच**: `only: ["SB-002", "SB-003", "SB-006"]` पास करें।

## FAQ

**केवल `SB-002` ही `error` स्तर क्यों है?**
केवल `SB-002` सीधे बाध्यकारी प्रशासनिक विनियम (स्टेट काउंसिल डिक्री 393 अनुच्छेद 27) से जुड़ा है।

**क्या कार्य आरंभ के बाद की ब्रीफ़िंग तिथि हमेशा उल्लंघन है?**
नहीं। मध्य-परियोजना पूरक ब्रीफ़िंग सामान्य है; `SB-003` केवल समीक्षा हेतु `warn` देता है।

**गलत `rulesFile` पथ पर डिफ़ॉल्ट नियम क्यों नहीं चलते?**
ताकि समीक्षक को गलतफ़हमी न हो कि कस्टम नियम लागू हुए हैं।

## इकोसिस्टम और अंतर-संचालन

यह केवल `safety_brief_check` टूल पंजीकृत करता है और `dsh-safety-ledger-check` के साथ काम करता है। पूरी सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

[Apache License 2.0](LICENSE) लाइसेंस के अंतर्गत।
