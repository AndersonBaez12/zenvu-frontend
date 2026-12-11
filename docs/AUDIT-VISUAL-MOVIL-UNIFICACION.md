# Auditoría Visual Móvil y Plan de Unificación Editorial — ZENVU (28 Pantallas)

> **Responsable de Dirección de Arte:** Valentina (Directora de Arte Web y Motion Anti-IA)  
> **Estándar de referencia:** `DESIGN.md` v1.2 · `P01HomeScreen.tsx` (referencia aprobada, **intacta**) · `Estandares zenvu/p01 zenvu y todas.jpg` · `qa-captures/overlays-final-p01-{light,dark}-390x844.png`  
> **Alcance auditado:** Las **28 carpetas de pantallas** en `src/screens/` + shells compartidos (`src/components/auth/`, `src/components/buyer/`, `src/components/company/`, `src/components/ui/`, `src/components/navigation/`).  
> **Viewports móviles objetivo:** `320×568` (compacto) y `390×844` (móvil estándar), preservando tablet (`768px`) y escritorio (`1280×800`, `1440×900` `<= 100dvh`) en los **4 modos visuales** (`light`, `dark`, `light+high-contrast`, `dark+high-contrast`).

---

## 1. Diagnóstico Raíz — Por qué las pantallas secundarias lucen desconectadas de `P01`

Al contrastar las capturas aprobadas de `P01` con las capturas reales de `P03–P04B`, `P10–P18A` y `P30–P31C` y auditar los shells compartidos en código, el quiebre visual proviene de **6 causas estructurales** (todas corregibles desde los componentes compartidos + ajustes quirúrgicos por vista):

1. **Lienzo lavado sin contraste con el cristal (`ScreenContainer` / shells vs `P01`):**
   - `P01HomeScreen.tsx` (línea 156) aplica `isHighContrast ? colors.bgCanvas : isDark ? '#262626' : '#D7CFCC'`. Ese tono piedra cálido `#D7CFCC` (light) y carbón `#262626` (dark) permite que las tarjetas `SurfaceCard variant="surface"` (`rgba(255,255,255,0.56)` + borde blanco nacarado `rgba(255,255,255,0.82)` + brillo superior interior) floten con profundidad luminosa.
   - Todas las demás pantallas (`P02–P31C`) heredan `colors.bgCanvas` (`#E5E2DC` claro / `#191917` oscuro), demasiado cercano al tono de las tarjetas, aplanando el contraste entre fondo y superficie.
2. **Contaminación global de bordes duros tipo wireframe (`colors.borderInteractive` en reposo):**
   - `Button.tsx` (`variant="secondary"`), `AuthTextField.tsx`, `AuthOtpInput.tsx`, `AuthCheckbox.tsx`, `SocialAuthRow.tsx`, `QuantityStepper.tsx` y múltiples chips/tabs en `P11`, `P12B`, `P12C`, `P13`, `P14A`, `P15`, `P16`, `P17`, `P18`, `P31A`, `P31C` usan `colors.borderInteractive` (`#757370` en light / `#7A7C76` en dark) en **estado reposo**.
   - El resultado visual es una UI de "cajas contorneadas en lápiz gris oscuro" totalmente opuesta al lenguaje sereno de `P01` (donde el borde en reposo es `colors.borderSubtle` nacarado `1px` y los bordes fuertes se reservan para foco y alto contraste).
3. **Hoja inferior pegada al borde en Auth (`AuthMobileSheet`) + bloques encajonados artificiales:**
   - En móvil (`< 768px`), Auth envuelve todo en un sheet de borde a borde (`borderBottomRadius: 0`) que ocupa ~72% del alto como una placa blanca plana, rompiendo el lenguaje de **tarjetas flotantes cristalinas con margen horizontal (`16px`)** de `P01`.
   - En `P03`, 3 párrafos con viñetas normativas convierten la bienvenida en una hoja densa. En `P03A`, `mobileHeadingBlock` encierra el título en una subcaja con barra lateral verde de `4px` y empuja un botón `Acceso rápido demo` de ancho completo que compite con `Ingresar`.
4. **Inputs crudos sin ícono izquierdo ni jerarquía uniforme:**
   - `AuthTextField` ya admite `leadingIcon`, pero **ninguna pantalla Auth (`P03A`, `P03B`, `P04`, `P04B`) le pasa íconos**.
   - `P12A`, `P12B`, `P14A`, `P18A`, `P31A`, `P31C` renderizan `<TextInput>` locales heterogéneos: unos sin borde visible (`P18A`, `P14A`), otros con borde duro (`P31A`, `P31C`), varios sin ícono izquierdo (incluso el buscador de `P31C` carece de lupa!) y sin altura/foco homogéneos (`>= 48px`).
5. **Headers y Docks móviles desalineados frente a `AppHeader` / `BottomDock` de `P01`:**
   - `BuyerHeader` en `< 768px` añade una línea horizontal divisoria (`hairlineWidth`), omite el tagline `Crafted for few` y deja la zona izquierda vacía sin simetría.
   - `CompanyTopbar` en `< 768px` rompe por completo la familia visual: no ofrece botones circulares de tema ni accesibilidad, dibuja línea inferior rígida, duplica el título de pantalla (ej. `Gestionar multimedia` y `Control de stock` aparecen dos veces seguidas) y comprime la cabecera.
   - `CompanyBottomDock` usa `backgroundColor: colors.bgDock` **sin `backdropFilter` / `BlurView`** ni opacidad/sombra calibrada, por lo que el contenido que pasa por debajo (el CTA verde de `P30`, textos de `P31A`, filas de `P31`/`P31C`) **se trasluce directamente detrás de los labels del dock haciéndolos ilegibles**. Además usa un rectángulo (`RADII.hero`) y tab activo cuadrado (`RADII.md`) en vez de cápsula `RADII.pill`.
6. **Defectos puntuales de layout y acabados:**
   - **`P13` (Favoritos):** bug real de layout — pasa `width: '48%'` en `contentStyle` interno de `SurfaceCard` (cuyo wrapper externo mide `width: '100%'`), provocando que la grilla de 2 columnas colapse a **1 columna estrecha a la izquierda con toda la mitad derecha en blanco**.
   - **`SwitchSettingRow` (visible en `P31A`):** en `react-native-web` falta `activeThumbColor`, por lo que el thumb activo renderiza en **teal por defecto (`#009688`)**, violando la paleta estricta de ZENVU.
   - **Cajas blancas anidadas y recuadros tras fotos:** `BuyerProductCard` (`P11`), `P11A`, `P13`, `P14` ponen un fondo sólido `colors.bgSubtle` tras la foto creando una caja recortada (a diferencia de `P01` donde la foto flota directamente sobre la superficie cristalina); `P12B`, `P12C`, `P14A`, `P18`, `P31B` apilan subcajas dentro de tarjetas con paredes de texto.

---

## 2. Tabla de Auditoría Visual — Las 28 Pantallas Móviles

