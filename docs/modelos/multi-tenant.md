# Modelo de datos multi-tenant

Cerrado el 2026-12-16. Basado en las reglas GEN, ADR-0002 y el diseño propuesto.

## Reglas transversales

- Toda tabla de datos de laboratorio lleva `laboratorio_id`.
- Tablas marcadas con candado usan PK compuesta `(laboratorio_id, id)` y FK compuestas.
- RLS `ENABLE` + `FORCE` en todas las tablas de laboratorio.
- Las personas se referencian siempre vía la relación dentro del laboratorio, nunca la cuenta global.

## Cuentas y autenticación

### cuentas
La persona: una sola cuenta aunque trabaje con varios laboratorios (GEN-006).

| Columna | Tipo / Notas |
|---------|--------------|
| id | PK |
| correo | único, normalizado |
| nombre | |
| activa | |
| creada_en | |
| factor_reiniciado_en | |
| protegido_suspendido_en | |
| ultimo_factor_pasado_en | |

### credenciales
Contraseña (solo el hash).

| Columna | Tipo / Notas |
|---------|--------------|
| persona_id | |
| hash | |
| origen | |
| actualizada_en | |

### operadores
Operadores de la plataforma.

| Columna | Tipo / Notas |
|---------|--------------|
| persona_id | |
| creado_en | |

### bitacora_cuentas
Eventos de la cuenta fuera de un laboratorio.

| Columna | Tipo / Notas |
|---------|--------------|
| id | |
| persona_id | |
| creada_en | |
| evento | |

### eventos_cuenta
Catálogo de esos eventos.

| Columna | Tipo / Notas |
|---------|--------------|
| codigo | |
| descripcion | |

## Laboratorio y personas

### laboratorios
El tenant.

| Columna | Tipo / Notas |
|---------|--------------|
| id | |
| nombre | |
| zona_horaria | |
| limite_sin_uso | |
| limite_maximo | |
| creado_en | |
| creado_por | |

### persona_laboratorio 🔒
La relación de una persona con un laboratorio.

| Columna | Tipo / Notas |
|---------|--------------|
| laboratorio_id | PK compuesta |
| id | PK compuesta |
| persona_id | |
| tipo | personal / portal |
| estado | activa / suspendida / baja |
| nombre | |
| contacto_trabajo | |

### invitaciones 🔒
Invitaciones de un solo uso (GEN-031).

| Columna | Tipo / Notas |
|---------|--------------|
| laboratorio_id | PK compuesta |
| id | PK compuesta |
| token_hash | |
| correo | |
| tipo_relacion | |
| roles_propuestos | |
| otorga_protegido | |
| origen | |
| invitada_por_relacion_id | |
| vence | |
| estado | |
| relacion_id | |
| aceptada_en | |

### contactos_rescate 🔒
Contactos para el rescate (GEN-051).

| Columna | Tipo / Notas |
|---------|--------------|
| laboratorio_id | |
| correo | |
| telefono | |
| actualizado_en | |

### solicitudes_reinicio_factor 🔒
Peticiones para reiniciar el segundo factor de alguien.

| Columna | Tipo / Notas |
|---------|--------------|
| laboratorio_id | PK compuesta |
| id | PK compuesta |
| relacion_id | |
| creada_en | |
| atendida_en | |
| cancelada_en | |

### levantamientos_suspension 🔒
Quién levantó una suspensión.

| Columna | Tipo / Notas |
|---------|--------------|
| laboratorio_id | PK compuesta |
| id | PK compuesta |
| relacion_id | |
| levantado_por_relacion_id | |
| levantado_en | |

## Permisos y roles

### permisos
Catálogo global de permisos.

| Columna | Tipo / Notas |
|---------|--------------|
| codigo | snake_case |
| descripcion | |
| modulo | |
| exige_segundo_factor | |
| asignable_a_rol | |

### plantilla_roles
Los 7 roles de partida (GEN-013).

| Columna | Tipo / Notas |
|---------|--------------|
| clave | |
| nombre | |
| orden | |

### plantilla_roles_permisos
Permisos de cada rol de partida.

| Columna | Tipo / Notas |
|---------|--------------|
| clave | |
| permiso_codigo | |
| asignable | |

### roles 🔒
Roles del laboratorio, todos editables.

| Columna | Tipo / Notas |
|---------|--------------|
| laboratorio_id | PK compuesta |
| id | PK compuesta |
| nombre | |
| clave_partida | |

### roles_permisos 🔒
Permisos de cada rol.

| Columna | Tipo / Notas |
|---------|--------------|
| laboratorio_id | |
| rol_id | |
| permiso_codigo | |
| asignable | |

### roles_personas 🔒
Roles de cada persona (solo personal interno).

| Columna | Tipo / Notas |
|---------|--------------|
| laboratorio_id | |
| relacion_id | |
| rol_id | |
| tipo | |

### permiso_protegido 🔒
Quién administra los accesos; se da persona por persona (GEN-020).

| Columna | Tipo / Notas |
|---------|--------------|
| laboratorio_id | |
| relacion_id | |
| tipo | |
| otorgado_en | |
| origen | |

## Sesiones, reconfirmación y bitácora

### sesiones
Sesiones activas, una por laboratorio (GEN-102).

| Columna | Tipo / Notas |
|---------|--------------|
| token_hash | |
| persona_id | |
| laboratorio_id | (dato de la sesión, sin FK compuesta) |
| modo | |
| autenticada_en | |
| ultimo_uso | |
| vence | |
| estado_factor | |
| cadena_id | |
| renovada_de | |

### registro_sesiones
Historial de sesiones.

| Columna | Tipo / Notas |
|---------|--------------|
| id | |
| persona_id | |
| laboratorio_id | |
| modo | |
| estado_factor | |
| operacion | |
| creada_en | |

### operaciones_criticas
Catálogo de operaciones que piden reconfirmar (GEN-039).

| Columna | Tipo / Notas |
|---------|--------------|
| codigo | |
| descripcion | |
| destino_obligatorio | |

### sellos_reconfirmacion
Sellos de un solo uso de esa reconfirmación.

| Columna | Tipo / Notas |
|---------|--------------|
| id | |
| token_hash | |
| operacion | |
| destino | |
| vence | |
| usado_en | |

### bitacora 🔒
Bitácora del laboratorio.

| Columna | Tipo / Notas |
|---------|--------------|
| laboratorio_id | PK compuesta |
| id | PK compuesta |
| creada_en | |
| autor_persona_id | |
| autor_relacion_id | |
| es_operador | |
| modo | |
| accion | |
| sobre_tipo | |
| sobre_id | |
| detalle | |

### tipos_accion
Catálogo de acciones de la bitácora.

| Columna | Tipo / Notas |
|---------|--------------|
| codigo | |
| reservado_a_base | |
| claves_permitidas | |
| descripcion | |

## Notas

- Las tablas con candado tienen llave primaria `(laboratorio_id, id)` y llaves foráneas compuestas, como pide ADR-0002.
- `sesiones` y `registro_sesiones` guardan `laboratorio_id` como dato de la sesión, sin esa llave compuesta.
- Cada configuración sin valor de fábrica debe tener su fila en `LISTA-ARRANQUE.md`.
