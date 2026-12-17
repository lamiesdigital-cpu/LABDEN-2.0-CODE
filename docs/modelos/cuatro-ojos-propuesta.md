# Propuesta detallada — Lógica de cuatro ojos

Propuesta del 2026-12-16. **No es una decisión cerrada.** Riesgo alto (toca permisos y dinero).

## Catálogo

### acciones_cuatro_ojos (global, sin laboratorio_id)

| Columna | Nota |
|---------|------|
| codigo (llave primaria) | Mismo formato que permisos: `^[a-z][a-z0-9_]*$` |
| modulo, descripcion | |
| permiso_codigo | El permiso de la acción. Quien autoriza también debe tenerlo. |
| exige_reconfirmacion | Si quien autoriza debe usar un sello (GEN-039) |
| configurable | false solo para `apagar_cuatro_ojos`, que siempre se exige |

UNIQUE (codigo, configurable), con el mismo truco que `permisos.asignable_a_rol`.

**Catálogo inicial propuesto**: `reversar_pago`, `otorgar_bonificacion`, `registrar_cargo_manual`, `cambiar_precio_orden` y `apagar_cuatro_ojos` (fija).  
**Pregunta**: ¿cuáles confirma el cliente?

## Regla por laboratorio

### reglas_cuatro_ojos
- `laboratorio_id`, `accion_codigo`, `activa` (null, true o false), `revision`, `actualizado_por`, `actualizado_en`
- Llave primaria `(laboratorio_id, accion_codigo)`
- Llave foránea `(accion_codigo, configurable)` hacia el catálogo, con CHECK (configurable): ninguna fila puede apagar `apagar_cuatro_ojos`.
- `null` quiere decir no decidido. Es la fila #3 del arranque, «en silencio»: no se exige.

| Cambio | Qué exige |
|--------|-----------|
| null → true | Permiso `administrar_cuatro_ojos`, y al menos 2 personas activas con el permiso de la acción. Si no hay dos, se rechaza. |
| true → false, o → null | Una solicitud de `apagar_cuatro_ojos`, aprobada por otra persona con `administrar_cuatro_ojos` y reconfirmación |
| false → true | Igual que la primera fila |

Todo cambio deja bitácora con el valor anterior y el nuevo, y avisa a los titulares del permiso protegido.

## Solicitudes y resoluciones

### solicitudes_cuatro_ojos
Solo se agregan filas.
- `laboratorio_id`, `id`, `accion_codigo`, `iniciado_por` (persona_laboratorio), `creada_en`, `vence_en`, `revision_regla` (la de la regla al pedir)
- UNIQUE `(laboratorio_id, id, iniciado_por)`, para que la resolución pueda comparar a las dos personas

Un detalle con tipo por acción, que guarda qué se pide con llaves reales:
- `solicitud_reverso_pago`: solicitud_id, pago_id, motivo
- `solicitud_bonificacion`: solicitud_id, cargo_id, importe, motivo
- `solicitud_apagar_regla`: solicitud_id, accion_objetivo
- Y así con las demás

### resoluciones_cuatro_ojos
Solo se agregan filas.
- `laboratorio_id`, `solicitud_id` (llave primaria: se resuelve una sola vez), `iniciado_por` (copiado), `resultado`, `resuelta_por`, `sello_reconfirmacion_id`, `motivo`, `creada_en`
- Llave foránea `(laboratorio_id, solicitud_id, iniciado_por)` hacia la solicitud: la copia de `iniciado_por` no se puede falsear
- CHECK por resultado:
  - aprobada, rechazada → `resuelta_por IS NOT NULL AND resuelta_por <> iniciado_por`
  - cancelada → `resuelta_por = iniciado_por`
  - vencida → `resuelta_por IS NULL`

Una solicitud está pendiente cuando no tiene resolución y `vence_en > now()`.

La acción ejecutada apunta a su solicitud. `reversos_pago`, `bonificaciones` y demás llevan `solicitud_id`, nulo cuando la regla no aplica, con UNIQUE `(laboratorio_id, solicitud_id)`: una solicitud se ejecuta una sola vez.