| # | Carpeta | Pantalla | Clasificación | Tanda | Qué falla visualmente hoy (evidencia de capturas y código) |
| :-: | :--- | :--- | :--- | :---: | :--- |
| 1 | `p01-home` | **P01 · Inicio** | **Referencia aprobada intacta** | — | **NO TOCAR.** Define el estándar oficial: lienzo `#D7CFCC` / `#262626`, tarjetas `SurfaceCard` cristalinas con brillo cenital, `AppHeader` sin línea divisoria, `SearchBar` cápsula, `ProductCard` sin caja blanca tras foto y `BottomDock` cápsula con botón central `Z`. |
| 2 | `p02-catalog` | **P02 · Catálogo público** | **Alineada — ajuste menor** | Tanda 2 | Ya usa `AppHeader`, `SearchBar`, `BottomDock`, `ProductCard` y `CategoryFilterChips`. Solo falta alinear el lienzo base de `ScreenContainer` al tono editorial de `P01` y suavizar botones `secondary` heredados en modales. |
| 3 | `p02a-product-detail` | **P02A · Detalle público** | **Alineada — ajuste menor** | Tanda 2 | Ya usa `AppHeader variant="detail"`, `SurfaceCard` y sin dock. Solo falta alinear lienzo editorial de `ScreenContainer` y suavizar bordes de botón secundario. |
| 4 | `p03-auth-landing` | **P03 · Accede a ZENVU** | **Rediseño crítico** | **Tanda 1** | Sheet opaco plano pegado al fondo; 3 bullets normativos extensos saturan la bienvenida; botón `Crear cuenta` con contorno duro gris tipo wireframe; lienzo lavado `#E5E2DC`; proporciones recargadas frente a una puerta de acceso editorial sobria de 1 sola vista. |
| 5 | `p03a-login` | **P03A · Iniciar sesión** | **Rediseño crítico** | **Tanda 1** | Subcaja encajonada con barra lateral verde `4px` alrededor del título; botón `Acceso rápido demo` de ancho completo compitiendo con `Ingresar`; inputs wireframe con borde duro `#757370` y sin íconos izquierdos (`mail`, `lock`); botones sociales (`Google`, `Apple`, `Facebook`) con contorno negro/gris duro; sheet plano pegado abajo. |
| 6 | `p03b-register` | **P03B · Registro (3 pasos)** | **Rediseño crítico** | **Tanda 1** | Sheet plano pegado al fondo; 4–5 inputs apilados sin ícono izquierdo y con bordes duros `#757370`; `PasswordStrengthMeter` pegado encima de `Confirmar contraseña`; selector de rol con borde duro; paso 2 (Ley 1581) necesita agrupar las 3 casillas granulares en una tarjeta cristalina limpia y respirada sin saturación. |
| 7 | `p04-password-recovery` | **P04 · Recuperar contraseña** | **Rediseño alto** | **Tanda 1** | Mismo sheet plano pegado abajo; input de correo con borde duro `#757370` sin ícono de correo a la izquierda; callout anti-enumeración con aspecto de caja suelta plana y excesivo aire desbalanceado en el centro. |
| 8 | `p04b-reset-password` | **P04B · Validar OTP y nueva clave** | **Rediseño alto** | **Tanda 1** | 6 celdas OTP con borde gris oscuro duro en reposo; campos de contraseña sin ícono candado izquierdo y bordes duros; medidor de seguridad pegado a `Confirmar contraseña`; sheet plano pegado al fondo. |
| 9 | `p10-buyer-dashboard` | **P10 · Panel del comprador** | **Rediseño medio-alto** | **Tanda 2** | Hereda lienzo lavado `#E5E2DC` y `BuyerHeader` con línea divisoria rígida y sin `Crafted for few`; subtarjetas en `Accesos rápidos` anidadas con tono blanco sobre tarjeta; texto "Disponible próximamente" en KPI de notificaciones (ya existe `P17`); gaps móviles demasiado estrechos (`6px`) que pegan las tarjetas. |
| 10 | `p11-buyer-catalog` | **P11 · Catálogo del comprador** | **Rediseño alto** | **Tanda 2** | Lienzo lavado; `BuyerHeader` con línea rígida; doble fila de chips con bordes duros en activos; botones `Ordenar`, `Filtrar` y `En carrito (1)` con borde duro wireframe (`borderInteractive`); `BuyerProductCard` añade caja blanca recortada detrás de la foto (`bgSubtle`) en vez de integrarla como `P01`. |
| 11 | `p11a-buyer-product-detail` | **P11A · Detalle comprador** | **Rediseño medio-alto** | **Tanda 2** | Lienzo lavado; `BuyerHeader detail` con línea rígida; galería y miniaturas con borde gris duro en activa y caja blanca recortada dentro de la tarjeta; bloque de vendedor anidado con doble superficie blanca. |
| 12 | `p12-buyer-orders` | **P12 · Pedidos y compras** | **Rediseño medio-alto** | **Tanda 2** | Lienzo lavado y header rígido; tab segmentado `Activos / Historial / Reservas` con borde duro verde/gris en el tab activo; miniatura del carrito y pedidos encerradas en caja blanca; jerarquía de estado mejorable con badges limpios sin contorno duro. |
| 13 | `p12a-cart` | **P12A · Carrito** | **Rediseño alto** | **Tanda 2** | `QuantityStepper` (`-` / `+`), botón `Vaciar carrito` y `Aplicar` con bordes oscuros duros tipo wireframe; input de cupón crudo sin ícono izquierdo ni estilo consistente; acción `Quitar` flotando desalineada a la izquierda sin jerarquía visual clara; miniaturas en caja blanca. |
| 14 | `p12b-checkout` | **P12B · Checkout** | **Rediseño alto** | **Tanda 2** | Stepper superior (`Carrito / Checkout / Pago`) con borde duro en paso activo; exceso de subcajas blancas anidadas dentro de cada tarjeta de vendedor repitiendo bloques extensos de "Plazo máximo" y "Derecho de retracto" (pared de texto); inputs de dirección/envío sin ícono izquierdo; checkbox de confirmación con borde duro y `✓` textual. |
| 15 | `p12c-payments` | **P12C · Pagos** | **Rediseño alto** | **Tanda 2** | Múltiples subcajas anidadas dentro de una misma tarjeta (`Pasarela de prueba`, `Autenticación 3DS`); chips de método de pago (`PSE`, `Tarjeta`, `Wompi`) y botón `Completar verificación 3DS` con bordes duros `#757370`; párrafos técnicos de simulación visibles como pared de texto. |
| 16 | `p13-favorites` | **P13 · Favoritos** | **Rediseño crítico (bug layout)** | **Tanda 2** | **Bug grave de layout:** la grilla colapsa a 1 columna de 48% pegada a la izquierda dejando la mitad derecha vacía (`width: '48%'` en `contentStyle` en vez del wrapper de `SurfaceCard`). Además botón `Gestionar` y pill `♥ Guardado` con bordes duros `#757370`, carácter literal `♥` en lugar de icono vectorial, y foto dentro de caja blanca. |
| 17 | `p14-reservations` | **P14 · Reservas** | **Rediseño alto** | **Tanda 2** | Badge `Pendiente` con contorno duro amarillo/marrón; párrafos densos de condiciones comerciales repetidos por tarjeta sin separación visual; miniatura en caja blanca; lienzo lavado y header rígido. |
| 18 | `p14a-reservation-payment` | **P14A · Pago de reserva** | **Rediseño alto** | **Tanda 2** | Input `Monto a pagar` plano sin ícono ni borde definido (ni formato visual claro); pills de método de pago, `Completar verificación 3DS` y `Volver a reservas` con bordes duros wireframe; subcaja `Verificación 3DS` anidada y CTA deshabilitado con bajo contraste visual. |
| 19 | `p15-order-tracking` | **P15 · Seguimiento de pedido** | **Rediseño medio-alto** | **Tanda 2** | Nodos del timeline dibujan caracteres literales (`✓`, `•`, `○`) dentro de círculos con borde oscuro duro en lugar de iconos vectoriales `Icon`; tarjetas apiladas con jerarquía plana sobre lienzo lavado; banner inferior del PIN rozando visualmente el dock. |
| 20 | `p16-history` | **P16 · Historial** | **Rediseño alto** | **Tanda 2** | Dos tarjetas KPI apiladas a ancho completo desperdiciando alto vertical (en móvil deben formar fila 2 columnas compactas); tabs `Compras / Operaciones`, botón `Filtrar` y paginación `Anterior / Siguiente` con bordes duros `#757370`; lienzo lavado. |
| 21 | `p17-notifications` | **P17 · Notificaciones** | **Rediseño alto** | **Tanda 2** | Tarjetas de notificaciones no leídas dibujan un **borde gris oscuro duro alrededor de toda la tarjeta** (`borderInteractive` en `contentStyle`, generando doble borde con `SurfaceCard`!); botón `Marcar como leída` flotando centrado sin alineación natural; tabs `Todas / No leídas` con borde duro. |
| 22 | `p18-profile` | **P18 · Mi perfil** | **Rediseño alto** | **Tanda 2** | Avatar circular `CM` y botón `Editar datos personales` con borde gris duro `#757370`; 4 mini-tarjetas anidadas dentro de la tarjeta de puntuación creando doble borde; tarjeta legal Ley 1581 en texto corrido denso (conviene presentar accesos/resumen limpio); lienzo lavado. |
| 23 | `p18a-edit-profile` | **P18A · Editar datos personales** | **Rediseño alto** | **Tanda 2** | Inputs planos blancos casi invisibles sobre la tarjeta (`borderSubtle` blanco sobre fondo claro, sin ícono izquierdo ni contraste de campo); botón `Cancelar` con borde gris duro wireframe; copy de "esta previsualización" innecesariamente técnico. |
| 24 | `p30-company-dashboard` | **P30 · Panel comercial B2B** | **Rediseño crítico** | **Tanda 2** | `CompanyTopbar` móvil sin botones de tema ni accesibilidad, con borde inferior rígido y badge `Demo` encimado bajo presión de espacio; `CompanyBottomDock` **sin blur/opacidad suficiente hace ilegibles los labels** sobre el botón verde `Abrir catálogo e inventario`; KPIs y `Órdenes recientes` sobre lienzo lavado `#E5E2DC`. |
| 25 | `p31-company-inventory` | **P31 · Catálogo e inventario B2B** | **Rediseño alto** | **Tanda 2** | Mismo topbar rígido y dock ilegible; 3 tarjetas de acceso rápido en grilla 2 columnas dejan un hueco huérfano a la derecha; botones `Editar` con contorno duro `#757370`; falta jerarquía clara entre acciones y lista. |
| 26 | `p31a-product-form` | **P31A · Registrar o modificar producto** | **Rediseño crítico** | **Tanda 2** | Inputs (`Nombre`, `Precio`, `Stock`, `Descripción`), botón `Nuevo producto` y chips de producto/categoría con bordes duros wireframe `#757370` sin íconos izquierdos; **`Switch` en color teal `#009688` fuera de marca**; `CompanyBottomDock` se superpone haciendo ilegible el switch `Producto personalizado`; topbar duplica título. |
| 27 | `p31b-product-media` | **P31B · Multimedia de producto** | **Rediseño alto** | **Tanda 2** | Título `Gestionar multimedia` duplicado en topbar y cuerpo; botones `Añadir imagen de muestra`, `Subir`, `Bajar` y chips de selector con bordes duros wireframe; filas de imagen como cajas blancas dentro de tarjeta blanca; dock sin cristal calibrado. |
| 28 | `p31c-stock-control` | **P31C · Control de stock** | **Rediseño crítico** | **Tanda 2** | Título `Control de stock` duplicado en topbar y cuerpo; campo `Buscar producto` es una caja rectangular con borde gris duro **sin ícono de lupa** (desconectado del `SearchBar` de `P01`); producto seleccionado pintado con bloque verde plano y contorno oscuro duro; input de stock con borde duro; dock tapa contenido al hacer scroll. |

