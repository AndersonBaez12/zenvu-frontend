# Cruce de pantallas contra requisitos (10 de diciembre de 2026)

Fuentes: `ZENVU_RF_RNF_HU_CU_canon_final.docx` (89 RF, 68 HU, 43 CU) y el diccionario de datos.

Qué se revisó: que exista una pantalla o acción para cada requisito. No se probó la lógica de servidor, porque la app usa datos de prueba.

- **Sí:** hay pantalla y acción.
- **Parcial:** existe, pero falta algo que pide el requisito.
- **No:** no hay dónde hacerlo.

**Resultado: 68 Sí, 14 Parcial, 7 No.**

Ya programadas las cinco de prioridad alta: P19, P19A, P33 (pestaña Recibidas), P37 y P38. También P55 (devoluciones objetadas).

**Falta en el diccionario de datos:** DetallePedido no tiene dónde guardar el motivo con el que el administrador resuelve una objeción. La pantalla P55 lo exige (10 a 255 caracteres).

## Pantallas que faltan

| Prioridad | Quién | Pantalla | Requisito | Hoy |
|---|---|---|---|---|
| Media | Empresa | Sucursales | RF-88, CU-42 | No existe |
| Media | Comprador | Calificar un producto entregado | RF-85, CU-40 | No existe |
| Media | Visitante y comprador | Chat de ayuda con bot y paso a una persona | RF-81, BR-52, CU-37 | No existe |
| Media | Comprador e invitado | Chat compartido sobre un producto | RF-83, CU-39 | No existe |
| Media | Empresa y administrador | Configurar el bot | RF-82, CU-38 | No existe |
| Media | Administrador | Cupones globales | RF-37 | Solo la empresa crea cupones |
| Media | Empresa y administrador | Notificaciones | RF-69 a RF-71 | Solo el comprador tiene (P17) |

## Cambios en pantallas que ya existen

| Prioridad | Pantalla | Falta | Requisito |
|---|---|---|---|
| Alta | P31 / P31A | Activar o desactivar un producto | RF-20 |
| Alta | P31A, P11A | Variantes (color, talla, SKU) | RF-23 |
| Alta | P11A, carrito | Escribir la personalización al comprar | RF-44, BR-63 |
| Alta | P12 / P15 | Cancelar un pedido antes del despacho | BR-59, CU-21 |
| Alta | P35 | Centro de acopio; nombre y referencia del servicio externo; repartidor con placa | RF-62, RF-64, RF-65 |
| Alta | P03B | La empresa no registra NIT ni acepta términos comerciales | RF-09 |
| Media | P02A, P11A | Mostrar las reseñas (hoy solo promedio y cantidad) | RF-86 |
| Media | P34 | Editar o desactivar promociones y cupones | RF-36, RF-37 |
| Media | P16 / P12 | Estado de los pagos | RF-53 |
| Media | Empresa y administrador | Datos personales de la cuenta | RF-08 |
| Media | Empresa | Historial de actividad, no solo pedidos | RF-73 |

P02A es una pantalla bloqueada de la Fase 3: necesita tu permiso antes de tocarla.

## Requisito por requisito

| RF | Estado | Pantalla |
|---|---|---|
| 01 a 03 | Sí | P03B |
| 04, 05 | Sí | P03A |
| 06 | Sí | P18, P36, P50 |
| 07 | Sí | P04, P04B |
| 08 | Parcial | P18A (solo comprador) |
| 09 | Parcial | P03B, P51A, P36A |
| 10 | Sí | P36 |
| 11 | Sí | P38 |
| 12 | Sí | P53A |
| 13 | Sí | P51 |
| 14 a 16 | Sí | P52, P52A |
| 17 a 19 | Sí | P31, P31A |
| 20 | No | |
| 21, 22 | Sí | P31A |
| 23 | Parcial | P31A |
| 24 | Sí | P31B |
| 25, 26 | Sí | P31C, P12A |
| 27 a 29 | Sí | P02, P11 |
| 30 | Sí | P02A, P11A |
| 31 a 35 | Sí | P11A, P12A |
| 36 | Parcial | P34, P34A |
| 37 | Parcial | P34, P34B |
| 38, 39 | Sí | P12A, P12B |
| 40 a 42 | Sí | P13 |
| 43 | Sí | P12B |
| 44 | Parcial | P12B |
| 45, 46 | Sí | P12, P15 |
| 47 a 49 | Sí | P32, P32A |
| 50 a 52 | Sí | P12C |
| 53 | Parcial | P12C, P16 |
| 54, 55 | Sí | P31A, P33A |
| 56 | Sí | P11A |
| 57 a 59 | Sí | P14, P14A |
| 60 | Sí | P33 |
| 61 | Sí | P14A |
| 62 | Parcial | P35 |
| 63 | Sí | P35 |
| 64, 65 | Parcial | P35 |
| 66 | Sí | P35A |
| 67 | Sí | P15 |
| 68 | Sí | P35A |
| 69 a 71 | Parcial | P17 |
| 72 | Sí | P16 |
| 73 | Parcial | P32 |
| 74 a 76 | Sí | P53, P53B, P53C |
| 77, 78 | Sí | P54, P54A |
| 79 | Sí | Rutas de empresa |
| 80 | Sí | P54B |
| 81 a 83 | No | |
| 84 | Sí | Todas |
| 85, 86 | No | |
| 87 | Sí | P19 |
| 88 | No | |
| 89 | Sí | P19A, P37, P55 |
