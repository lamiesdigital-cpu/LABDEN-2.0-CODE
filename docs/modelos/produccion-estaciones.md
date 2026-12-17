# Modelo de datos — Producción por estaciones (PRO)

Cerrado el 2026-12-16. Basado en inovatech-erp, con recortes y correcciones.

## Decisiones

- Se usa el modelo de estaciones de inovatech-erp.
- **Sin destajo ni nómina dentro de PRO.** Solo registra quién hizo qué, en qué estación y cuándo. DES lo consumirá después.
- Eventos append-only (no se sobrescribe historia).
- Avance por trabajo (`trabajo_orden`), no por orden.
- Estaciones solo se desactivan, nunca se borran.
- Personas siempre vía `persona_laboratorio`.
- Regla temporal 1b: el trabajo pasa por todas las estaciones activas en orden de `secuencia`. Saltos y devoluciones manuales con permiso.
- Nombres en español.

## Reglas transversales

- Toda tabla con `laboratorio_id` + FK compuesta + RLS `ENABLE` + `FORCE`.
- Concurrencia controlada en el estado actual.
- Preguntas de negocio van a `PREGUNTAS-CLIENTE.md`.

## Tablas

### estaciones
- `id`, `laboratorio_id`
- `nombre` (único por laboratorio)
- `secuencia` (único entre activas; restricción DEFERRABLE)
- `activa`
- Si tiene trabajos activos → se rechaza la desactivación.

### asignaciones_estacion
- `id`, `estacion_id`, `laboratorio_id`
- `persona_laboratorio_id`
- Único `(laboratorio_id, estacion_id, persona_laboratorio_id)`

### eventos_estacion_trabajo (append-only)
- `id`, `trabajo_orden_id`, `estacion_id`, `laboratorio_id`
- `consecutivo` (por trabajo)
- `evento` (`entro` | `empezo` | `termino` | `devolvio`)
- `persona_que_hizo_id`
- `persona_que_registro_id`
- `estacion_destino_id` (obligatorio si devolvio)
- `motivo` (obligatorio si devolvio)
- `creado_en`

### estado_actual_estacion_trabajo
- `trabajo_orden_id`, `estacion_id`, `laboratorio_id`
- `estado` (`pendiente` | `en_curso` | `completada` | `devuelta`)
- `asignado_a` (debe estar asignado a esa estación)
- Se actualiza en la misma transacción que el evento, con `WHERE estado = esperado`.
- Prueba: el estado actual se puede reconstruir desde los eventos.

## Máquina de estados

- `pendiente` → `en_curso`
- `en_curso` → `completada`
- `en_curso` | `completada` → `devuelta`
- Al devolver, la estación destino vuelve a `pendiente`.

## Permisos

- `mover_trabajo_asignado`
- `mover_cualquier_trabajo_produccion`
- `administrar_estaciones`

## Otras reglas

- No se quita acceso a un técnico con trabajos activos asignados.
- Rol Producción solo ve lo suyo y sin precios.
- Bitácora registra avanzar, devolver y reasignar.
- Índice tablero: `(laboratorio_id, estacion_id, estado)`.