**Resumen numérico:**
- **1** pantalla referencia intacta (`P01`).
- **2** pantallas alineadas con ajuste menor de lienzo (`P02`, `P02A`).
- **5** pantallas Auth a rediseñar en **Tanda 1** (`P03`, `P03A`, `P03B`, `P04`, `P04B`).
- **20** pantallas secundarias Comprador + Empresa B2B a rediseñar en **Tanda 2** (`P10–P18A` y `P30–P31C`).

---

## 3. Dirección de Arte Unificada (100% alineada con `P01` y Estándar v1.2)

### 3.1 Compatibilidad crítica de tokens y tests (NO ROMPER)

> **Regla inviolable:** `__tests__/unit/tokensContrast.test.ts` verifica con igualdad estricta:
> - `SEMANTIC_TOKENS.light.bgCanvas === '#E5E2DC'` y `SEMANTIC_TOKENS.dark.bgCanvas === '#191917'`
> - `SEMANTIC_TOKENS.light.accentBg === '#9CC22A'` y `SEMANTIC_TOKENS.dark.accentBg === '#9CC22A'`
> - `SEMANTIC_TOKENS.light.accentText === '#4F660E'` y `linkOnCanvas === '#4F660E'`
> - Valores sólidos exactos en `reducedTransparency` (`#EFECE9`, `#F0EDE9`, `#F4F2EF`, `#E3EAC8`, `#242522`, `#222320`, `#2E302C`, `#333C1D`)
> - Contrastes `>= 4.5:1` en `light`/`dark`, `>= 7:1` en `light+high-contrast`/`dark+high-contrast` y `>= 3:1` WCAG 1.4.11.
> - **`P01HomeScreen.tsx` NO SE TOCA.**

**Cómo unificar el lienzo sin tocar `SEMANTIC_TOKENS` ni romper tests:**
- Exportar un helper puro opcional en `src/theme/tokens.ts` (ej. `getEditorialCanvasColor(mode, colors.bgCanvas)`):
  - `light`: `'#D7CFCC'` (idéntico a `P01HomeScreen.tsx` línea 157; contraste verificado: `#1B1B19` = `11.5:1`, `#575551` = `4.68:1`, `#4F660E` = `4.54:1` — todo `>= 4.5:1` AA).
  - `dark`: `'#262626'` (idéntico a `P01HomeScreen.tsx` línea 157; contraste `#F4F4F2` = `13.6:1`, `#A6A7A2` = `5.8:1`, `#A8D030` = `8.3:1` — todo `>= 4.5:1` AA).
  - `light+high-contrast` y `dark+high-contrast`: retorna exactamente `colors.bgCanvas` (`#F2F0EC` / `#0B0B0A`, `>= 7:1` AAA).
- Aplicar `getEditorialCanvasColor` por defecto en `ScreenContainer` (cuando no se pasa `backgroundColor` explícito) y en los encabezados sin línea divisoria (`BuyerHeader`, `CompanyTopbar`). `P01` mantiene su prop explícito exactamente intacto.

### 3.2 Sistema de Superficies, Cristal Sutil y Profundidad (4 Modos)

