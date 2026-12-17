# Propuesta de modelo de datos — Finanzas (CxC + Caja)

Propuesta del 2026-12-16. **No es una decisión cerrada.** Toda regla de negocio está marcada como pregunta.

## Ideas de diseño

- Todo lo que mueve dinero se registra como un movimiento nuevo y nunca se edita ni se borra.
- Los saldos siempre se calculan.
- Se le cobra al **cliente del laboratorio**, no al dentista.
- Los documentos no son fiscales: el CFDI sigue pendiente de decisión.
- La base impone las reglas, no solo el código.

## Reglas transversales

- Todas las tablas en el esquema del laboratorio, con `laboratorio_id`.
- Llave primaria `(laboratorio_id, id)`.
- RLS `ENABLE` + `FORCE`.
- Llaves foráneas compuestas.
- Las personas siempre se referencian por `persona_laboratorio (laboratorio_id, id)`.
- Importes `numeric(14,2)`.

## Tablas

### cargos
Lo que el cliente debe.

| Columna | Nota |
|---------|------|
| laboratorio_id, id | PK |
| cliente_id | Llave compuesta hacia clientes (CLI, por construir) |
| folio | Único por laboratorio (ver contadores_folio) |
| origen | orden \| manual (este último sustituye a la «nota de cargo») |
| orden_id | Obligatorio si el origen es orden, nulo si es manual. UNIQUE (laboratorio_id, orden_id): una orden se cobra una sola vez. |
| concepto | Texto; obligatorio si es manual |
| importe | CHECK > 0 |
| fecha_emision, fecha_vencimiento | date en la zona horaria del laboratorio; el vencimiento se congela al emitir |
| registrado_por, creado_en | |

UNIQUE (laboratorio_id, cliente_id, id) sirve de destino a las llaves que exigen el mismo cliente.

### pagos
Lo que el cliente entregó.

| Columna | Nota |
|---------|------|
| laboratorio_id, id, cliente_id, folio | Igual que en cargos |
| metodo | Por decidir: valores fijos o catálogo del laboratorio |
| referencia | Obligatoria según el método (CHECK o regla del catálogo) |
| importe | CHECK > 0 |
| fecha_recibido | date |
| turno_caja_id | Obligatorio si es efectivo, nulo si no |
| registrado_por, creado_en | |

Sin columna estado. «Aplicado», «parcial» y «sin aplicar» se calculan. «Reversado» es la existencia de su fila en reversos_pago.

### aplicaciones
Qué parte de qué pago paga qué cargo.

| Columna | Nota |
|---------|------|
| laboratorio_id, id, cliente_id | |
| pago_id, cargo_id | Llaves (laboratorio_id, cliente_id, pago_id) y (laboratorio_id, cliente_id, cargo_id): no se puede cruzar el pago de un cliente con el cargo de otro |
| importe | Positivo al aplicar, negativo solo al revertir |
| aplicacion_revertida_id | Nula al aplicar; obligatoria si el importe es negativo. UNIQUE: una aplicación se revierte una sola vez. |
| registrado_por, creado_en | |

CHECK ((importe > 0 AND aplicacion_revertida_id IS NULL) OR (importe < 0 AND aplicacion_revertida_id IS NOT NULL)). Que el importe sea exactamente el negativo del original lo revisa la función de escritura.

### reversos_pago
Anular un pago completo.

- laboratorio_id, pago_id (llave primaria: un reverso por pago)
- motivo, registrado_por, autorizado_por, creado_en

En la misma transacción se revierten todas sus aplicaciones. Si se piden cuatro ojos, CHECK (autorizado_por <> registrado_por).

### bonificaciones
Bajar lo que se debe sin que entre dinero. Sustituye a la «nota de crédito»; el nombre se escogió para que no suene fiscal.

- laboratorio_id, id, cliente_id, cargo_id (llave con el mismo cliente)
- importe > 0, motivo, registrado_por, autorizado_por, creado_en

Así se manejan la orden cancelada, la bonificación comercial y la deuda incobrable, cada una con su motivo.

### Caja (solo efectivo)

