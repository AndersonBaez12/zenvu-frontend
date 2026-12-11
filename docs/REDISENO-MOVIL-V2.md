# Rediseño móvil v2: la vitrina y el mostrador

**Idea rectora.** Cada pantalla es una tienda pequeña: arriba una vitrina con un solo objeto, abajo un mostrador con la acción al alcance del pulgar.
La firma es una Z gigante, del mismo material del mostrador, que sale de él y sostiene el producto como un exhibidor tallado.
Una pantalla, un titular, un protagonista. El alto que sobra lo gana la vitrina, nunca un hueco al final.

Aplica solo a `< 768px`. No tocar P01, P02, P02A, `BottomDock`, `tokens.ts` ni `SurfaceCard`. Colores siempre por nombre de token, sin hex.

## 0. Piezas comunes

- **`AuthStage` (nuevo, `src/components/auth/`)**: `flex: 1`, `minHeight: 0`. Capas: `ZenvuMark size={alto*1.05} color={colors.bgSheetSolid}` desplazada a la izquierda y cortada por el borde; encima el recorte `.webp` en `contain`, apoyado abajo y montado 20px sobre el mostrador, con una sombra elíptica de contacto. Máx. 360px de ancho. Todo decorativo (oculto a lectores, `pointerEvents="none"`).
- **Mostrador**: `AuthMobileSheet`, radio superior 32, fondo `bgSheetSolid`. Con vitrina toma su alto natural; sin vitrina conserva `flexGrow: 1` (lo exige `authPreviewIntegration.test`). Quitar el `space-evenly` de `formGroup`.
- **La vitrina se retira** si mide menos de 130px, con teclado abierto, texto `>= 150%` o alto contraste. Entonces hay scroll normal.
- **Cabecera**: volver, `Z ZENVU` al centro (con `Crafted for few` desde 360px), tema y accesibilidad. La marca no se repite en el cuerpo.
- **Barra de acción fija** (formularios largos): CTA fuera del `ScrollView`, sobre `bgSheetSolid` con divisor, dentro de `KeyboardAvoidingView`.
- **Tipografía**: un `h1` de 34/38 (28/32 en 320), Plus Jakarta 700.

**Estados (iguales en todas).** Carga: skeleton con la misma silueta (vitrina en `bgSubtle` y barras en el mostrador). Vacío y error: Z sin producto arriba; mensaje y acción en el mostrador, con los textos y `testID` actuales (`-skeleton`, `-empty`, `-error`, `-state-heading`). Sin conexión: `OfflineBanner` arriba del mostrador, datos conservados. Datos largos: nombres, correos y `returnContextLabel` hacen wrap; precios nunca se parten; la vitrina cede primero.

**Modos.** Claro: Z clara sobre piedra. Oscuro: Z grafito sobre carbón; revisar halos de los recortes y, si se ven, usar el par `hero-*-dark.webp`. Alto contraste: sin Z, foto ni sombra; borde 2px; el titular sube a 40px, arriba, y las acciones quedan abajo. Transparencia reducida: ya es sólido.

**Motion.** Entrada: mostrador `translateY 18→0` y `opacity`, 240ms `easeOutQuint`; producto `translateY 16→0` con spring (damping 22, stiffness 220), 60ms después. La Z no se mueve. Press `scale 0.98`. Sin bucles ni parallax. Con movimiento reducido: todo aparece en su sitio.

## Tanda 1