| Elemento | `light` (Estándar) | `dark` (Estándar) | `light+high-contrast` / `dark+high-contrast` | `reducedTransparency` |
| :--- | :--- | :--- | :--- | :--- |
| **Lienzo base** | `#D7CFCC` (piedra cálida editorial) | `#262626` (carbón mate editorial) | `#F2F0EC` / `#0B0B0A` | `#D7CFCC` / `#262626` (sólido) |
| **Tarjeta / Panel principal (`SurfaceCard variant="surface"`)** | `rgba(255,255,255,0.56)` + `blur(14px)` + borde `1px rgba(255,255,255,0.82)` + brillo superior interior `inset 0 1px 0 rgba(255,255,255,0.70)` + sombra suave `0 8px 24px rgba(27,27,25,0.06)` | Gradiente `rgba(54,54,50,0.68) → rgba(34,34,32,0.66)` + `blur(14px)` + borde `1px rgba(255,255,255,0.13)` + luz cenital `inset 0 1px 0 rgba(255,255,255,0.12)` | Sólido `#FFFFFF` / `#141513`, **blur `0`**, **borde `2px`** `#1B1B19` / `#D4D6CE`, sombra `0` | Sólido `#EFECE9` / `#242522`, **blur `0`**, borde `1px` sólido |
| **Input / Campo de texto (`>= 48px`)** | Fondo elevado `rgba(255,255,255,0.76)` (reposo) → `#FFFFFF` (foco); borde reposo **`1px rgba(27,27,25,0.14)`** (`colors.divider`); foco **`2px colors.focusRing`**; error `2px colors.statusDangerBorder`. **Cero `borderInteractive` en reposo.** | Fondo `rgba(255,255,255,0.06)` o `colors.bgSubtle` (`rgba(48,48,45,0.72)`); borde reposo **`1px rgba(255,255,255,0.15)`** (`colors.borderSubtle`); foco **`2px colors.focusRing`**. | Fondo `#FFFFFF` / `#1C1E1B`, borde **`2px colors.borderInteractive`** siempre (`>= 7:1`) | Fondo sólido `colors.bgSubtle` (`#F4F2EF` / `#2E302C`), borde `1px colors.divider` |
| **Botón Primario (CTA)** | Fondo `#9CC22A`, texto/icono `#141510`, radio `9999`, altura `>= 48–50px`, sin borde | Fondo `#9CC22A`, texto/icono `#141510`, radio `9999`, altura `>= 48–50px` | Fondo `#9CC22A` / `#B9E82E`, texto `#000000`, borde `2px colors.borderInteractive` | Idéntico (ya es sólido) |
| **Botón Secundario (Cristal sutil)** | Fondo `rgba(255,255,255,0.66)` (`colors.bgSurface` / `bgSubtle`), borde **`1px rgba(27,27,25,0.14)`** (`colors.divider`) o `colors.borderSubtle` + sombra mínima `headerButton`. **Eliminar `borderInteractive` duro en reposo.** | Fondo `rgba(255,255,255,0.07)` / `colors.bgSubtle`, borde **`1px rgba(255,255,255,0.16)`** (`colors.divider`) | Fondo sólido `#FFFFFF` / `#1C1E1B`, borde **`2px colors.borderInteractive`** | Fondo sólido `colors.bgSubtle`, borde `1px colors.divider` |
| **Chip / Tab Activo** | Fondo `colors.bgAccentSoft`, borde **`1.5px colors.accentIcon`** (mismo patrón aprobado de `P02 CategoryFilterChips`), texto `colors.textPrimary` SemiBold | Fondo `colors.bgAccentSoft`, borde **`1.5px colors.accentIcon`**, texto `colors.textPrimary` SemiBold | Fondo `colors.accentBg`, texto `colors.accentOnBg`, borde `2px colors.borderInteractive` | Fondo sólido `#E3EAC8` / `#333C1D`, borde `1.5px colors.accentIcon` |
| **Dock flotante (Comprador y B2B)** | Cápsula `RADII.pill`, altura `64px`, `backdropFilter: blur(24px) saturate(180%)`, fondo translúcido calibrado con **alta legibilidad** (en B2B usar `rgba(246,245,241,0.78)` o reutilizar exacto motor cristal de `BottomDock` + `paddingBottom: 112` garantizado), brillo interior `inset 0 1px 0` | Cápsula `RADII.pill`, `rgba(34,34,32,0.72)` + `blur(24px) saturate(180%)` + borde `rgba(255,255,255,0.22)` | Sólido `#FFFFFF` / `#111210`, borde `2px`, `blur 0` | Sólido `colors.bgDock` (`#F0EDE9` / `#222320`), `blur 0` |
| **Modales y Sheets (`AccessibleModal`)** | **Siempre 100% sólidos** (`#F6F5F1` light / `#222220` dark) con scrim `rgba(0,0,0,0.55)`. Jamás cristal transparente en modales para impedir mezcla de texto con el fondo. | Igual | Sólido `#FFFFFF` / `#141513`, borde `2px` | Sólido |

### 3.3 Reglas Anti-Cliché, Tipografía, Motion y 4+1 Estados Obligatorios
- **Cero cajas anidadas redundantes:** dentro de un `SurfaceCard`, separar bloques con divisores finos `1px` (`colors.divider`) y espaciado (`12–16px`), no metiendo tarjetas blancas dentro de tarjetas blancas. Solo usar un bloque tintado (`bgSubtle` sin sombra, radio `12–14px`) cuando exista una razón semántica real (resumen legal, stock, nota de seguridad).
- **Cero cajas grises/blancas detrás de fotos de producto:** igual que `ProductCard` de `P01`, renderizar `SafeImage` directamente sobre `SurfaceCard` (`backgroundColor: 'transparent'`), con padding interior limpio.
- **Formato oración en el 100% de los textos:** prohibido `textTransform: 'uppercase'` y mayúsculas sostenidas (salvo `ZENVU`, `COP`, `IVA`, `OTP`, `PIN`, `PSE`, `3DS`, `KYC`, `PQRS`, `ARCO`, `PDF`).
- **Números tabulares (`TABULAR_NUMS_STYLE`)** en todos los precios COP, conteos, KPIs, porcentajes, OTPs y fechas.
- **Motion GPU (Emil Kowalski / `emil-design-eng`):** animar únicamente `transform` (`scale`, `translateY`, `translateX`) y `opacity` con `MOTION_EASING.easeOutCubic` / `easeOutQuint` (`120–220ms`), nunca animar `height`/`padding`/`borderWidth`, y degradar a `0ms` en `reduceMotion === true` (`prefers-reduced-motion`).
- **4+1 Estados obligatorios en todas las pantallas:** `ideal`, `loading` (skeleton proporcional sobre tarjetas cristalinas), `empty` (icono vectorial + título + descripción breve + CTA), `error` (mensaje accionable + reintentar), `offline` (`OfflineBanner`), **más resistencia a datos largos** (`numberOfLines`, `minWidth: 0`, `flexShrink: 1`, precios `flexShrink: 0`, `0px` overflow horizontal en `320px` y `fontScale <= 200%`).

---

## 4. Especificación Accionable para `sebastian-mobile` — 2 Tandas Atómicas

---

### TANDA 1 — Módulo Auth (`P03`, `P03A`, `P03B`, `P04`, `P04B` + `src/components/auth/` + base compartida)

