# Modelo de datos — Logística (núcleo)

Cerrado el 2026-12-16. Destilado del núcleo de la SPEC de logística de inovatech-erp.

## Decisiones

- Se adopta el núcleo: recolecciones, envíos, bultos, rutas de reparto, entrega con acuse, material del dentista y cadena de custodia.
- Se postergan: caja de efectivo, almacén de salida con celdas, alertas automáticas y modo offline/GPS.
- Eventos de custodia append-only.
- Nombres en español. RLS + FK compuesta en todo.

## Tablas

### recolecciones
- `id`, `laboratorio_id`
- `dentista_laboratorio_id`
- `fecha_programada`
- `estado` (`programada` | `en_ruta` | `recolectada` | `recibida` | `cancelada`)
- `mensajero_persona_id` (nullable)
- `numero_casos_esperado`, `numero_casos_recibido`
- `motivo` (para diferencias o cancelación)

### envios
- `id`, `laboratorio_id`
- `dentista_laboratorio_id`
- `estado` (`abierto` | `en_ruta` | `entregado` | `resguardo` | `cancelado`)
- `fecha_entrega_objetivo`

### bultos
- `id`, `envio_id`, `laboratorio_id`
- `codigo`, `peso`, `contenido`
- `estado` (`abierto` | `sellado` | `cargado` | `entregado` | `devuelto`)
- `sello` (nullable)

### rutas_reparto
- `id`, `laboratorio_id`
- `fecha`, `mensajero_persona_id`
- `estado` (`borrador` | `publicada` | `en_curso` | `cerrada` | `cancelada`)

### paradas_ruta
- `id`, `ruta_id`, `envio_id`, `laboratorio_id`
- `orden_parada`
- `estado` (`pendiente` | `entregada` | `devuelta`)

### eventos_custodia_bulto (append-only)
- `id`, `bulto_id`, `laboratorio_id`
- `evento` (`creado` | `sellado` | `cargado` | `entregado` | `devuelto` | …)
- `persona_laboratorio_id`
- `creado_en`

### material_dentista_resultados
- `id`, `envio_id`, `pieza_id` (referencia a material del dentista), `laboratorio_id`
- `resultado` (`regresa` | `va_en_el_trabajo`)
- `motivo_correccion` (nullable)

## Reglas

- No se puede cargar ni entregar si hay material del dentista sin resultado registrado.
- Entrega exige evidencia (foto) y nombre de quien recibe.
- Eventos de custodia solo se agregan.
- Preguntas de negocio (exigir sello, permitir entrega parcial, etc.) van a `PREGUNTAS-CLIENTE.md`.
- Cada configuración sin valor de fábrica necesita su fila en `LISTA-ARRANQUE.md`.

## Lo que no entra en el núcleo (olas posteriores)

- Caja de efectivo y conciliación con Finanzas.
- Almacén de salida con celdas y capacidad.
- Alertas automáticas y planificador.
- Modo offline, GPS o rastreo.
