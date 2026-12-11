# Cruce de pantallas contra requisitos (10 de diciembre de 2026)

Fuentes: `ZENVU_RF_RNF_HU_CU_canon_final.docx` (89 RF, 68 HU, 43 CU) y el diccionario de datos.

Qué se revisó: que exista una pantalla o acción para cada requisito. No se probó la lógica de servidor, porque la app usa datos de prueba.

- **Sí:** hay pantalla y acción.
- **Parcial:** existe, pero falta algo que pide el requisito.
- **No:** no hay dónde hacerlo.

**Resultado: 87 Sí, 2 Parcial, 0 No.**

Ya programadas las cinco de prioridad alta: P19, P19A, P33 (pestaña Recibidas), P37 y P38. También P55 (devoluciones objetadas) y los seis cambios de prioridad alta en pantallas que ya existían.

**Primera tanda de prioridad media:** datos de la cuenta (P39, P57), editar y desactivar ofertas (P34), cupones de la plataforma (P56, P56A), estado de pagos (P16) y actividad de la tienda (P39A).

**Segunda tanda:** sucursales (P40), notificaciones de tienda y administrador (P41, P58), configuración del bot (P42, P59), asistente desde P03 y P18, calificar en P12, reseñas en P02A y P11A y chat compartido desde P11A.

**Falta en el diccionario de datos:** DetallePedido no tiene dónde guardar el motivo con el que el administrador resuelve una objeción. La pantalla P55 lo exige (10 a 255 caracteres).

## Lo que depende del servidor o de ti

- RF-81 (parcial): el asistente responde y ofrece pasar con una persona, pero no hay bandeja donde alguien de soporte o ventas conteste.
- RF-83 (parcial): se crea el enlace, se escribe y se apaga, pero un invitado no puede entrar con ese enlace sin servidor.
- El asistente usa respuestas fijas; todavía no lee lo que la tienda o el administrador configuran en P42 y P59.
- Los datos de prueba no se comparten entre roles.
- Los términos comerciales de P03B son un resumen de las reglas de la app; falta el texto legal.
- Adjuntar archivos solo funciona en la web.
- Los centros de acopio siguen siendo una lista fija (en el diccionario son una tabla distinta de las sucursales).

## Requisito por requisito

| RF | Estado | Pantalla |
|---|---|---|
| 01 a 03 | Sí | P03B |
| 04, 05 | Sí | P03A |
| 06 | Sí | P18, P36, P50 |
| 07 | Sí | P04, P04B |
| 08 | Sí | P18A, P39, P57 |
| 09 | Sí | P03B, P51A, P36A |
| 10 | Sí | P36 |
| 11 | Sí | P38 |
| 12 | Sí | P53A |
| 13 | Sí | P51 |
| 14 a 16 | Sí | P52, P52A |
| 17 a 19 | Sí | P31, P31A |
| 20 | Sí | P31, P31A |
| 21, 22 | Sí | P31A |
| 23 | Sí | P31A, P11A |
| 24 | Sí | P31B |
| 25, 26 | Sí | P31C, P12A |
| 27 a 29 | Sí | P02, P11 |
| 30 | Sí | P02A, P11A |
| 31 a 35 | Sí | P11A, P12A |
| 36 | Sí | P34, P34A |
| 37 | Sí | P34, P34B, P56, P56A |
| 38, 39 | Sí | P12A, P12B |
| 40 a 42 | Sí | P13 |
| 43 | Sí | P12B |
| 44 | Sí | P11A, P12A |
| 45, 46 | Sí | P12, P15 |
| 47 a 49 | Sí | P32, P32A |
| 50 a 52 | Sí | P12C |
| 53 | Sí | P12C, P16 |
| 54, 55 | Sí | P31A, P33A |
| 56 | Sí | P11A |
| 57 a 59 | Sí | P14, P14A |
| 60 | Sí | P33 |
| 61 | Sí | P14A |
| 62 | Sí | P35 |
| 63 | Sí | P35 |
| 64, 65 | Sí | P35 |
| 66 | Sí | P35A |
| 67 | Sí | P15 |
| 68 | Sí | P35A |
| 69 a 71 | Sí | P17, P41, P58 |
| 72 | Sí | P16 |
| 73 | Sí | P39A, P32 |
| 74 a 76 | Sí | P53, P53B, P53C |
| 77, 78 | Sí | P54, P54A |
| 79 | Sí | Rutas de empresa |
| 80 | Sí | P54B |
| 81 | Parcial | P03, P18 |
| 82 | Sí | P42, P59 |
| 83 | Parcial | P11A |
| 84 | Sí | Todas |
| 85, 86 | Sí | P12, P02A, P11A |
| 87 | Sí | P19 |
| 88 | Sí | P40 |
| 89 | Sí | P19A, P37, P55 |