#### A. Ajustes transversales base (impacto limpio en Tanda 1 y Tanda 2)
1. **`src/theme/tokens.ts`:** añadir helper exportado `getEditorialCanvasColor(mode: VisualMode, fallbackCanvas: string): string` que devuelva `'#D7CFCC'` en `light`, `'#262626'` en `dark`, y `fallbackCanvas` en alto contraste (sin modificar ningún valor de `SEMANTIC_TOKENS`).
2. **`src/components/navigation/ScreenContainer.tsx`:** cuando `backgroundColor` no se pase explícitamente, usar `getEditorialCanvasColor(mode, colors.bgCanvas)` (conservar `P01HomeScreen.tsx` intacta).
3. **`src/components/ui/Button.tsx`:**
   - Para `variant="secondary"`:
     - `backgroundColor`: en `isHighContrast` usar `colors.bgSubtle`; en `light` usar `rgba(255, 255, 255, 0.62)` (o `colors.bgSurface` sólido si `reduceTransparency`); en `dark` usar `colors.bgSubtle`.
     - `borderColor`: **`isHighContrast ? colors.borderInteractive : isDark ? colors.borderSubtle : colors.divider`** (elimina el contorno gris duro en toda la app manteniendo contraste y definición táctil).
     - En web con `!isHighContrast && !reduceTransparency`, aplicar sutil `backdropFilter: 'blur(10px)'` y `boxShadow` suave en `secondary` para tacto cristalino coherente con `P01`.

#### B. Componentes compartidos de `src/components/auth/`
1. **`AuthMobileSheet.tsx` y `AuthSplitShell.tsx` (Móvil `< 768px`):**
   - **Reemplazar la placa pegada al borde inferior** por una **tarjeta flotante cristalina (`SurfaceCard variant="surface"`, `borderRadius: RADII.hero` = `22px`, `elevation="card"`)** dentro de márgenes laterales reales (`paddingHorizontal: responsive.isCompact ? 12 : 16`, `paddingBottom: Math.max(20, insets.bottom + 12)`), centrada verticalmente con respiro natural sobre el lienzo editorial `#D7CFCC` / `#262626`.
   - Mantener `AuthMobileSheet` exportado por compatibilidad de imports/tests (puede envolver `SurfaceCard` internamente con `borderRadius={RADII.hero}` y padding `20px` en `390px` / `16px` en `320px`).
   - En `AuthSplitShell`:
     - Permitir que `P03` rinda sin tarjeta pesada rodeando todo el contenido o con composición **1 sola vista equilibrada** (emblema editorial arriba/centro + tarjeta cristalina compacta de acciones abajo, o una composición limpia de 3 tercios: cabecera discreta → bloque de marca + propuesta → tarjeta cristalina de acciones).
     - Conservar `>= 1024px` (split 2 columnas `<= 100dvh`) intacto y sin regresiones.
2. **`AuthShellHeader.tsx` (Móvil `< 768px`):**
   - Mantener los 3 botones circulares `44×44` idénticos a `AppHeader` de `P01` (`Volver` a la izquierda; `Tema` + `Accesibilidad` a la derecha).
   - Cuando `showBrandInMobileHeader={true}` (útil en `P03A`, `P03B`, `P04`, `P04B` para ahorrar espacio vertical y lograr un header limpio con volver + marca), renderizar en la zona central `ZenvuLogo variant="stacked" compact showTagline={false}` (o `Z ZENVU` horizontal compacto en `320px`) exactamente con el estilo de `P01`, liberando ~90px verticales para que el formulario respire arriba del pliegue.
3. **`AuthBrandLockup.tsx`:**
   - Mantener el emblema oficial `Z / ZENVU / Crafted for few` **sin fondo negro ni caja detrás**; ajustar las proporciones para que en `P03` (`variant="hero"`) sea protagonista sereno y proporcionado (`390px`: isotipo `58×64`, wordmark limpio, tagline `12px`), y en vistas secundarias (`P03A/P03B/P04/P04B`) no empuje el formulario hacia abajo.
4. **`AuthTextField.tsx`:**
   - Altura mínima fija `minHeight: compact ? 46 : 48` (siempre `>= 48px` en móvil).
   - **Superficie elevada y borde suave en reposo:**
     - `backgroundColor`: en `isHighContrast` → `colors.bgSubtle`; en `light` → `isFocused ? '#FFFFFF' : 'rgba(255, 255, 255, 0.78)'` (sólido `#F4F2EF` si `reduceTransparency`); en `dark` → `isFocused ? 'rgba(58, 59, 54, 0.92)' : 'rgba(46, 48, 44, 0.72)'` (sólido `#2E302C` si `reduceTransparency`).
     - `borderColor`:
       - `hasError` → `colors.statusDangerBorder` (`2px`)
       - `isFocused` → `colors.focusRing` (`2px`)
       - reposo → **`isHighContrast ? colors.borderInteractive : isDark ? colors.borderSubtle : colors.divider`** (`1px` normal / `2px` HC).
   - `borderRadius: RADII.lg` (`14px`), `paddingLeft: 14`, `gap: 10`, icono izquierdo (`leadingIcon`) coloreado en `isFocused ? colors.accentIcon : colors.textSecondary` (18px).
   - Toggle ver/ocultar contraseña en `44×44` limpio y centrado a la derecha.
5. **`AuthCheckbox.tsx` y `AuthOtpInput.tsx`:**
   - `AuthCheckbox`: caja `20×20` (`borderRadius: 6`) con borde en reposo `isHighContrast ? colors.borderInteractive : isDark ? 'rgba(255,255,255,0.28)' : 'rgba(27,27,25,0.28)'` (claro, nítido, sin sentirse wireframe grueso); al marcarse usa `colors.accentBg` + check `#141510`.
   - `AuthOtpInput`: celdas `minHeight: 50` (móvil), `borderRadius: RADII.lg` (`14px`), fondo elevado igual a `AuthTextField`, borde reposo suave (`isHighContrast ? colors.borderInteractive : isDark ? colors.borderSubtle : colors.divider`), borde al llenar `1.5px colors.accentIcon`, borde en foco `2px colors.focusRing`.

#### C. Especificación pantalla por pantalla — Tanda 1
1. **`P03 · Accede a ZENVU` (`src/screens/p03-auth-landing/P03AuthLandingScreen.tsx`):**
   - **Meta visual:** **1 sola vista equilibrada en `390×844` (y limpia en `320×568`) sin scroll innecesario**, con jerarquía editorial idéntica a `P01`.
   - **Zona superior:** `AuthShellHeader` discreto (botón volver circular `44×44` a la izquierda; tema + accesibilidad `44×44` a la derecha).
   - **Zona central (sobre el lienzo cálido/carbón, sin caja):** emblema oficial `AuthBrandLockup variant="hero"` (`Z / ZENVU / Crafted for few`, sin fondo negro) + titular `Accede a ZENVU` (`<h1>`, `Plus Jakarta Sans` 700, `26px`) + propuesta breve de **1–2 líneas máximo** (`"Compra con respaldo legal o gestiona tu tienda verificada."`, centrada, `maxWidth: 300`, `colors.textSecondary`).
   - **Eliminar en móvil los 3 bullets largos de `DEFAULT_AUTH_GUARANTEES`** del cuerpo principal (se mantienen en el panel editorial de escritorio `>= 1024px`, y los detalles legales viven en el modal `Ver condiciones de uso`).
   - **Zona inferior (tarjeta cristalina flotante `SurfaceCard variant="surface"`, `borderRadius: 22`, `padding: 18`, `gap: 12`):**
     1. CTA principal verde lima sólido (`#9CC22A` / `#141510`, `minHeight: 50`, `RADII.pill`): `Iniciar sesión →`.
     2. Botón secundario cristal sutil (`variant="secondary"`, `minHeight: 48`, `RADII.pill`, sin borde negro duro): `Crear cuenta`.
     3. Acción discreta (`variant="ghost"`): `Recuperar contraseña` (`colors.accentText`).
   - **Pie legal discreto bajo la tarjeta** (sin saturar): fila compacta con `Ver condiciones de uso` (abre `TermsSummaryModal` sólido) · `Seguir como invitado`.
   - Mantener intactos `returnContextLabel`, `activeSession` y los 5 estados `uiState`.

