# dsh-safety-brief-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Português](README-pt.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,262** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-safety-brief-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-safety-brief-check` es un plugin de DeepSeek Harness para técnicos de seguridad en obra, controladores documentales y supervisores que auditan registros de inducción técnica de seguridad. Lee un registro plano en JSON o YAML, evalúa 7 reglas versionadas (`SB-001` a `SB-007`) y detecta firmas faltantes, inversiones cronológicas entre la fecha de inducción y la fecha de obra, oficios sin cubrir, metadatos ausentes del lugar o instructor, casillas de firma tripartita faltantes y términos de seguridad omitidos.

![dsh-safety-brief-check tool result card](docs/assets/dsh-safety-brief-check-tool-card-2026-12-13.png)

> **Aviso sobre jerarquía normativa y límites**: Solo `SB-002` (cada trabajador instruido aparece en la lista de firmas sin duplicados) tiene severidad `error`, basada directamente en el artículo 27 del Reglamento de Gestión de Seguridad en la Construcción (Decreto n.º 393 del Consejo de Estado). El resto de reglas se limitan a `warn` o `info`. La cláusula 3.1.3 de JGJ 59-2011 es una cláusula de inspección recomendada (las antiguas cláusulas obligatorias 4.0.1 y 5.0.3 fueron derogadas por el Anuncio MOHURD n.º 164 de 2022), y GB 50656-2011 se omite deliberadamente porque la cláusula 10.0.6 perdió carácter obligatorio bajo el mismo anuncio y el texto previo al turno solo figuraba en notas explicativas. La Ley de Seguridad Laboral (119 artículos) no exige inducción previa al turno, y las normas provinciales previas al turno no están codificadas de forma fija. La comprobación de firmas solo compara nombres y no detecta suplantación; la comprobación de contenido busca términos literales y no evalúa suficiencia técnica.

## Inicio rápido

1. Instala el plugin:

   ```sh
   dsh plugin --profile <name> add dsh-safety-brief-check
   ```

2. Habilítalo en tu perfil (usa por defecto el conjunto de reglas incluido):

   ```yaml
   - insert:
       - id: dsh-safety-brief-check
         name: dsh-safety-brief-check
   ```

3. Verifica la instalación y ejecuta la muestra incluida:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-safety-brief-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --json
   ```

   Al ejecutar la muestra (`samples/quickstart/input/SB-001-unsafe.json`) devuelve `{"tool":"safety_brief_check","issueCount":2,"summary":{"error":0,"warn":2,"info":0},"skippedCount":5}`.

![dsh-safety-brief-check quickstart output](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-safety-brief-check`.

## Capacidades principales

- **Cobertura legal de firmas (`error`)**: Verifica bajo el artículo 27 del Decreto n.º 393 del Consejo de Estado que cada trabajador instruido figure en la lista de firmas sin duplicados (`SB-002`).
- **Cronología y cobertura de oficios**: Comprueba que la fecha de inducción no sea posterior a la de obra (`SB-003`; las inducciones complementarias a mitad de obra son normales y deben anotarse) y que los oficios instruidos cubran los oficios activos (`SB-004`, omitida cuando se omite la lista real).
- **Cabecera y contenido literal**: Verifica el lugar de trabajo y el instructor (`SB-005`), las tres casillas de firma para instructor, receptor y oficial de seguridad (`SB-006`), la presencia literal de términos de riesgo, procedimiento y emergencia (`SB-007`), además de campos institucionales opcionales (`SB-001`, vacía y omitida por defecto).
- **Resolución estricta de reglas**: Lanza un error si el `rulesFile` configurado no existe en lugar de recurrir silenciosamente a las reglas por defecto.
- **Informe explícito de omisiones**: Las columnas faltantes, campos institucionales sin configurar o reglas deshabilitadas se enumeran en `skipped` con motivos explícitos.

## Cómo funciona

![dsh-safety-brief-check flow diagram](docs/assets/dsh-safety-brief-check-flow-v5-light.svg)

`safety_brief_check` analiza en memoria un registro JSON o YAML plano, carga estrictamente `rules/safety-brief-check.yaml`, evalúa las 7 reglas y devuelve un informe en Markdown junto con `reportJson` estructurado sin modificar el archivo de entrada.

## Comandos, herramientas e interfaz

Este plugin registra 1 herramienta de solo lectura y no añade comandos de barra, subcomandos CLI ni rutas web:

| Herramienta | Parámetros | Descripción |
|---|---|---|
| `safety_brief_check` | `file` / `material` (uno obligatorio), `rulesFile` (opcional), `only` (opcional) | Audita un registro de inducción técnica de seguridad y devuelve hallazgos, reglas omitidas y JSON estructurado |

## Configuración

Funciona listo para usar con 5 claves opcionales en `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-safety-brief-check
      name: dsh-safety-brief-check
      config:
        disabledRules: [SB-007]
        skipNotes: Following project safety briefing guidelines
```

Consulta [docs/configuration.md](docs/configuration.md) para ver todas las claves de configuración, campos de entrada y las 7 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: Declara `network: false`, `writes: []`, `external: []`; nunca hace peticiones de red, llama a modelos externos ni modifica archivos fuente.
- **Solo comparación de nombres**: `SB-002` comprueba listas de nombres y no puede detectar firmas falsificadas o delegadas.
- **Solo palabras clave literales**: `SB-007` comprueba únicamente términos literales de riesgo/procedimiento/emergencia y no juzga si las medidas cubren los peligros reales de la obra.
- **Sin preajustes provinciales previos al turno**: Añade campos obligatorios locales o corporativos mediante un `rulesFile` personalizado.

## Compatibilidad

| Elemento | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Gestor de paquetes | `pnpm@11.7.0` |
| Entorno de ejecución | ESM puro multiplataforma, sin enlaces nativos |

## Extensiones y uso avanzado

- **Habilitar campos institucionales obligatorios**: Copia `rules/safety-brief-check.yaml`, rellena `requiredFields` de `SB-001` y apunta `rulesFile` a tu archivo personalizado.
- **Comprobación dirigida de firmas y fechas**: Pasa `only: ["SB-002", "SB-003", "SB-006"]` para centrarte en firmas y cronología.

## Preguntas frecuentes

**¿Por qué `SB-002` es la única regla de nivel `error`?**  
Solo `SB-002` corresponde directamente a una norma administrativa vinculante (artículo 27 del Decreto n.º 393 del Consejo de Estado). Todas las demás reglas derivan de normas recomendadas o principios generales y se limitan a `warn` o `info`.

**¿Una fecha de inducción posterior al inicio de obra es siempre una infracción?**  
No. Las inducciones complementarias a mitad de obra por cambios de proceso o nuevas tareas son normales; `SB-003` emite `warn` para que el revisor verifique que el registro documente el contexto.

**¿Por qué una ruta inválida en `rulesFile` lanza un error en lugar de usar los valores por defecto?**  
La resolución estricta evita que los revisores asuman que se ejecutó un conjunto personalizado cuando la ruta estaba mal configurada.

## Ecosistema e interoperabilidad

`dsh-safety-brief-check` solo inyecta `tools`, registra una única herramienta (`safety_brief_check`) y no añade claves de servicio, espacios de UI ni oyentes de eventos. Consulta [docs/family.md](docs/family.md) para ver el catálogo completo de la familia PerryLink.

## Desarrollo y licencia

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Bajo licencia [Apache License 2.0](LICENSE).

<!-- automd:footer -->