### P03 · Acceso
```text
390x844                           320x568
| (<)   Z ZENVU     (t)(a)|       |(<)   Z ZENVU   (t)(a)|
| ZZZZZZZZZZZ             |       | ZZZZZ    audífonos   |
|     ZZZZ    audífonos   |       |  ZZZZZ   (150px)     |
|   ZZZZ      GRANDES     |       | Accede a ZENVU       |
| ZZZZZZZZZZ  (~340px)    |       | Compra piezas...     |
|_Accede a ZENVU__________|       | [  Iniciar sesión  ] |
| Compra piezas...        |       | [   Crear cuenta   ] |
| [   Iniciar sesión ->  ]|       | Recuperar   Catálogo |
| [     Crear cuenta     ]|       | Términos y privacidad|
| Recuperar    Explorar   |       |                      |
|  Términos y privacidad  |       |                      |
```
- **Se elimina**: "Tecnología que va contigo" y su bajada, el riel Descubre/Guarda/Sigue, la foto de 126x78 y la tarjeta flotante. Queda un solo `h1`: "Accede a ZENVU" (`p03-heading`).
- **Foto**: `audifonos-pro-x.webp`, cortada 24px por el borde derecho. Contenedor con `p03-auth-landing-screen-cover-photo`.
- **Alto**: la vitrina absorbe todo (412x915: unos 410px). Con sesión activa o contexto de retorno, el mostrador crece y la vitrina se encoge; esos bloques van bajo la bajada.

### P03A · Iniciar sesión
```text
390x844                           320x568
| (<)   Z ZENVU     (t)(a)|       |(<)   Z ZENVU   (t)(a)|
| ZZZZZZZ        reloj    |       | Iniciar sesión       |
| Iniciar        grande   |       | Correo   [_________] |
| sesión         (~230px) |       | Clave    [_______(o)]|
|_Correo [_______________]_|       | [ ] Recordarme  ¿Olv?|
| Contraseña [________(o)]|       | [      Entrar      ] |
| [ ] Recordarme  ¿Olvid? |       | O entra con          |
| [        Entrar        ]|       | [G]  [Apple]  [f]    |
| [Google][Apple][Facebk] |       | ¿Sin cuenta? Crear   |
| ¿Aún no...? Crear cuenta|       |   (scroll)           |
|    Cuentas de prueba    |       | Cuentas de prueba    |
```
- **Jerarquía**: titular en dos líneas junto al `smartwatch-minimal.webp`, campos, "Entrar". Se elimina la bajada "Usa tu correo...".
- **Se conserva**: `Recordarme` desmarcado, popover de cuentas demo, avisos (sobre el campo Correo) y sesión activa.
- **320**: sin foto; el titular va en una línea y "Entrar" termina antes de los 400px.

### P03B · Crear cuenta
```text
390x844 (paso 1)                  320x568 (paso 1)
| (<)   Z ZENVU     (t)(a)|       |(<)   Z ZENVU   (t)(a)|
| Crear cuenta        1/3 |       | Crear cuenta    1/3  |
| ■■■■■■■  ·······  ····· |       | ■■■■  ·····  ·····   |
| +---------+ +---------+ |       | (Comprar | Vender)   |
| | control | | laptop  | |       | Nombre [___________] |
| | Quiero  | | Quiero  | |       | Correo [___________] |
| | comprar | | vender  | |       | Clave  [___________] |
|_+---------+_+---------+_|       |   (scroll)           |
| Nombre / Correo / Clave |       |                      |
| Confirmar [___________] |       |----------------------|
| [      Continuar ->    ]|       | [    Continuar     ] |
```
- **Carácter**: el rol son dos puertas con objeto (`control-gaming.webp`, `laptop-z15.webp`); la elegida usa `bgAccentSoft` y check. Estas crecen de 112 a 170px en teléfonos altos. En 320 o en alto contraste vuelven a selector sin foto.
- **Pasos**: `AuthStepper` como tres segmentos con sus nombres accesibles (`p03b-stepper`). Se elimina la bajada "Elige cómo quieres...".
- **Paso 2**: el resumen es una etiqueta grande (nombre a 26px, rol, correo enmascarado, "Editar datos") que absorbe el alto (`flex: 1`, contenido centrado). Debajo, las 3 casillas Ley 1581 sin premarcar y sus enlaces; "Crear cuenta" en barra fija.
- **Paso 3**: composición de P03 con la Z y el producto del rol; abajo "Tu cuenta está lista", mensaje, "Iniciar sesión" y "Volver".
- Vendedor: se mantienen nombre de tienda y aviso de borrador. "¿Ya tienes cuenta?" cierra el scroll.