2. **`P03A · Iniciar sesión` (`src/screens/p03a-login/`):**
   - **Header limpio:** `AuthShellHeader` con `showBrandInMobileHeader={true}` (volver circular + marca compacta `Z ZENVU` en el centro + tema/accesibilidad a la derecha) — elimina el doble encabezado vertical y sube el formulario al centro natural de la pantalla.
   - **Eliminar definitivamente:**
     - El `mobileHeadingBlock` con borde izquierdo verde de `4px` y caja blanca anidada.
     - El botón `Acceso rápido demo` de ancho completo en verde suave con borde duro.
   - **Tarjeta cristalina flotante (`SurfaceCard variant="surface"`, `borderRadius: 22`, `padding: 20`, `gap: 14`):**
     - Fila superior limpia: `<h1>` **`Iniciar sesión`** (`24px`, `Plus Jakarta Sans` 700) a la izquierda + pill compacto discreto **`Acceso rápido demo`** (altura `36px` visual / `44px` hitSlop, superficie cristalina `bgSubtle`, borde `1px colors.divider`, icono `sparkle` `13px`, abre `DemoRolePopover` en `AccessibleModal` sólido) alineado a la derecha; subtítulo de 1 línea debajo (`"Ingresa con tu correo para identificar tu rol."`).
     - **`LoginFormFields.tsx`:**
       - `Correo electrónico`: `AuthTextField` `minHeight: 48`, **`leadingIcon={<AuthIcon name="mail" size={18} ... />}`**.
       - `Contraseña`: `AuthTextField` `minHeight: 48`, **`leadingIcon={<AuthIcon name="lock" size={18} ... />}`**, toggle ver/ocultar `44×44`.
       - Fila auxiliar equilibrada: `Recordarme` (`checked={false}` inicial) a la izquierda + `¿Olvidaste tu contraseña?` discreto a la derecha.
       - CTA principal sólido verde lima (`minHeight: 50`, `RADII.pill`): `Ingresar`.
     - **`SocialAuthRow.tsx`:** botones `Google`, `Apple`, `Facebook` con estilo **cristal sutil** (fondo `bgSubtle`, borde `1px colors.divider` en light / `colors.borderSubtle` en dark, `2px colors.borderInteractive` solo en alto contraste, `RADII.lg`), sin bordes duros negros.
     - Pie limpio dentro o bajo la tarjeta: `¿Aún no tienes cuenta? Crear cuenta`.

3. **`P03B · Registro` (`src/screens/p03b-register/`):**
   - **Header limpio:** `AuthShellHeader` con `showBrandInMobileHeader={true}` + tarjeta cristalina flotante (`SurfaceCard`, `borderRadius: 22`, `padding: 18–20`).
   - **`AuthStepper`:** mantener los 3 pasos (`1 Datos` · `2 Verificación` · `3 Finalizar`), suavizando círculos inactivos con `colors.divider` en vez de `borderInteractive`.
   - **Paso 1 (`RegisterStepPersonal.tsx`):**
     - `RegistrationRoleSelector` (`Comprador` | `Empresa / Vendedor`): cápsula segmentada cristalina (`bgSubtle`, `borderRadius: RADII.lg`, padding `4px`); pestaña activa con fondo `colors.bgAccentSoft`, borde `1.5px colors.accentIcon` (en vez de contorno duro).
     - Todos los `AuthTextField` (`minHeight: 48`) con **`leadingIcon`**: `Nombre comercial` (`store`), `Nombre completo / de contacto` (`user` / `profile`), `Correo electrónico` (`mail`), `Contraseña` (`lock`), `Confirmar contraseña` (`lock`).
     - Añadir `marginBottom: 4` al grupo `passwordGroup` para que `PasswordStrengthMeter` respire claramente antes de `Confirmar contraseña`.
   - **Paso 2 (`RegisterStepVerification.tsx`):**
     - Tarjeta resumen compacta arriba (`bgSubtle`, `borderRadius: RADII.lg`, sin doble borde).
     - **Tarjeta agrupada limpia de consentimientos Ley 1581** (`backgroundColor: colors.bgSubtle`, `borderColor: colors.divider`, `borderRadius: RADII.lg`, `padding: 12`, divisores internos finos `1px` entre las 3 casillas):
       1. Términos y mandato comercial (`false` por defecto) + enlace discreto `Ver resumen` → `Ley1581Modal` sólido.
       2. Tratamiento de datos personales Ley 1581 (`false` por defecto) + enlace discreto `Ver derechos ARCO` → `Ley1581Modal` sólido.
       3. Novedades y ofertas opcional (`false` por defecto).
       - Cero paredes de texto; las 3 casillas siguen siendo independientes y desmarcadas por defecto (`DEFAULT_LEY_1581_CONSENTS`).
   - **Paso 3 (`RegisterStepComplete.tsx`):** confirmación sobria con icono verde verificado y CTA verde lima.

4. **`P04 · Recuperar contraseña` y `P04B · Validar OTP y nueva clave`:**
   - Header limpio `AuthShellHeader` con `showBrandInMobileHeader={true}` + tarjeta cristalina flotante `SurfaceCard`.
   - **`P04`:** eliminar el espacio vertical hueco del `justifyContent: 'space-between'` exagerado en móvil (usar `gap: 16` natural dentro de la tarjeta flotante centrada), pasar `leadingIcon={<AuthIcon name="mail" size={18} ... />}` al input de correo (`minHeight: 48`), mantener callout anti-enumeración sutil (`bgSubtle` + borde `colors.divider`) y CTA `Enviar código` (`minHeight: 50`).
   - **`P04B`:** `AuthOtpInput` con celdas cristalinas suaves (sin bordes duros en reposo) + contador `Reenviar en 00:45` alineado limpio, `ResetPasswordFields` con **`leadingIcon={<AuthIcon name="lock" size={18} ... />}`** en ambos campos (`minHeight: 48`) y respiro claro entre `PasswordStrengthMeter` y `Confirmar contraseña`, más CTA `Guardar nueva clave`.

---

### TANDA 2 — Pantallas Secundarias Desalineadas (Comprador `P10–P18A` + Empresa B2B `P30–P31C` + ajuste lienzo `P02`/`P02A`)

#### A. Elevación de Shells y Primitivos Compartidos (máximo apalancamiento visual)

1. **`src/components/ui/SwitchSettingRow.tsx`:**
   - Corregir el bug teal en `react-native-web`: pasar `activeThumbColor={colors.accentOnBg}` (via prop web-safe) y `trackColor={{ false: isHighContrast ? colors.borderInteractive : isDark ? 'rgba(255,255,255,0.22)' : 'rgba(27,27,25,0.20)', true: colors.accentBg }}`, `thumbColor={value ? colors.accentOnBg : isDark ? '#F4F4F2' : '#FFFFFF'}`. Cero verde-azulado fuera de paleta.

