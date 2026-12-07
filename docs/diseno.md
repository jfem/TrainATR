# TrainATR: diseño

Resumen del documento de diseño acordado con Jose (octubre de 2026). Fuente de verdad para las decisiones de producto.

## Decisiones cerradas

- Un solo usuario: Jose, atleta que se autoprograma.
- Todo local, sin servidor ni nube, sin API de pago. IA = **Claude Code** en modo no interactivo (`claude -p --output-format json`) lanzado desde el escritorio con la suscripción de Jose, detrás de una interfaz `AIProvider` (podría añadirse un adaptador API en el futuro).
- Monorepo TypeScript (pnpm). Escritorio **Electron**. Móvil **PWA** alojada en **GitHub Pages** (sin cuenta de Apple Developer).
- Motor de periodización determinista + Claude para elegir ejercicios, ajustar dentro de márgenes y explicar.
- Archivo semanal propio `.atrw`. Se pueden exportar sesiones saltadas o parciales; el atleta puede mover sesiones de día dentro de la semana.
- El móvil recibe solo la semana y el contexto mínimo (ritmos, 1RM estimados); el histórico completo vive en el escritorio (SQLite) y se consulta allí.
- ATR maestro alineado con la competición prioritaria; las demás disciplinas en mantenimiento durante T y R.
- Se empieza prescribiendo por RPE, con tests opcionales dentro de algunas sesiones.
- Bienestar solo con variables subjetivas (sueño, fatiga, dolor, ánimo, escala 1-5), sin dispositivos.
- Strava/Garmin: importación manual de `.fit`, `.gpx` o `.tcx` sueltos en el escritorio, vinculados a una sesión. Datos objetivos del archivo, subjetivos del móvil.
- Competiciones con prioridad A/B/C y margen mínimo; si no hay margen, aviso y se ofrece guardarla con una prioridad menor.
- Días de entrenamiento **no fijos**: antes de planificar cada semana el atleta marca qué días puede entrenar y cuánto tiempo tiene.
- El perfil incluye edad y peso.

## Flujo semanal

1. Escritorio: importar el `.atrw` con resultados (y actividades `.fit/.gpx/.tcx`).
2. El motor calcula el **marco** de la semana: bloque ATR, volúmenes, rangos de intensidad, días y duraciones disponibles, modo de prescripción por ejercicio.
3. Claude Code rellena el marco: sesiones, ejercicios, explicación general y razones de los cambios.
4. El motor valida (movimientos del catálogo y posibles con el material, volúmenes, intensidades, días). Si falla, reintenta con los errores, hasta 2 veces.
5. Jose revisa, puede pedir cambios en lenguaje natural y exporta el `.atrw` nuevo.
6. Móvil: importa la semana, registra cada día solo las métricas pedidas y el bienestar, y exporta el archivo con resultados (completo o parcial).

## Archivo `.atrw`

JSON versionado (`schemaVersion`), esquema en `packages/format/src/week.ts`. Lleva `programId`, `weekId`, `weekIndex`, `weekStart`, fase ATR, contexto (1RM estimados con confianza, ritmos), explicación, `plan` con `planHash`, `results` por sesión y `wellness` por día.

Modos de prescripción: `rpe`, `percent` (de un 1RM estimado, con RPE máximo opcional), `fixed` (kg, ritmo o tiempo) y `check`. Las métricas a registrar (`log`) las define cada módulo de disciplina.

En iPhone se importa desde Archivos o AirDrop y se exporta con la hoja de compartir (Web Share API).

## Motor

- Bloques por defecto: A 3-5 semanas, T 2-4, R 1-2. Sin competiciones A: ciclos A4 T3 R1. Con una A: uno o varios ciclos que terminan con la R en la semana de la competición.
- Carga interna = RPE de sesión × minutos. Subida semanal máxima ~10 %. Cumplimiento < 60 % → se repite el escalón. Varios días de bienestar malo → descarga. RPE real ±1,5 sobre el objetivo → se ajusta la carga del ejercicio.
- Confianza 0-1 por ejercicio/ritmo: < 0,4 → RPE; 0,4-0,75 → %; > 0,75 → fijo. Sube con series registradas recientes y coherentes, baja con el tiempo.
- 1RM estimado con carga, reps y RPE (Epley sobre reps + RIR). Ritmos de carrera con un modelo tipo VDOT a partir de marcas y actividades.

## Calendario de competiciones

| Prioridad | Efecto | Margen mínimo |
| --- | --- | --- |
| A | Reordena bloques: T y R completos de su disciplina, que pasa a ser prioritaria | 4 a 6 semanas según el bloque en curso |
| B | Semana de afinado dentro del bloque en curso | 2 semanas |
| C | Ajusta la carga de los días de alrededor; cuenta como sesión intensa | Ninguno |

El calendario marca las fechas que ya no se pueden preparar para cada prioridad. Dos A a menos de ~6 semanas → aviso para elegir cuál manda. Los cambios aplican desde la siguiente semana por planificar.

## Creación del programa (semana 0)

Flujo híbrido en el escritorio:
1. Texto libre ("cuéntame tu idea"), que Claude interpreta.
2. Formulario por bloques con lo que falte: atleta (edad, peso, experiencia, lesiones, marcas y RM con fecha y si son de memoria), disponibilidad, entorno y material (plantilla + ajuste), objetivos por disciplina, preferencias (ejercicios imprescindibles, formatos secundarios, transferencia), competiciones.
3. Repreguntas de Claude solo ante huecos o incoherencias.
4. Resumen editable que se guarda como **especificación del programa** (`ProgramSpec`), entrada fija del motor cada semana.

## Interfaces

| Pantalla | Escritorio | Móvil |
| --- | --- | --- |
| Inicio | Estado del programa y siguiente acción | Sesión de hoy y resto de la semana |
| Semana | Revisión, explicación, cambios en lenguaje natural, exportar | Lista de sesiones; mover de día arrastrando |
| Sesión | Detalle y resultados | Registro por bloque con valores por defecto de lo prescrito; "confirmar carga sugerida" en un toque; temporizador AMRAP/EMOM/For Time |
| Bienestar | Tendencias | 4 deslizadores diarios, en menos de 10 s |
| Calendario | Competiciones, fechas bloqueadas, bloques ATR | Solo lectura |
| Histórico | 1RM y confianza, ritmos, carga, cumplimiento | Contexto de la semana |
| Importar/exportar | `.atrw` y `.fit/.gpx/.tcx` | `.atrw` |

## Fases

1. Núcleo: formato, motor, catálogo, módulos. **Hecho.**
2. **Móvil (PWA):** importar semana, registrar resultados y bienestar, mover sesiones, exportar. Datos en IndexedDB (semana activa y anterior). Instalable y sin conexión.
3. Escritorio básico: importar resultados, SQLite (creada y migrada por la app), planificación con Claude Code, revisión y exportación.
4. Creación del programa asistida.
5. Calendario de competiciones con fechas bloqueadas.
6. Importación `.fit/.gpx/.tcx`.
7. Nuevos módulos (natación, ciclismo) y adaptador API si hace falta.
