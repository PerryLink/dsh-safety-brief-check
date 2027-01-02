# dsh-safety-brief-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local sin conexión y de solo lectura
<!-- /automd:compat -->

## Descripción general

`dsh-safety-brief-check` es un plugin de DeepSeek Harness para responsables de seguridad en obra, controladores documentales y supervisores que auditan registros de charlas técnicas de seguridad. Lee un registro plano en JSON o YAML, evalúa 7 reglas versionadas (`SB-001`–`SB-007`) y señala firmas faltantes o duplicadas, fechas invertidas entre charla e inicio de obra, oficios sin cubrir, metadatos faltantes, casillas de firma tripartita y términos clave de seguridad.

![Tarjeta de resultados dsh-safety-brief-check](docs/assets/dsh-safety-brief-check-tool-card-2026-12-13.png)

> **Aviso de jerarquía normativa y límites**: Solo `SB-002` (cada trabajador instruido figura en la lista de firmas sin duplicados) tiene nivel `error`, respaldado por el art. 27 del Decreto n.º 393 del Consejo de Estado. Las demás reglas se limitan a `warn` o `info`. JGJ 59-2011 cláusula 3.1.3 es recomendada (las antiguas cláusulas obligatorias 4.0.1 y 5.0.3 fueron derogadas por el Anuncio MOHURD n.º 164 de 2022); GB 50656-2011 no se cita intencionadamente y no se incluyen reglas provinciales pre-turno. Las firmas se verifican solo por nombre (no detecta firmas por terceros) y el contenido solo por términos literales.

## Inicio rápido

1. Instala el plugin:

   ```sh
   dsh plugin --profile <name> add dsh-safety-brief-check
   ```

2. Actívalo en tu profile:

   ```yaml
   - insert:
       - id: dsh-safety-brief-check
         name: dsh-safety-brief-check
   ```

3. Verifica la instalación y ejecuta la muestra incluida:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-brief-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-brief-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --json
   ```

   La muestra (`samples/quickstart/input/SB-001-unsafe.json`) devuelve `{"tool":"safety_brief_check","issueCount":2,"summary":{"error":0,"warn":2,"info":0},"skippedCount":5}`.

![Salida quickstart dsh-safety-brief-check](docs/assets/quickstart.png)

Desinstalación: `dsh plugin --profile <name> remove dsh-safety-brief-check`.

## Capacidades principales

- **Cobertura de firmas legales (`error`)**: `SB-002` verifica según el Decreto 393 art. 27 que todos los trabajadores instruidos firmen sin duplicados.
- **Cronología y oficios**: Comprueba fecha de charla vs. obra (`SB-003`) y cobertura de oficios activos (`SB-004`).
- **Encabezado, firma tripartita y contenido literal**: Verifica ubicación/instructor (`SB-005`), tres casillas de firma (`SB-006`), términos de riesgo/procedimiento/emergencia (`SB-007`) y campos institucionales opcionales (`SB-001`).
- **Resolución estricta de reglas**: Si `rulesFile` no existe lanza error explícito en lugar de usar silenciosamente las reglas por defecto.
- **Omisiones transparentes**: Columnas faltantes o reglas desactivadas se informan en `skipped`.

## Cómo funciona

![Diagrama de flujo dsh-safety-brief-check](docs/assets/dsh-safety-brief-check-flow-v5-light.svg)

`safety_brief_check` analiza el registro JSON/YAML en memoria, carga estrictamente `rules/safety-brief-check.yaml`, evalúa las 7 reglas y devuelve un informe Markdown y `reportJson` sin modificar el archivo origen.

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura sin comandos slash ni rutas web:

| Herramienta | Parámetros | Descripción |
|---|---|---|
| `safety_brief_check` | `file` / `material` (uno requerido), `rulesFile` (opcional), `only` (opcional) | Audita un registro de charla técnica de seguridad y devuelve hallazgos, omitidos y JSON |

## Configuración

Funciona sin configuración; en `cordis.yml` admite 5 claves opcionales (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-safety-brief-check
      name: dsh-safety-brief-check
      config:
        disabledRules: [SB-007]
        skipNotes: Según la guía de charlas de seguridad del proyecto
```

Consulta [docs/configuration.md](docs/configuration.md) para ver todas las claves y reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`.
- **Solo coincidencia de nombres**: `SB-002` no detecta firmas falsificadas o por terceros.
- **Solo palabras clave literales**: `SB-007` no evalúa la idoneidad técnica de las medidas.
- **Sin preajustes provinciales**: Añade campos propios vía `rulesFile`.

## Compatibilidad

| Elemento | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gestor de paquetes | `pnpm@11.28.5` |
| Entorno | ESM puro multiplataforma |

## Extensiones y uso avanzado

- **Campos institucionales**: Copia `rules/safety-brief-check.yaml`, completa `requiredFields` en `SB-001` y pásalo en `rulesFile`.
- **Auditoría dirigida**: Usa `only: ["SB-002", "SB-003", "SB-006"]`.

## FAQ

**¿Por qué solo `SB-002` es de nivel `error`?**
Porque solo `SB-002` corresponde directamente a un reglamento administrativo vinculante (Decreto 393 art. 27).

**¿Una charla posterior al inicio de obra es siempre infracción?**
No. Las charlas complementarias por cambios de proceso son normales; `SB-003` emite solo un `warn`.

**¿Por qué una ruta `rulesFile` inválida falla en lugar de usar la predeterminada?**
Para evitar que el revisor asuma erróneamente que se aplicó su archivo personalizado.

## Ecosistema e interoperabilidad

Registra únicamente `safety_brief_check` en `tools` y se combina con `dsh-safety-ledger-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licencia [Apache License 2.0](LICENSE).