2. **`src/components/buyer/BuyerHeader.tsx` y `BuyerPageLayout.tsx`:**
   - **Header móvil (`< 768px`) idéntico al acabado de `P01 AppHeader`:**
     - **Eliminar `borderBottomWidth: StyleSheet.hairlineWidth`** y el fondo forzado `colors.bgCanvas` (dejarlo transparente sobre el lienzo editorial `#D7CFCC` / `#262626`, igual que `P01`).
     - En `variant="default"`: mostrar `ZenvuLogo variant="stacked" compact={responsive.isCompact} showTagline` (`Crafted for few`) centrado, con equilibrio visual izquierda/derecha (placeholder simétrico o botón contextual cuando corresponda, sin chocar).
     - En `variant="detail"` (`P11A`): mantener `←` circular `44×44` + título contextual centrado `Plus Jakarta Sans` 600 + carrito/tema/accesibilidad sin línea divisoria rígida.
     - En `BuyerPageLayout`: mantener `paddingTop: 8–12`, `gap: 14`, `paddingBottom: 112 + insets.bottom` cuando hay dock.

3. **`src/components/buyer/BuyerProductCard.tsx`:**
   - **Alinear con `ProductCard` de `P01`:** quitar `backgroundColor: colors.bgSubtle` en `SafeImage` (`P11` dejará de mostrar el recuadro blanco artificial detrás de las fotos; la imagen respira directamente sobre `SurfaceCard`), reducir `showPillBackground` del favorito a estilo limpio sin caja pesada (igual que `P01`), y dejar que el botón `En carrito (1)` herede el nuevo `Button secondary` cristalino sin borde duro.

4. **`src/components/buyer/QuantityStepper.tsx`:**
   - Cambiar `borderColor: colors.borderInteractive` por `isHighContrast ? colors.borderInteractive : isDark ? colors.borderSubtle : colors.divider`, usando cápsula limpia `RADII.pill` y fondo `bgSubtle` cristalino.

5. **Campo unificado para formularios Buyer/Company (`>= 48px` + ícono izquierdo):**
   - Reutilizar `AuthTextField` o crear un primitivo ligero equivalente (o extender `TextInput` wrapper compartido en `src/components/ui/TextField.tsx` / helper) con la **misma receta exacta de Tanda 1**: `minHeight: 48`, `RADII.lg` (`14px`), fondo elevado (`rgba(255,255,255,0.78)` light / `rgba(46,48,44,0.72)` dark), borde reposo `1px colors.divider` (`colors.borderSubtle` dark, `2px borderInteractive` HC), foco `2px colors.focusRing` e **ícono a la izquierda** (`18px`) en todos los formularios:
     - `P12A` (cupón: icono etiqueta/sparkle),
     - `P12B` (nombre: `profile`, dirección: `location`/pin, ciudad: `map`/store, teléfono: `phone`),
     - `P14A` (monto COP: prefijo `$` o icono billetera),
     - `P18A` (nombre, correo, teléfono, dirección con sus iconos respectivos),
     - `P31A` (nombre producto, precio `$`, stock caja, descripción),
     - `P31C` (buscador en cápsula estilo `SearchBar` de `P01` con **icono lupa `search`** a la izquierda + stock con icono `package`).

6. **`src/components/company/CompanyTopbar.tsx`, `B2BWorkspaceShell.tsx` y `CompanyBottomDock.tsx`:**
   - **`CompanyTopbar` móvil (`< 768px`) alineado con `P01 AppHeader`:**
     - **Eliminar línea divisoria rígida** (`borderBottomWidth`) y fondo `#E5E2DC` plano; integrarlo limpio sobre el lienzo editorial `#D7CFCC` / `#262626`.
     - **Incorporar los controles circulares `44×44` de Tema (`sun`/`moon`) y Accesibilidad (`accessibility` + `AccessibilityPopover`)** a la derecha — exactamente igual que `AppHeader`, `AuthShellHeader` y `BuyerHeader` — para que el módulo empresa no pierda acceso al cambio de tema ni accesibilidad en móvil.
     - A la izquierda/centro: bloque sobrio de tienda (`Z` mini isotipo o nombre comercial `TechStore` + subtítulo corto `Tienda verificada`, con pill sutil `Demo` inline solo si cabe sin compresión). **NO repetir el `<h1>` del cuerpo en el topbar móvil** (el `<h1>` vive una sola vez en el encabezado de cada vista `P30–P31C`, eliminando las duplicaciones de `Gestionar multimedia` y `Control de stock`, conservando `<h1>` único en DOM para accesibilidad).
   - **`CompanyBottomDock` (corrección crítica de legibilidad y estética):**
     - Adoptar exactamente la **arquitectura de cápsula cristalina flotante de `BottomDock.tsx` (`P01`)**:
       - `height: 64`, `borderRadius: RADII.pill`, `left: sideInset`, `right: sideInset`, `bottom: 16 + insets.bottom`.
       - Web: `backdropFilter: 'blur(24px) saturate(180%)'`, `WebkitBackdropFilter: 'blur(24px) saturate(180%)'`, `boxShadow` con brillo interior `inset 0 1px 0` y fondo **con opacidad calibrada para lectura nítida** (`rgba(246, 245, 241, 0.78)` en light / `rgba(34, 34, 32, 0.76)` en dark; sólido en `reducedTransparency || isHighContrast`).
       - Nativo: `BlurView intensity={65}` + sheen superior `1px`.
       - Tab activo: **pill `RADII.pill`** (`backgroundColor: colors.bgAccentSoft`, borde `1px colors.accentIcon` sutil en normal / `2px colors.borderInteractive` en HC), texto/icono en `colors.textPrimary` (light) / `colors.accentText` (dark).
   - **`B2BWorkspaceShell`:** asegurar `paddingBottom: 120 + insets.bottom` en el `ScrollView` móvil (y `scrollPaddingBottom: 120` en web) para que ningún CTA ni último switch (`Producto personalizado` en `P31A`, botón `Abrir catálogo e inventario` en `P30`) quede atrapado bajo el dock al llegar al final del scroll.

#### B. Correcciones concretas por pantalla — Tanda 2