## Flujo

1. A inicia. La función de la acción lee la regla con bloqueo (`FOR SHARE`).
   - Si no está activa: ejecuta directo, sin solicitud.
   - Si está activa: crea la solicitud y su detalle. No se escribe nada de dinero.
   - Solo puede haber una solicitud pendiente por objeto (ej. por pago); la función lo revisa con el objeto bloqueado.
2. Se avisa a las personas que pueden aprobar (NOT).
3. B aprueba desde su propia sesión. En una sola transacción:
   - comprueba que B tiene el permiso de la acción, está activo, no es A y no es el operador;
   - si la acción lo exige, consume el sello de B con destino = solicitud_id;
   - bloquea el objeto y vuelve a validar (el pago sigue sin reversar, el saldo alcanza);
   - inserta la resolución aprobada;
   - inserta la fila de dinero con los datos de la solicitud, nunca con datos que manda B, con `registrado_por = A` y `autorizado_por = B`;
   - escribe la bitácora.
   Si algo falla, se deshace todo y la solicitud sigue pendiente.
4. B rechaza con motivo; A cancela la suya; si nadie resuelve, la solicitud vence. El vencimiento se anota cuando alguien la consulta o en una tarea periódica.
5. Si apagan la regla mientras una solicitud está abierta, la solicitud se sigue exigiendo: manda la regla de cuando se pidió.

## Lo que impone la base

- Permisos del rol de la app: solo INSERT y SELECT en solicitudes, detalles y resoluciones. UPDATE solo sobre `reglas_cuatro_ojos`, con su revision comparada.
- Funciones de escritura:
  - son SECURITY INVOKER y fijan su `search_path`;
  - con la regla activa, la acción de dinero se rechaza sin `solicitud_id` aprobada de la misma acción y el mismo objeto.
- Cambiar la regla y ejecutar no se cruzan: el cambio de regla toma `FOR UPDATE` y la ejecución `FOR SHARE`.
- RLS: en todas las tablas, con llaves compuestas.

## Permisos

- `administrar_cuatro_ojos`: activar reglas, pedir y aprobar que se apaguen. Pide segundo factor.
- Aprobar una acción exige su mismo permiso (por ejemplo `reversar_pago`). Como esos permisos ya mueven dinero, ya piden segundo factor (GEN-038).
- Nunca autorizan:
  - el operador, tampoco en modo acompañamiento;
  - una persona suspendida;
  - la misma persona, aunque haya pasado su segundo factor hace poco: el segundo factor prueba quién eres, no que sean dos.

## Pruebas (contra Postgres real)

- A no puede aprobar lo suyo, ni por la función ni con un INSERT directo (lo rechaza el CHECK).
- Con la regla activa, la acción sin solicitud aprobada se rechaza.
- Una solicitud no se ejecuta dos veces ni se aplica a otro objeto.
- Mientras está pendiente, no cambia ningún saldo.
- Si el objeto cambió (el pago ya estaba reversado), la aprobación se rechaza.
- Apagar la regla y ejecutar a la vez: se serializan.
- Una sola persona no puede apagar la regla y luego hacer la acción sola.
- Activar la regla con una sola persona elegible se rechaza.
- Otro laboratorio recibe 404; UPDATE y DELETE se rechazan.

## Preguntas abiertas

1. ¿Cuánto tarda en vencer una solicitud? ¿Igual para todas las acciones?
2. ¿Qué pasa con las solicitudes pendientes si la última persona elegible se va o la suspenden?
3. ¿A puede volver a pedir algo que le rechazaron? ¿Con límite?
4. ¿Quien aprueba necesita el mismo permiso que la acción, o un permiso aparte de «autorizar»?
5. ¿Qué acciones confirma el cliente para el catálogo inicial?

Esto toca permisos y dinero: es riesgo alto. Antes de construir se requiere revisión.
