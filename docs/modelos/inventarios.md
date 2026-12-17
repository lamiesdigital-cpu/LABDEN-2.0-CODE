# Modelo de datos — Inventarios (núcleo)

Cerrado el 2026-12-16. Destilado del núcleo de la SPEC de inventarios de inovatech-erp.

## Decisiones

- Se adopta el núcleo: libro mayor, artículos, lotes, un solo almacén, consumo contra trabajo, reservas, mermas, conteos cíclicos y carga inicial.
- Se postergan: custodia detallada + evaluación de Calidad, recall completo y abastecimiento completo (solicitudes, OC, recepción).
- Todo cambio de existencia es un movimiento del libro mayor. El saldo se deriva o se mantiene en la misma transacción.
- Un solo almacén (“Bodega”). Sin traspasos.
- Cantidades en `numeric`, nunca flotante.
- Nombres en español. RLS + FK compuesta en todo.

## Tablas

### articulos
- `id`, `laboratorio_id`
- `codigo`, `nombre`, `categoria_id`, `unidad`, `activo`
- `costo_referencia` (nullable)

### lotes
- `id`, `articulo_id`, `laboratorio_id`
- `codigo_lote`, `caducidad` (o infinity), `ubicacion`
- `estado` (`disponible` | `retenido` | `en_revision`)

### movimientos_inventario (append-only, libro mayor)
- `id`, `laboratorio_id`
- `articulo_id`, `lote_id`, `almacen_id` (siempre el único)
- `tipo` (`entrada` | `salida` | `ajuste` | `merma` | `carga_inicial`)
- `cantidad` (numeric)
- `costo_unitario` (nullable)
- `trabajo_orden_id` (nullable)
- `persona_laboratorio_id`
- `motivo` (nullable)
- `creado_en`
- `clave_operacion` (idempotencia)

### saldos_inventario
- `articulo_id`, `lote_id`, `laboratorio_id`
- `cantidad`
- Se actualiza en la misma transacción que el movimiento, con bloqueo de claves.

### reservas
- `id`, `trabajo_orden_id`, `articulo_id`, `laboratorio_id`
- `cantidad_reservada`, `cantidad_consumida`
- `estado` (`abierta` | `cancelada`)

### motivos_merma
- `id`, `laboratorio_id`, `nombre`, `activo`

## Reglas

- Consumo valida existencia y reserva. Exceso exige motivo.
- Conteos generan movimientos de ajuste. Aprobación de otra persona.
- Carga inicial: CSV todo-o-nada, con lote y caducidad.
- Preguntas de negocio (método de costeo, políticas de aprobación, etc.) van a `PREGUNTAS-CLIENTE.md`.
- Cada configuración sin valor de fábrica necesita su fila en `LISTA-ARRANQUE.md`.

## Lo que no entra en el núcleo (olas posteriores)

- Custodia de material entregado a producción + evaluación de Calidad.
- Recall de lote.
- Abastecimiento completo (reorden, proveedores, solicitudes, cotizaciones, órdenes de compra, recepción).