### P04 · Recuperar contraseña
```text
390x844                           320x568
| (<)   Z ZENVU     (t)(a)|       |(<)   Z ZENVU   (t)(a)|
| ZZZZZZZZZZ              |       | ZZZZ    teléfono     |
|     ZZZZ    teléfono    |       |  ZZZZ   (~140px)     |
|   ZZZZ      inclinado   |       | Recupera tu          |
| ZZZZZZZZZZ  (~340px)    |       | contraseña           |
|_Recupera tu_____________|       | Correo [___________] |
| contraseña              |       | Si este correo...    |
| Correo [______________] |       | [  Enviar código   ] |
| Si este correo tiene... |       | Volver a iniciar     |
| [     Enviar código    ]|       |                      |
|  Volver a iniciar sesión|       |                      |
```
- **Foto**: `smartphone-nova.webp` con `rotate: -8deg` estático.
- **Texto**: se elimina "Escribe tu correo y te enviaremos..."; la nota neutra (`p04-neutral-notice`) ya lo explica y no cambia.

### P04B · Código y nueva contraseña
```text
390x844                           320x568
| (<)   Z ZENVU     (t)(a)|       |(<)   Z ZENVU   (t)(a)|
| Ingresa el código       |       | Ingresa el código    |
| a***@example.com        |       | a***@...   00:44     |
|  [    ] [    ] [    ]   |       |  [  ] [  ] [  ]      |
|  [    ] [    ] [    ]   |       |  [  ] [  ] [  ]      |
|        Reenviar 00:44   |       | Nueva clave [______] |
|_Nueva contraseña [_____]_|      |   (scroll)           |
| medidor                 |       |                      |
| Confirmar [___________] |       |----------------------|
| [  Guardar contraseña  ]|       | [Guardar contraseña] |
|  Volver a iniciar sesión|       |                      |
```
- **Carácter**: el código es la vitrina. Teclas 3+3 (`-grid-3x2`) con cifras de 32px, de 64 a 96px de alto según el espacio. Sin foto. Al escribir, la celda hace `scale 0.96→1` en 120ms.
- **Sin código pedido**: un solo `h1`, "Primero pide un código" (`p04b-heading`); fuera "Cambia tu contraseña", el icono escudo y la tarjeta. Los 3 pasos actuales van como lista de cifras gigantes (`flex: 1`); "Solicitar código" y volver abajo. Conservar `-empty` y `p04b-request-code`.
- **Éxito**: Z con check, "Contraseña actualizada", CTA abajo.

## Tanda 2

Con dock: `BuyerPageLayout` y el shell de empresa necesitan una opción `fillViewport` (`flexGrow: 1`) y la barra fija encima del dock (`paddingBottom: 96 + insets.bottom`). Sin esa opción, nada cambia en las demás pantallas. Aquí no va la Z gigante: el carácter lo dan los datos reales.

### P14A · Abono: el talón
```text
390x844                           320x568
| cabecera                |       | cabecera             |
| Realizar abono          |       | Realizar abono       |
|   [thumbnail grande]    |       | RES-0042 [mini]      |
|   RES-0042 · Laptop     |       | $ 350.000            |
|   $ 350.000  (44px)     |       | Monto [___________]  |
|- - - - - - - - - - - - -|       | Tarjeta Wompi PSE    |
| Monto a pagar [_______] |       |   (scroll: 3DS)      |
| Tarjeta  Wompi  PSE     |       | [ Procesar abono ]   |
| 3DS    [Completar]      |       | dock                 |
| Volver  [Procesar abono]|       |                      |
| dock                    |       |                      |
```
- El saldo es el protagonista; `reservation.thumbnail` ocupa el alto libre. Una línea de corte punteada (`divider`) separa lo que debes de cómo pagas, sin tarjeta envolvente.
- Se conservan aviso de no ingresar datos de tarjeta, 3DS, idempotencia, éxito, offline y `p14a-*`.

