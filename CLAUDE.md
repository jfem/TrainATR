# TrainATR: guía para Claude Code

Lee `docs/diseno.md` antes de cualquier cambio de arquitectura o de lógica: recoge el diseño acordado con Jose y las decisiones cerradas.

## Cómo trabajar con Jose

- Responde en español. Jose es desarrollador web.
- **Antes de implementar algo nuevo o tomar una decisión de diseño, coméntala con él y espera su visto bueno.** Propón una recomendación en vez de una lista de opciones.
- No cambies decisiones cerradas (sección "Decisiones cerradas" de `docs/diseno.md`) sin preguntarle.
- Trabajo en ramas y PR hacia `main`; nada directo a `main`.

## Proyecto

Programación deportiva ATR multidisciplina para un único atleta que se autoprograma. Sin servidor ni nube: escritorio Electron (planifica con Claude Code en local) + PWA en el iPhone (registra resultados), conectados por un archivo semanal `.atrw`.

## Estructura y estado

| Carpeta | Qué es | Estado |
| --- | --- | --- |
| `packages/format` | Esquemas Zod de `.atrw` y de la especificación del programa, `planHash`, lectura/escritura | Hecho (fase 1) |
| `packages/engine` | Motor determinista: bloques ATR, márgenes de competición, 1RM, VDOT/ritmos, confianza, carga semanal | Hecho (fase 1) |
| `packages/catalog` | Catálogo de movimientos y plantillas de material | Hecho (fase 1) |
| `packages/disciplines` | Módulos de fuerza, halterofilia, carrera, metcon | Hecho (fase 1) |
| `apps/mobile` | PWA de registro (React + Vite, GitHub Pages) | **Fase 2: siguiente** |
| `apps/desktop` | Electron + React + SQLite + Claude Code | Fase 3 |

## Comandos

```bash
pnpm install
pnpm test        # Vitest
pnpm typecheck   # TypeScript estricto
```

Node 22, pnpm 10. Los paquetes exportan TypeScript directamente (`src/index.ts`); las apps lo empaquetan con Vite.

## Reglas de código

- **El motor decide los números, Claude decide el contenido.** Cálculos (fases, cargas, ritmos, márgenes) van en `packages/engine`, deterministas y con tests. La IA nunca inventa cifras; el motor valida su salida.
- Todo lo que cruza entre escritorio y móvil se define en `packages/format` y se valida con Zod.
- El móvil nunca modifica `plan` (lo protege `planHash`); solo escribe `results`, `wellness` y `actualDate`.
- Umbrales del motor como constantes `DEFAULT_*` configurables, no números sueltos.
- Fechas como ISO `AAAA-MM-DD` en UTC (`packages/engine/src/dates.ts`).
- Datos reales del atleta nunca en el repositorio (`*.atrw`, `*.sqlite` en `.gitignore`).
- Cada cambio de lógica con su test.
