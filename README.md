# TrainATR

Programación deportiva en formato **ATR** (Acumulación, Transformación, Realización) para varias disciplinas a la vez. Pensada para un atleta que se autoprograma, sin servidor ni nube:

- **Escritorio (Electron):** importa los resultados de la semana, el motor y Claude Code planifican la siguiente y explican por qué, y se exporta el archivo de la semana.
- **Móvil (PWA en GitHub Pages):** importa la semana, registra resultados y bienestar cada día, y devuelve el archivo.
- **Archivo `.atrw`:** JSON versionado que hace el viaje de ida y vuelta entre ambos.

El diseño completo está en el documento de diseño del proyecto.

## Estructura

Un único repositorio (monorepo pnpm) con el núcleo compartido entre las dos apps:

| Carpeta | Contenido | Estado |
| --- | --- | --- |
| `packages/format` | Esquemas (Zod) del archivo `.atrw` y de la especificación del programa, `planHash`, lectura y escritura | Fase 1 |
| `packages/engine` | Motor determinista: plan de bloques ATR, margen de competiciones, 1RM estimado, VDOT y ritmos, confianza y modo de prescripción, carga semanal | Fase 1 |
| `packages/catalog` | Catálogo de movimientos con patrón, material, métricas y transferencia; plantillas de material | Fase 1 |
| `packages/disciplines` | Módulos de disciplina: fuerza, halterofilia, carrera, metcon | Fase 1 |
| `apps/mobile` | PWA de registro | Fase 2 |
| `apps/desktop` | App Electron de planificación | Fase 3 |

## Desarrollo

Requisitos: Node 22 y pnpm 10 (`corepack enable`).

```bash
pnpm install
pnpm test        # Vitest
pnpm typecheck   # TypeScript estricto
```

Los paquetes exportan su código TypeScript directamente (`src/index.ts`); las apps lo empaquetarán con Vite.

## Principios

- **El motor decide los números, Claude decide el contenido.** Todo lo que es cálculo (fases, cargas, ritmos, márgenes) es código determinista y testeado; Claude elige ejercicios dentro de esos márgenes y redacta la explicación, y el motor valida su respuesta.
- **Umbrales configurables.** Los valores por defecto (`DEFAULT_ATR_RULES`, `DEFAULT_LOAD_RULES`, `DEFAULT_CONFIDENCE`, `DEFAULT_MODE_THRESHOLDS`, `PACE_ZONES`) son un punto de partida para ajustar con semanas reales.
- **Los datos del atleta nunca van al repositorio** (`*.atrw` y `*.sqlite` están en `.gitignore`).