**cajas**
- laboratorio_id, id, nombre, activa
- Las cajas nunca se borran.

**turnos_caja**
- laboratorio_id, id, caja_id, abierto_por, abierto_en, fondo_inicial
- Un índice único parcial asegura un solo turno abierto por caja.

**cierres_turno**
- laboratorio_id, turno_id (llave primaria), efectivo_contado, cerrado_por, cerrado_en
- El esperado y la diferencia se calculan.

El cierre es una fila aparte para que turnos_caja también solo reciba filas nuevas. Un pago en efectivo exige un turno abierto.

### contadores_folio
- laboratorio_id, tipo (cargo | pago), siguiente
- Se reserva con UPDATE … RETURNING dentro de la misma transacción, así que dos capturas a la vez no chocan.
- Si se permiten huecos o no, lo decide el cliente.

## Vistas de saldo (security_invoker = true)

- Saldo de un cargo: importe − aplicaciones − bonificaciones.
- Saldo a favor de un pago: importe − aplicaciones, o 0 si está reversado.
- Saldo del cliente: suma de los saldos de sus cargos − su saldo a favor.

La antigüedad de saldos se calcula sobre estas vistas en REP; en la base no se guarda nada.

## Reglas que impone la base

1. Solo se agregan filas. El rol de la app tiene INSERT y SELECT sobre todas estas tablas; UPDATE y DELETE se le revocan. La única excepción es contadores_folio.
2. No se aplica de más. Toda escritura pasa por funciones (SECURITY INVOKER, con search_path fijo) que, en una sola transacción:
   - bloquean el cargo y el pago con FOR UPDATE, siempre en el mismo orden para no trabarse;
   - revisan que las aplicaciones del pago no pasen de su importe;
   - revisan que las aplicaciones más las bonificaciones del cargo no pasen del importe del cargo;
   - rechazan pagos reversados.
3. El importe lo decide el servidor: el de un cargo de orden sale del precio congelado de la orden, nunca del navegador.
4. Bitácora: cada cargo manual, pago, aplicación, reverso, bonificación y apertura o cierre de caja deja su fila.
5. Pruebas contra Postgres real:
   - dos aplicaciones simultáneas que juntas rebasan el saldo: una de ellas se rechaza;
   - otro laboratorio recibe 404;
   - el pago de un cliente no se aplica al cargo de otro;
   - UPDATE y DELETE se rechazan;
   - los casos dorados de saldos.

## Permisos (propuesta)

| Código | Segundo factor (GEN-038) |
|--------|--------------------------|
| ver_saldos | sí |
| registrar_pagos (incluye aplicarlos) | sí |
| reversar_pagos | sí |
| registrar_cargos_manuales | sí |
| otorgar_bonificaciones | sí |
| operar_caja (abrir, cobrar, cerrar) | sí |

El dentista y el administrador de clínica ven sus cargos y pagos sin notas ni motivos internos (GEN-022, GEN-024, GEN-025).

## Fuera del núcleo

- Gestión de cobranza (casos, promesas)
- Antigüedad de saldos y reportes (REP)
- CFDI (FAC)
- Intereses moratorios
- Devolución de saldo a favor
- Aplicación automática
- Cuentas por pagar (PAG)

## Preguntas abiertas

1. ¿En qué momento nace el cargo de una orden: al aprobarla, al terminarla o al entregarla? ¿Qué pasa con las órdenes entregadas sin precio?
2. ¿Qué métodos de pago hay y cuáles exigen referencia?
3. ¿Los folios pueden tener huecos?
4. ¿En qué operaciones se exige que autorice otra persona (cuatro ojos): reverso, bonificación, cargo manual?
5. ¿El saldo a favor se devuelve o solo se aplica?
6. ¿La aplicación de los pagos es manual, o automática a lo más viejo primero?
7. ¿Solo pesos mexicanos?
8. ¿Qué diferencia de caja se tolera?
9. Web-LABDEN permite borrar pagos y aquí solo se reversan. ¿Prevalece el reverso?

Lo de clientes y días de crédito lo resuelve la SPEC de CLI.
