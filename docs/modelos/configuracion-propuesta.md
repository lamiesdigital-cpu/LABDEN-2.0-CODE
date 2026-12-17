# Propuesta de configuración por módulo

Propuesta del 2026-12-16. **No es una decisión cerrada.**

**Estado**:
- **Construido**: ya está en la base.
- **Propuesta**: propuesta mía.
- **Pregunta**: espera respuesta del cliente o de David.

## LAB: Laboratorio (ola 1a, construido)

| Dato | Dónde | Estado |
|------|-------|--------|
| Nombre, zona horaria | laboratorios | Construido (LAB-011, LAB-014) |
| Límites de sesión | laboratorios.limite_sin_uso y limite_maximo | Construido (LAB-020 a LAB-023) |
| Contactos de rescate | contactos_rescate | Construido (LAB-013) |
| Logotipo | Pendiente de ARC | SPEC aprobada (LAB-012) |

No se agrega nada. Esto se queda donde está.

## ACC y POR: Acceso y portal (ola 1a)

| Dato | Dónde | Estado |
|------|-------|--------|
| Roles y sus permisos | roles, roles_permisos | Construido (GEN-013) |
| Si los dentistas independientes usan el portal | config_portal.portal_dentistas_habilitado (nulo) | Arranque #1: rechaza |

## CLI: Clientes del laboratorio (ola 1a)

| Dato | Dónde | Estado |
|------|-------|--------|
| Días de crédito de cada cliente | condiciones_cliente (con historial: es dinero) | Pregunta: ¿hay un valor del laboratorio para los clientes sin condición propia? |
| Límite de crédito y qué pasa al rebasarlo | condiciones_cliente | Pregunta: ¿existe? ¿bloquea órdenes o solo avisa? |
| Segmento de precio del cliente | condiciones_cliente.segmento_id | Propuesta (Web-LABDEN tiene segmentos) |
| Descuento por cliente | condiciones_cliente | Pregunta: ¿porcentaje global o por servicio? |

## CAT: Catálogo y precios (ola 1a, todo con historial)

| Dato | Dónde | Estado |
|------|-------|--------|
| Servicios (fija, removible, implante…) | servicios (tabla propia) | Propuesta |
| Segmentos y precios por segmento | segmentos_cliente, precios_servicio | Propuesta (Web-LABDEN) |
| Recargo por urgencia | config_catalogo.recargo_urgencia (nulo) | Pregunta: ¿porcentaje fijo, por plazo o por servicio? Arranque: si falta, rechaza las órdenes urgentes |

## ORD: Órdenes (ola 1a)

| Dato | Dónde | Estado |
|------|-------|--------|
| Guías de color activas | guias_color (catálogo global) + guias_color_laboratorio (cuáles usa cada laboratorio) | Propuesta. Arranque: si falta, rechaza las órdenes con color |
| Folio personalizado | config_ordenes.folio_personalizado (nulo) | Pregunta: ¿qué formato? ¿quién lo pone? |
| Plazo de entrega por servicio | servicios.dias_entrega (en CAT) | Pregunta |
| Si una orden nace en revisión o aprobada | config_ordenes | Pregunta (estados de Web-LABDEN) |

## ARC: Archivos (ola 1a)

| Dato | Dónde | Estado |
|------|-------|--------|
| Tipos y tamaño máximo | De la plataforma, no del laboratorio | Lo fija la SPEC de ARC (LAB-012) |
| Cuánto tiempo se guardan | De la plataforma | Pendiente legal (GEN-131) |

## NOT: Notificaciones (ola 1a)

| Dato | Dónde | Estado |
|------|-------|--------|
| Qué avisos recibe cada persona | preferencias_aviso por persona_laboratorio (de la persona, no del laboratorio) | Propuesta |
| Avisos obligatorios que no se apagan (seguridad) | Fijos en la SPEC | Propuesta |

## PRO: Producción (ola 1b)

| Dato | Dónde | Estado |
|------|-------|--------|
| Estaciones y su secuencia | estaciones | Propuesta (ya revisada) |
| Responsables por estación | asignaciones_estacion | Propuesta |
| Capacidad diaria | estaciones.capacidad_diaria (nulo) | Pregunta (Web-LABDEN la tiene) |

## COB: Cobranza y caja (ola 1b, con historial)

| Dato | Dónde | Estado |
|------|-------|--------|
| Métodos de pago | metodos_pago (es_efectivo, exige_referencia) | Pregunta: ¿cuáles hay? Arranque: sin métodos, rechaza los pagos |
| Cajas | cajas | Propuesta |
| Diferencia de caja tolerada | config_cobranza.tolerancia_caja (nulo) | Pregunta |
| Aplicación automática de pagos | config_cobranza.aplicacion_automatica (nulo) | Pregunta. Si falta, la aplicación es manual («en silencio», se te avisa) |

## CLN: Clínicas (ola 2)

| Dato | Dónde | Estado |
|------|-------|--------|
| Si su personal ve precios | Configuración de la clínica, no del laboratorio | Arranque #2 (GEN-028) |

## SUS y ADM: de la plataforma (ola 1b)

Planes, prueba gratuita y gracia: configuración del operador, en una tabla sin laboratorio_id que el laboratorio nunca lee ni escribe.

## Cuatro ojos (GEN-021, la única tabla común)

- **acciones_cuatro_ojos**: catálogo global, con código, módulo y descripción. Cada SPEC de módulo agrega sus acciones (reverso de pago, bonificación, cargo manual…).
- **reglas_cuatro_ojos**: laboratorio_id, accion_codigo y activa (nulo). Arranque #3, en silencio: sin elegir, no se exige en ninguna acción.
- Activarla basta con el permiso propio. Apagarla pide ese permiso y reconfirmación. Que también la apruebe otra persona es pregunta para ti.

## Notas

- Cada configuración sin valor de fábrica debe tener su fila en `LISTA-ARRANQUE.md` con el comportamiento (rechaza o en silencio).
- Lo que es dinero o precio lleva historial.
- CLI y CAT se construyen juntos.
