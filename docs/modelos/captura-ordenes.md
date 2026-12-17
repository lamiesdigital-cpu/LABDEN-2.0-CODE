# Modelo de datos — Captura de órdenes

Cerrado el 2026-12-16. Destilado de Web-LABDEN + decisiones de inovatech-erp.

## Decisiones

- Odontograma de Web-LABDEN.
- Trabajos de la orden al estilo inovatech-erp (Fija, Removible, Implante, Barras, etc.). Una orden puede tener N trabajos.
- No hay caso combinado.
- Colores: VITA classical y VITA 3D-Master siempre activas. Chromascop y Natural Die opcionales por laboratorio (configuración).
- Estados de Web-LABDEN: `borrador`, `pendiente`, `en_revision`, `en_proceso`, `terminada`, `entregada`, `cancelada`.
- Paciente en tabla aparte (`pacientes`), acceso restringido, fuera de logs.
- Precio calculado por servidor. Precio manual con permiso aparte. Flujo de precio congelado y entregada sin precio se mantiene.
- Urgencia: configuración sin valor de fábrica hasta confirmación del cliente.

## Reglas transversales

- Toda tabla hija lleva `laboratorio_id` + FK compuesta `(laboratorio_id, id_padre)`.
- RLS `ENABLE` + `FORCE` en todas.
- El filtro en código no basta; la base lo impone.

## Tablas

### ordenes
- `id`, `laboratorio_id`
- `dentista_laboratorio_id` (relación dentista-laboratorio)
- `paciente_id`
- `estado`
- `fecha_entrega`
- `precio_calculado`
- `precio_manual` (nullable)
- `precio_congelado_en`
- `version`

### trabajos_orden
- `id`, `orden_id`, `laboratorio_id`
- `tipo`, `secuencia`, `notas`

### piezas_trabajo
- `id`, `trabajo_orden_id`, `laboratorio_id`
- `numero_diente`, `ausente`, `tratamiento`, `material`
- `grupo_puente`, `tipo_pontico`

### colores_trabajo
- `id`, `trabajo_orden_id`, `laboratorio_id`
- `color_sustrato`, `color_trabajo`, `guia`, `sin_color`

### archivos_orden
- `id`, `orden_id`, `laboratorio_id`
- `tipo`, `ruta_almacenamiento`, `tamano_bytes`, `mime`

### historial_orden
- `id`, `orden_id`, `laboratorio_id`
- `cambiado_por`, `cambios` (jsonb), `creado_en`

### pruebas_orden
- `id`, `orden_id`, `laboratorio_id`
- `estado` (pendiente | completada | requiere_ajuste | enviada)
- `notas`

### pacientes
- Acceso restringido. Datos de salud.

## Configuración por laboratorio

- Guías de color opcionales (Chromascop, Natural Die).
- Folio personalizado.
- Urgencia (sin valor de fábrica).