| Grupo | Pantallas | Cambios concretos obligatorios (sin romper props, callbacks, RBAC ni leyes) |
| :--- | :--- | :--- |
| **Públicas ajuste menor** | `P02`, `P02A` | Heredan automáticamente el lienzo editorial `#D7CFCC` / `#262626` desde `ScreenContainer` y el nuevo `Button secondary` cristalino. Verificar contraste y `100dvh` desktop sin cambios de layout. |
| **Comprador núcleo** | `P10` | Espaciado móvil `gap: 12` (en vez de `6px`); eliminar texto obsoleto `"Disponible próximamente"` en el KPI de Notificaciones (conectar/etiquetar limpio `"Sin leer"` o conteo real); en `Accesos rápidos` usar filas limpias con divisores `1px` o sub-tiles sutiles sin bordes pesados; conservar scoring explicable, badges y modal `Mi perfil`. |
| **Comprador catálogo y ficha** | `P11`, `P11A` | En `P11`: chips activos con estilo `P02` (`borderColor: colors.accentIcon`, nunca `borderInteractive`); botones `Ordenar` y `Filtrar` heredan cristal sutil; `BuyerProductCard` sin caja blanca detrás de la foto. En `P11A`: galería y miniaturas sin caja recortada dura ni borde oscuro; sección de vendedor integrada con divisor fino en lugar de doble caja blanca. |
| **Pedidos y Carrito** | `P12`, `P12A` | En `P12`: control segmentado `Activos / Historial / Reservas` en cápsula cristalina (`bgSubtle`, pill activo `bgAccentSoft` + `1.5px accentIcon`, sin borde negro); miniaturas limpias sobre superficie. En `P12A`: `QuantityStepper` cristalino sin borde duro; input cupón `>= 48px` con ícono izquierdo; alinear `Quitar` en la fila inferior derecha del ítem junto al stepper; botón `Vaciar carrito` en `variant="ghost"` o `secondary` cristalino discreto. |
| **Checkout y Pagos** | `P12B`, `P12C` | En `P12B`: stepper `Carrito / Checkout / Pago` en pills suaves (`accentIcon` en activo); consolidar la información legal obligatoria (Ley 1480/2439: plazo máximo `<= 30 días`, retracto `5 días hábiles`, reembolso `<= 15 días`) en filas limpias con ícono + divisor `1px` dentro de la tarjeta del vendedor **sin subcajas blancas anidadas**; inputs de dirección/contacto `>= 48px` con ícono izquierdo; casilla de confirmación usando el mismo estilo de `AuthCheckbox` con icono vectorial `check`. En `P12C`: chips de método de pago (`Tarjeta`, `PSE`, `Wompi`, `Mercado Pago`, `ePayco`) con `accentIcon` al seleccionar (cero `borderInteractive`); reemplazar cajas anidadas por bloques con divisor limpio y microcopy conciso (manteniendo transparencia PCI-DSS tokenizada y verificación 3DS obligatoria). |
| **Favoritos (Bug crítico)** | `P13` | **Corregir layout de grilla 2 columnas:** calcular `cardWidth` responsivo (mismo cálculo probado de `P02CatalogScreen.tsx`: 2 cols en `360–767px`, 1 col en `320px` si `fontScale >= 1.5`, 3–4 cols en tablet/desktop) y aplicarlo en **`SurfaceCard style={{ width: cardWidth }}`** (NO en `contentStyle`). Quitar caja blanca tras foto; reemplazar `♥` textual por `<Icon name="heart-filled" />`; quitar `borderInteractive` en pill `Guardado` y botón `Gestionar`. |
| **Reservas y Abono** | `P14`, `P14A` | En `P14`: badge `Pendiente` usando `Badge` semántico sin contorno duro en modo normal (`statusBorderWidth` solo `2px` en HC); separar condiciones del vendedor con divisor fino `1px` y tipografía aireada; miniatura sin caja blanca. En `P14A`: input `Monto a pagar` `>= 48px` con prefijo `$` / icono y borde suave definido; métodos de pago y `Completar verificación 3DS` sin bordes duros; quitar subcaja blanca redundante de 3DS; CTA `Procesar abono` con estado deshabilitado legible. |
| **Seguimiento, Historial y Notificaciones** | `P15`, `P16`, `P17` | En `P15`: reemplazar caracteres literales `✓`, `•`, `○` del timeline por iconos vectoriales (`check`, punto limpio, anillo sutil) y quitar `borderInteractive` en nodos activos; garantizar `paddingBottom` sobrado para el banner del PIN. En `P16`: colocar los 2 KPIs (`Total compras` y `Operaciones`) en **fila 2 columnas compacta** en móvil (`390px`, stack en `320px` si `fontScale >= 1.5`); tabs `Compras / Operaciones`, `Filtrar` y paginación sin bordes duros. En `P17`: **eliminar el borde duro `borderInteractive` en `contentStyle` de tarjetas no leídas** (usar un punto indicador verde lima `8×8` + sutil tilde/etiqueta `No leída` en `accentText`); alinear `Marcar como leída` a la izquierda/derecha en fila compacta junto a la fecha (sin botón centrado flotante). |
| **Perfil y Edición** | `P18`, `P18A` | En `P18`: avatar `CM` con borde suave `1.5px colors.accentIcon` (cero `borderInteractive`); botón `Editar datos personales` cristal sutil; las 4 métricas dentro de `Puntuación del comprador` presentadas en grilla limpia `2×2` con fondo tintado suave `bgSubtle` sin bordes duros; tarjeta de derechos Ley 1581 más respirada y escaneable. En `P18A`: migrar los 4 campos (`Nombre completo`, `Correo electrónico`, `Teléfono`, `Dirección principal`) al input unificado `>= 48px` con **ícono izquierdo** (`profile`, `mail`, `phone`, `map-pin`) y borde definido suave; `Cancelar` en cristal sutil. |
| **Empresa B2B** | `P30`, `P31`, `P31A`, `P31B`, `P31C` | **`P30`:** hereda nuevo `CompanyTopbar` (con tema/a11y) y `CompanyBottomDock` cristalino legible; añadir espaciado seguro para que el CTA `Abrir catálogo e inventario` jamás choque con el dock. **`P31`:** reordenar las 3 acciones rápidas (`Registrar o modificar`, `Multimedia`, `Control de stock`) en **1 tarjeta destacada ancho completo + 2 tarjetas en fila** (o fila de 3 compactas en `390px`) eliminando el hueco huérfano; botones `Editar` cristal sutil sin borde duro. **`P31A`:** migrar `Nombre`, `Precio (COP)`, `Stock`, `Descripción` a inputs `>= 48px` con ícono izquierdo y borde suave; `Nuevo producto` y chips de categoría/producto sin bordes duros; `SwitchSettingRow` en verde lima ZENVU (cero teal). **`P31B`:** eliminar título duplicado; botones `Añadir imagen de muestra`, `Subir`, `Bajar` en cristal sutil; filas de galería con divisores finos en vez de subcajas blancas; chips de selector uniformes. **`P31C`:** eliminar título duplicado; convertir `Buscar producto` en **cápsula estilo `SearchBar` de `P01` con icono lupa izquierdo**; fila de producto seleccionada con `bgAccentSoft` + borde `1.5px colors.accentIcon` (cero contorno oscuro duro); input de stock `>= 48px` con ícono `package` y estilo unificado. |

---

## 5. Checklist de Verificación y Criterios de Aceptación (para QA post-tanda)

1. **Integridad de tests y contratos:**
   - `npx tsc --noEmit` con 0 errores (`strict: true`, `0 any`).
   - `npm test` (incluyendo `__tests__/unit/tokensContrast.test.ts` intacto al 100%, tests de Auth, Comprador y Empresa).
   - `P01HomeScreen.tsx` **0 líneas modificadas**.
   - Todos los `testID`, props públicos, callbacks, carpetas aisladas, RBAC, Ley 1581 (casillas desmarcadas), Ley 1480/2439 (IVA, plazos, retracto) y PCI-DSS (tokenización sin PAN/CVV) preservados.
2. **Verificación visual real en navegador (`320×568` y `390×844`, Light & Dark + muestra Alto Contraste):**
   - **Tanda 1:** `P03`, `P03A`, `P03B` (pasos 1 y 2), `P04`, `P04B` lucen como la misma familia editorial de `P01` (tarjetas cristal flotantes, cero bordes duros en reposo, todos los inputs `>= 48px` con ícono izquierdo, `P03` en 1 vista sin scroll en `390×844`, `P03A` con pill `Acceso rápido demo` compacto abriendo modal sólido).
   - **Tanda 2:** `P10`, `P11`, `P11A`, `P12`, `P12A`, `P12B`, `P12C`, `P13` (grilla 2 columnas real), `P14`, `P14A`, `P15`, `P16`, `P17`, `P18`, `P18A`, `P30`, `P31`, `P31A` (switch lima sin teal), `P31B`, `P31C` (buscador con lupa y dock cristalino legible) con `0px` de overflow horizontal, `0` botones muertos y contraste WCAG 2.2 AA/AAA verificado.