### P16 · Historial: el libro
```text
390x844                           320x568
| cabecera                |       | cabecera             |
| Historial               |       | Historial            |
| $ 4.817.900   (38px)    |       | $ 4.817.900          |
| en compras · 3 operac.  |       | Compras  Operaciones |
| Compras  Operaciones  (f)|      | [img] Sneakers   $   |
| [  foto grande        ] |       | [img] Laptop     $   |
| Sneakers...   $ 429.000 |       |  (scroll)            |
| [  foto grande        ] |       | <  1 de 2  >         |
| Laptop Z15  $ 4.199.000 |       | dock                 |
| <      Página 1 de 2   >|       |                      |
| dock                    |       |                      |
```
- Se eliminan las dos tarjetas KPI, la bajada y el título "Movimientos"; "Filtrar" es icono `(f)` de 44px con etiqueta. Mantener `p16-total-*`.
- Compras: las 2 filas por página son piezas `flex: 1` (máx. 220px) con `order.thumbnail`. Operaciones no tiene foto: fecha en grande y monto. Estado vacío del mes: texto centrado en esa zona.

### P18A · Editar datos: el carné
```text
390x844                           320x568
| cabecera                |       | cabecera             |
| Editar datos personales |       | Editar datos         |
|          ( CM )         |       | Nombre   Carlos M.   |
|       iniciales 96px    |       | Correo   carlos@...  |
| Nombre   Carlos Martínez|       | Teléfono +57 300...  |
| Correo   carlos@...     |       | Dirección Cra 11...  |
| Teléfono +57 300...     |       |  (scroll: ayuda)     |
| Dirección Carrera 11... |       | Cancelar [ Guardar ] |
| Ayuda y privacidad    > |       | dock                 |
| Cancelar [Guardar camb.]|       |                      |
| dock                    |       |                      |
```
- Los cuatro campos forman una sola hoja de filas (etiqueta pequeña arriba, valor, divisor), sin iconos ni cajas dentro de cajas. Foco: borde 2px en la fila.
- Iniciales tomadas de `fullName`, en la zona flexible; no es un botón de foto. El titular no cambia: en 320 pasa a dos líneas.

### P31B · Multimedia: la mesa de luz
```text
390x844                           320x568
| cabecera empresa        |       | cabecera empresa     |
| Gestionar multimedia    |       | Gestionar multimedia |
| (Laptop)(Audífonos)(Sm..|       | (Laptop)(Audíf..     |
| +---------------------+ |       | [ IMAGEN PRINCIPAL ] |
| |  IMAGEN PRINCIPAL   | |       |  ^    v    x         |
| +---------------------+ |       |  (scroll: resto)     |
| Principal     ^  v  x   |       |                      |
| [ img 2 ]   [ + Añadir ]|       |                      |
|  ^  v  x                |       | [ Guardar galería ]  |
| [   Guardar galería    ]|       | dock                 |
| dock                    |       |                      |
```
- La principal ocupa el alto libre; las demás van en 2 columnas y "Añadir imagen de muestra" es la última ficha punteada.
- Cada imagen conserva sus botones y `testID` (`p31b-move-up/down/remove-*`) como iconos 44px con las etiquetas accesibles actuales. Se mantiene la confirmación al eliminar.
- Se eliminan la tarjeta "Galería del producto" y la línea "Producto seleccionado" (el chip activo ya lo dice). "La primera es la principal" queda bajo la imagen.

## Criterios de aceptación
- 390x844 y 412x915: sin franja muerta al final. 320x568: CTA principal visible sin scroll en P03, P03A, P03B, P04, P04B y tanda 2.
- Táctiles `>= 44px`, sin scroll horizontal (salvo chips), un solo `h1`, formato oración.
- Probar 4 modos, 200% de texto, teclado abierto, offline, carga, vacío y error. Pruebas Jest verdes sin cambiar rutas, validaciones ni `testID`.
