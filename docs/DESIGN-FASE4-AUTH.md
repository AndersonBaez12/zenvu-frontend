# docs/DESIGN-FASE4-AUTH.md — Especificación Editorial, UI y Motion · Fase 4 (Autenticación y Recuperación)

> **Dirección de Arte y Motion:** Valentina (Estética editorial minimalista de estudio humano + `emil-design-eng`)  
> **Alcance exacto:** 5 pantallas aisladas — **P03 · Autenticación**, **P03A · Iniciar sesión**, **P03B · Formulario de registro**, **P04 · Recuperación de contraseña** y **P04B · Validación de código y nueva clave**  
> **Sincronización obligatoria con molde vivo en disco:** [DESIGN.md](../DESIGN.md) · [docs/MOTION.md](./MOTION.md) · [tokens.ts](../src/theme/tokens.ts) · [SurfaceCard.tsx](../src/components/ui/SurfaceCard.tsx) · [AccessibleModal.tsx](../src/components/ui/AccessibleModal.tsx) · [P01HomeScreen.tsx](../src/screens/p01-home/P01HomeScreen.tsx)  
> **Plataforma objetivo:** React Native + TypeScript (`strict: true`, `0 any`) con Expo y `react-native-web`  
> **Viewports de auditoría:** `320×568`, `390×844`, `768×1024`, `1280×800`, `1440×900`  
> **Accesibilidad:** WCAG 2.2 Nivel AA en los 4 modos visuales (`light`, `dark`, `light+high-contrast` `>= 7:1`, `dark+high-contrast` `>= 7:1`), escala de texto hasta `200%` y `prefers-reduced-motion` / `prefers-reduced-transparency`.

---

## 1. Dirección de Arte Anti-IA y Contrato Visual Vivo (Fase 4)

### 1.1 ADN vivo de estudio humano (idéntico al nivel de P01)
Las 5 pantallas de Autenticación y Recuperación forman la **puerta arquitectónica de entrada a ZENVU**. Comparten el mismo lenguaje material que P01, pero en clave de **concentración silenciosa**: sin ruido comercial, sin buscadores y sin `BottomDock`.

- **Lienzo base (`colors.bgCanvas` de `src/theme/tokens.ts`)**:
  - `light`: piedra mineral cálida **`#E5E2DC`** (`stone[300]`).
  - `dark`: carbón mate neutro **`#191917`** (`charcoal[875]`).
  - `light+high-contrast`: **`#F2F0EC`** (cero transparencias, bordes `2px`).
  - `dark+high-contrast`: **`#0B0B0A`** (cero transparencias, bordes `2px`).
- **Tarjetas arquitectónicas (`SurfaceCard variant="surface"`)**:
  - Cristal sutil con borde especular fino (`1px`), sombra neutra suave en `light` y gradiente grafito casi imperceptible en `dark` web, degradando automáticamente a sólido (`#EFECE9` / `#242522`) con `blur = 0` cuando `reducedTransparency || highContrast`.
- **Acento lima oliva quirúrgico**:
  - Fondo CTA primario y acento de marca: **`#9CC22A`** (`#B9E82E` en `dark+high-contrast`), con texto/icono encima **obligatoriamente `#141510`** (`#000000` en HC). Nunca texto blanco sobre verde lima.
  - Enlaces interactivos, acentos textuales y `focusRing`: **`#4F660E`** (`light`), **`#A8D030`** (`dark`), **`#344A00`** (`light+high-contrast`), **`#C9F73E`** (`dark+high-contrast`).
  - Iconos de acento: **`#658017`** (`light`), **`#9CC22A`** (`dark`), **`#3B5400`** (`light+high-contrast`), **`#C9F73E`** (`dark+high-contrast`).
- **Tipografía y formato oración 100%**:
  - Títulos: `Plus Jakarta Sans` (`600` / `700`), tracking negativo proporcional `-0.025em`.
  - Cuerpo, labels, inputs y controles: `Inter` (`400` / `500` / `600`).
  - Números (OTP, temporizador de reenvío, pasos del stepper): `fontVariant: ['tabular-nums']` (`TABULAR_NUMS_STYLE`).
  - **Formato oración en el 100% de la UI** (`textTransform: 'uppercase'` prohibido). Únicas siglas permitidas: `ZENVU`, `OTP`, `PDF`, `ARCO`, `Ley 1581`.
- **Regla estricta de modales sólidos (`AccessibleModal` + `SurfaceCard variant="modal"`)**:
  - Todo popover, modal o bottom sheet de Fase 4 (`AccessibilityPopover`, modal `Acceso rápido demo` en P03A, modales de resumen de términos / política de datos en P03B) usa **obligatoriamente `AccessibleModal`** con superficie **sólida** (`#F6F5F1` claro / `#222220` oscuro / `colors.bgSurface` HC) sobre `MODAL_SCRIM` (`rgba(0, 0, 0, 0.55)`).
  - **Prohibido aplicar `variant="dock"` o glassmorphism en modales**: el cristal translúcido tipo dock es exclusivo de `BottomDock`.

### 1.2 Lista negra específica de Fase 4 (estrictamente prohibido)
1. **Cero formularios "plantilla IA"**: prohibido centrar un rectángulo blanco genérico sobre degradados morados/azules, mallas de color, brillos neón, sombras difusas de color o ilustraciones 3D genéricas.
2. **Cero listas desplegadas de perfiles demo**: en P03A **jamás** incrustar botones o tarjetas fijas de `Comprador / Empresa / Admin / Error` dentro del flujo del formulario empujando los inputs fuera del viewport. Viven exclusivamente tras el disparador compacto `Acceso rápido demo` que abre un `AccessibleModal` sólido en 1 clic.
3. **Cero `BottomDock` y cero buscador**: ninguna pantalla Auth (`P03`, `P03A`, `P03B`, `P04`, `P04B`) renderiza `BottomDock` ni `SearchBar` en ningún ancho.
4. **Cero Dark Patterns (GDPR / DSA Art. 25 / Ley 1581)**: prohibidas casillas premarcadas (`Recordarme` y las 3 casillas legales nacen siempre en `false`), prohibido agrupar Términos + Datos Personales + Marketing en una sola casilla, prohibido pedir PDFs obligatorios al registrar una empresa (Plan Escudo).
5. **Cero efecto "shake" lateral en errores**: los errores inline aparecen con fade + micro-asentamiento vertical (`160ms`), nunca sacudiendo el formulario (riesgo vestibular WCAG).
6. **Cero acoplamiento cruzado entre pantallas**: cada pantalla vive aislada en `src/screens/p03-auth-landing/`, `p03a-login/`, `p03b-register/`, `p04-password-recovery/` y `p04b-reset-password/`, recibiendo callbacks por props y compartiendo únicamente primitivos neutros desde `src/components/auth/`.

---

## 2. Arquitectura Visual de `AuthSplitShell` (`src/components/auth/AuthSplitShell.tsx`)

`AuthSplitShell` es el marco editorial unificado que envuelve las 5 pantallas de Fase 4 sobre `ScreenContainer` (`hasBottomDock={false}`, `backgroundColor={colors.bgCanvas}`). Garantiza **0 scroll horizontal** en los 5 viewports oficiales y **`<= 100dvh`** en escritorio (`1280×800`, `1440×900`).

### 2.1 Matriz responsive por breakpoint (`useResponsive`)

| Breakpoint | Ancho | Cabecera única | Composición principal | Presupuesto vertical |
| :--- | :--- | :--- | :--- | :--- |
| **Compacto** | `320 – 359` (`320×568`) | Barra 3 zonas (`56px`, padding `12px`, gap `6px`) | 1 columna centrada, tarjeta `SurfaceCard` ancho `100%`, padding interno `14px` | Scroll vertical natural; `0px` overflow horizontal |
| **Móvil** | `360 – 767` (`390×844`) | Barra 3 zonas (`60px`, padding `16px`, gap `8px`) | 1 columna centrada (`maxWidth: 460`), tarjeta `SurfaceCard` padding `20px` | Flujo limpio y respirado; formulario visible sin compresión |
| **Tablet** | `768 – 1023` (`768×1024`) | Topbar minimalista (`60px`, padding `24px`) | Columna única centrada (`maxWidth: 480`) con franja editorial superior condensada (`104px`) + tarjeta formulario *(evita comprimir celdas OTP de `44×44` en columnas angostas)* | Encaje limpio con amplio aire lateral, `0px` overflow |
| **Escritorio** | `1024 – 1279` / `1280×800` | Topbar minimalista única (`56px`, `maxWidth: 1160`) | **Split editorial 2 columnas** (`gap: 28px`): Izquierda atmósfera (`flex: 1`) + Derecha `SurfaceCard` (`width: 448`) | **`<= 100dvh` (`<= 800px`)**: `0` scroll en P03, P03A, P04, P04B; controlado en P03B |
| **Escritorio amplio** | `>= 1440` (`1440×900`) | Topbar minimalista única (`56px`, `maxWidth: 1220`) | **Split editorial 2 columnas** (`gap: 40px`): Izquierda atmósfera (`flex: 1`) + Derecha `SurfaceCard` (`width: 448`) | **`<= 100dvh` (`<= 900px`)**: `0` scroll en las 5 pantallas al `100%` |

### 2.2 Topbar minimalista única (0 duplicación de cabeceras)

#### A) En `< 768px` (`320×568` y `390×844`) — 3 zonas exactas
```text
+-------------------------------------------------------------------+
|  ( ← )               [Z] Z E N V U               ( ☀/☾ )  ( ♿ )  |  <- P03
+-------------------------------------------------------------------+
|  ( ← )              Iniciar sesión               ( ☀/☾ )  ( ♿ )  |  <- P03A / P03B / P04 / P04B
+-------------------------------------------------------------------+
```
- **Altura**: `56–60px` bajo `safe-area-inset-top` (`paddingTop: Math.max(8, insets.top + 6)`, `paddingBottom: 8`).
- **Zona izquierda**: `Button variant="icon"` circular `44×44` con `<Icon name="arrow-left" size={20} color={colors.textPrimary} />` y `accessibilityLabel` contextual (`"Volver al inicio"` en P03; `"Volver a autenticación"` en P03A, P03B, P04; `"Volver a recuperación"` en P04B).
- **Zona central (`flex: 1, minWidth: 0, alignItems: 'center'`)**:
  - En **P03**: `<ZenvuLogo variant="stacked" compact={responsive.isCompact} showTagline={false} />` (en `320px` tracking `+0.14em` para dejar `>= 8px` de aire libre respecto a los botones).
  - En **P03A / P03B / P04 / P04B**: texto contextual sobrio (`Iniciar sesión`, `Crear cuenta`, `Recuperar contraseña`, `Validar código`), `Plus Jakarta Sans` 600, `15px` (`14px` en `320px`), `colors.textPrimary`, `numberOfLines={1}` (`ellipsizeMode="tail"`). No usa `<h1>` aquí para reservar el único `<h1>` al titular principal de la tarjeta.
- **Zona derecha**: 2 botones circulares `44×44` (`gap: 6px` en `320px`, `8px` en `390px+`):
  1. Toggle Tema (`sun` / `moon`, mismo giro `±18deg` `180ms` de `AppHeader`).
  2. Accesibilidad (`accessibility` en `colors.accentIcon`), abriendo el mismo `AccessibilityPopover` sólido.

#### B) En `>= 768px` (`768`, `1280`, `1440`) — Topbar minimalista única (`56px`)
```text
+-----------------------------------------------------------------------------------+
|  ( ← Volver )                                                    ( ☀/☾ )  ( ♿ )  |
+-----------------------------------------------------------------------------------+
```
- **Sin buscador, sin tabs de catálogo y sin segunda fila.**
- **Izquierda**: control discreto de retorno (`minHeight: 44`, `borderRadius: 9999`, `paddingHorizontal: 14`, fondo `colors.bgSubtle`, borde `1px colors.borderSubtle` / `2px` HC, icono `arrow-left` `18px` + etiqueta en formato oración `"Volver al inicio"` o `"Volver"`). En tablet `768–1023px` muestra junto al retorno el isotipo `<ZenvuLogo variant="horizontal" showTagline={false} />` centrado o a la izquierda si se prefiere ancla de marca.
- **Derecha**: los 2 botones circulares `44×44` de tema y accesibilidad (`gap: 8px`), con `AccessibilityPopover` abriendo en `placement="topRight"`.

### 2.3 Columna Izquierda — Panel de Atmósfera y Marca Editorial (`>= 1024px`)

```text
+-----------------------------------------------------------------------+
|  [Z] Z E N V U                                                        |
|      Crafted for few                [ Fotografía hero-tech(.webp)     |
|                                       integrada con fusión suave      |
|                                       en zona superior/derecha ]      |
|                                                                       |
|  [✦ Acceso seguro]                                                    |
|  Tu próxima gran elección                                             |
|  empieza aquí                                                         |
|  Accede como comprador o empresa verificada con reglas claras         |
|  desde el primer paso.                                                |
|  -------------------------------------------------------------------  |
|  [🛡] Sin patrones oscuros · Consentimientos libres, sin premarcar     |
|  [🔒] Protección Ley 1581 · Datos protegidos y derechos ARCO          |
|  [✓]  0 PDFs iniciales · Empresas en borrador con Plan Escudo         |
+-----------------------------------------------------------------------+
```

- **Contenedor**: `SurfaceCard variant="surface" borderRadius={24} elevation="hero"`, ocupando `flex: 1` (`minWidth: 0`, ~`54%–58%` del contenedor split), altura acompasada al viewport (`height: '100%'`, `maxHeight: responsive.height >= 860 ? 748 : 684` en `fitDesktopViewport`).
- **Integración fotográfica limpia (0 bytes adicionales en bundle)**:
  - Reutiliza el activo `.webp` oficial ya existente en `assets/products/`:
    - Modo claro (`light`): `assets/products/hero-tech.webp`
    - Modo oscuro (`dark`): `assets/products/hero-tech-dark.webp`
  - Montado con `<SafeImage fitMode="cover" width={1200} height={800} priority="high" />` en capa absoluta de fondo (`zIndex: 0`, `pointerEvents="none"`), posicionado hacia el cuadrante superior derecho.
  - **Fusión suave anti-corte (idéntica a `HeroCarousel.tsx`)**:
    - `light`: `linear-gradient(180deg, rgba(247, 245, 241, 0.72) 0%, rgba(246, 244, 240, 0.34) 36%, rgba(246, 244, 240, 0.90) 64%, rgba(246, 244, 240, 0.98) 100%)`
    - `dark`: `linear-gradient(180deg, rgba(34, 34, 32, 0.76) 0%, rgba(34, 34, 32, 0.38) 36%, rgba(34, 34, 32, 0.92) 64%, rgba(34, 34, 32, 0.98) 100%)`
    - En **Nativo (iOS/Android)** sin gradiente CSS: scrim sólido translúcido calibrado (`rgba(246, 245, 241, 0.78)` / `rgba(34, 34, 32, 0.80)`) detrás del bloque de texto para asegurar contraste AA+.
    - En **`light+high-contrast` / `dark+high-contrast`** (y opcionalmente en `reducedTransparency`): **ocultar la fotografía de fondo** y renderizar la superficie sólida pura (`#FFFFFF` / `#141513`) con borde `2px` para garantizar contraste **`>= 7:1`** en todo el texto editorial.
- **Contenido interior (`padding: 32px`, `justifyContent: 'space-between'`, `zIndex: 2`)**:
  1. **Firma superior**: `<ZenvuLogo variant="horizontal" showTagline />` (`Z` `26px` en `#9CC22A` + `ZENVU` + `Crafted for few`).
  2. **Bloque editorial medio-inferior (`gap: 10px`, `maxWidth: 460`)**:
     - `Badge variant="editorial"` con copy contextual por pantalla (`Acceso ZENVU`, `Identidad única`, `Registro transparente`, `Recuperación segura`, `Verificación 2 pasos`).
     - Titular editorial conciso (`Plus Jakarta Sans` 700, `26px` en `1280×800` / `30px` en `1440×900`, `-0.025em`, `lineHeight: 1.16`, `colors.textPrimary`):
       - **P03**: `Tu próxima gran elección empieza aquí`
       - **P03A**: `Tu espacio ZENVU, sin fricción ni ruido`
       - **P03B**: `Empieza como comprador o abre tu tienda hoy`
       - **P04 / P04B**: `Recupera tu acceso de forma segura y clara`
     - Bajada sobria (`14px`, `Inter` 400, `colors.textSecondary`, máx. 2 líneas).
  3. **Bloque de 3 garantías reales sobrias** (`borderTopWidth: 1`, `borderTopColor: colors.divider`, `paddingTop: 16`, `gap: 10`):
     - Cada garantía es una fila limpia (`flexDirection: 'row', alignItems: 'flex-start', gap: 10`) con icono lineal `16px` en `colors.accentIcon` (alineado con `marginTop: 2`) y texto en 1–2 líneas (`13px`, `Inter` 600 `colors.textPrimary` + `Inter` 400 `colors.textSecondary`):
       1. `shield` — **Sin patrones oscuros.** Consentimientos claros y desmarcados por defecto.
       2. `lock` — **Protección Ley 1581.** Control transparente sobre tus datos personales y derechos ARCO.
       3. `check` — **0 PDFs iniciales para vendedores.** Alta en borrador con Plan Escudo sin trámites bloqueantes.

### 2.4 Columna Derecha — Tarjeta de Acción / Formulario (`width: 448` en `>= 1024px`)
- Contenedor `View` con `width: 448`, `maxWidth: 448`, `flexShrink: 0`, `justifyContent: 'center'`.
- Dentro: `<SurfaceCard variant="surface" borderRadius={RADII.hero} elevation="card" contentStyle={{ padding: 28, gap: 14 }}>` (en **P03B** desktop `1280×800`, `paddingVertical: 20, paddingHorizontal: 24, gap: 10` para optimizar `100dvh`).
- **Presupuesto vertical `<= 100dvh` en escritorio (`1280×800` -> `744px` útiles tras topbar `56px`, menos `32px` padding vertical = `712px` objetivo)**:

| Pantalla | Alto estimado tarjeta (`1280×800`, `100%`) | Estado scroll (`1280×800`) | Estado scroll (`1440×900`) | Degradación en `fontScale > 1.0` o altura `< 760px` |
| :--- | :---: | :---: | :---: | :--- |
| **P03 · Autenticación** | `~440px` | **0 scroll** | **0 scroll** | Scroll vertical natural limpio |
| **P03A · Iniciar sesión** | `~596px` | **0 scroll** | **0 scroll** | Scroll vertical natural limpio |
| **P03B · Registro (Comprador · Paso 1)** | `~684px` | **0 scroll** | **0 scroll** | Scroll interno controlado en columna derecha si cambia a `Empresa` con errores inline o `fontScale > 1.0` |
| **P03B · Registro (Empresa · Paso 1)** | `~732px` (`1280`) / `~732px` (`1440`) | **Presupuesto controlado** *(scroll suave únicamente en columna derecha si excede `712px`)* | **0 scroll** (`812px` útiles) | Columna derecha con `ScrollView` independiente sin estirar el panel izquierdo |
| **P04 · Recuperación** | `~436px` | **0 scroll** | **0 scroll** | Scroll vertical natural limpio |
| **P04B · Validar código** | `~624px` | **0 scroll** | **0 scroll** | Scroll vertical natural limpio |

---

## 3. Sistema de Primitivos de Formularios Auth (`src/components/auth/`)

Todos los componentes de formulario se diseñan una sola vez en `src/components/auth/` para garantizar consistencia pixel-ready y cero duplicación en las 5 pantallas.

### 3.1 Iconos vectoriales exclusivos de Auth (`src/components/auth/AuthIcons.tsx`)
Para respetar el bloqueo de Fase 3 sobre `src/components/icons/Icons.tsx` (ya en 450 líneas), los iconos ya existentes se reutilizan intactos desde `Icons.tsx` (`arrow-left`, `arrow-right`, `sun`, `moon`, `accessibility`, `check`, `alert`, `wifi-off`, `close`, `shield`, `lock`, `refresh`, `profile`, `sparkle`, `chevron-right`), y los iconos propios de Fase 4 se alojan en **`src/components/auth/AuthIcons.tsx`** (`viewBox="0 0 24 24"`, `strokeWidth={1.85}`):
- `eye` y `eye-off` (ver/ocultar contraseña)
- `mail` (correo y aviso de envío OTP)
- `store` (selector de rol `Empresa / Vendedor`)
- `key` (recuperación y cambio de contraseña)
- `user-check` (confirmación de cuenta / perfil demo)
- `google`, `apple`, `facebook` (glifos sobrios monocromáticos `18×18` en `colors.textPrimary` para los botones de acceso social de P03A, sin cajas de colores chillones que rompan la paleta mineral).

### 3.2 `AuthTextField` y `PasswordField`
- **Etiqueta (`label`)**: siempre visible encima del campo (jamás sustituida por placeholder). `Inter` 500, `13px`, `colors.textPrimary`, `marginBottom: 6`. Asociada por `nativeID` y `aria-labelledby` / `htmlFor`.
- **Contenedor del input**:
  - `minHeight: 46` (`44` compacto en P03B desktop si `fitDesktopViewport`), `borderRadius: RADII.md` (`12px`), `paddingHorizontal: 14`, `flexDirection: 'row'`, `alignItems: 'center'`, `gap: 8`.
  - Fondo: `colors.bgSubtle` (sólido en `reducedTransparency` y HC).
  - Borde por estado:
    - Reposo: `1px solid colors.borderInteractive` (`2px` en HC).
    - Enfocado: `2px solid colors.focusRing` (en web, además anillo visible cuando aplica navegación teclado).
    - Error: `2px solid colors.statusDangerBorder`.
    - Deshabilitado / `isSubmitting`: `opacity: 0.65`, `editable={false}`.
- **Texto de entrada**: `typography.input` (**`fontSize >= 16`** obligatorio para evitar auto-zoom en iOS), `colors.textPrimary`, `placeholderTextColor={colors.textSecondary}`, `flex: 1`, `minWidth: 0`.
- **Semántica obligatoria (WCAG 1.3.5 / 3.3.1)**:
  - `autoComplete` + `textContentType` + `keyboardType` adecuados (`email`, `current-password`, `new-password`, `name`, `organization`).
  - `aria-invalid={Boolean(error)}` y `aria-describedby={error ? errorId : hint ? hintId : undefined}` en web; `accessibilityHint` en nativo.
- **Toggle ver/ocultar en `PasswordField`**:
  - Botón derecho con área táctil **`44×44`** (`marginRight: -8` para alinear visualmente el icono a `12px` del borde interno sin desperdiciar espacio), `accessibilityRole="button"`, `accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}`, `aria-pressed={visible}`.
- **Mensaje de error inline**:
  - Fila debajo del input (`marginTop: 5`, `flexDirection: 'row'`, `alignItems: 'flex-start'`, `gap: 6`): `<Icon name="alert" size={14} color={colors.statusDanger} />` + texto `12.5–13px`, `Inter` 500, `colors.statusDanger`. `role="alert"` / `accessibilityLiveRegion="polite"`. **Nunca solo color y nunca shake lateral.**

### 3.3 `PasswordStrengthMeter` (P03B y P04B)
- **Evaluación accesible (4 niveles)**:
  1. `Débil` (`1/4` barra, `colors.statusDanger`, icono `alert`) — `< 8` caracteres o falta variedad básica.
  2. `Media` (`2/4` barras, `colors.statusWarning`, icono `alert`) — `>= 8` caracteres + al menos 2 clases (letras + números).
  3. `Fuerte` (`3/4` barras, `colors.accentIcon`, icono `check`) — `>= 8` caracteres + mayúscula + minúscula + número.
  4. `Muy fuerte` (`4/4` barras, `colors.statusSuccess`, icono `check`) — `>= 10` caracteres + mayúscula + minúscula + número + símbolo.
- **Geometría (`CLS = 0`)**:
  - Fila de 4 segmentos iguales (`flex: 1`, `height: 4`, `borderRadius: 9999`, `gap: 6`). Segmento inactivo: `colors.divider`; segmento activo: color del nivel.
  - Fila textual debajo (`flexDirection: 'row'`, `justifyContent: 'space-between'`, `alignItems: 'center'`, `flexWrap: 'wrap'`, `gap: 6`, `marginTop: 5`):
    - Izquierda: icono (`13px`) + **`Seguridad: {nivel}`** (`12px`, `Inter` 600, color del nivel — en HC usa siempre `colors.textPrimary` o color semántico HC `>= 7:1`).
    - Derecha: guía breve **`8+ caracteres, mayúscula y número`** (`12px`, `colors.textSecondary`).
  - `accessibilityLiveRegion="polite"` al cambiar el nivel (solo mientras el usuario escribe, sin ser intrusivo en reposo).

### 3.4 `AuthOtpInput` (P04B y Paso 2 de P03B)
- **6 celdas táctiles individuales con `tabular-nums`**:
  - **En `>= 360px` (`390`, `768`, `1280`, `1440`) y `fontScale <= 1.25`**: 1 fila horizontal de 6 celdas (`flex: 1`, `minWidth: 44`, `height: 48` móvil / `50` desktop, `gap: 8px`, `borderRadius: RADII.md` `12px`). Opcionalmente separación visual sutil de `+4px` entre el dígito 3 y 4 cuando el ancho útil supera `320px`.
  - **En `< 360px` (`320×568`) o `fontScale >= 1.5`**: cuadrícula automática de **2 filas × 3 celdas** (`gap: 8px`, cada celda `flex: 1`, `minWidth: 44`, `minHeight: 48`). Esto garantiza simultáneamente **`0px` de overflow horizontal** y **`>= 44×48px` táctiles WCAG 2.5.8** en el viewport `320×568` y al `200%`.
- **Tipografía y colores**:
  - `Plus Jakarta Sans` 700, `20px` (mínimo `18px`), `TABULAR_NUMS_STYLE`, `textAlign: 'center'`, `colors.textPrimary`.
  - Vacía: fondo `colors.bgSubtle`, borde `1px colors.borderInteractive` (`2px` HC).
  - Con dígito: fondo `colors.bgSurface`, borde `1.5px colors.accentIcon` (`2px colors.borderInteractive` HC).
  - Enfocada: borde `2px colors.focusRing` + anillo de foco visible en web.
  - Error: borde `2px colors.statusDangerBorder` + fondo `colors.statusDangerBg` suave en las 6 celdas + mensaje `role="alert"` debajo.
- **Ergonomía obligatoria**:
  - **Pegado rápido (`onChangeText`)**: si entran `> 1` caracteres (p. ej. pegar `"482910"` desde portapapeles o autocompletado SMS `one-time-code`), extrae dígitos `/\D/g`, llena desde el índice 0 hasta 5 y mueve el foco a la última celda cubierta (o dispara validación lista).
  - **Teclado**: `keyboardType="number-pad"`, `inputMode="numeric"`, `autoComplete="one-time-code"`, `textContentType="oneTimeCode"`. `Backspace` en celda vacía retrocede el foco a la celda anterior y borra su valor; `ArrowLeft` / `ArrowRight` navegan entre dígitos en web.
  - **Accesibilidad**: `accessibilityLabel="Dígito 1 de 6 del código de verificación"` ... `"Dígito 6 de 6 del código de verificación"`.

### 3.5 `AuthCheckbox` (Recordarme + Ley 1581)
- **Estado inicial obligatorio**: siempre **`false`** (desmarcada por defecto).
- **Área táctil**: la fila completa es pulsable con `minHeight: 44`, `flexDirection: 'row'`, `alignItems: 'flex-start'`, `gap: 10`, `paddingVertical: 6`.
- **Caja visual**: `20×20` (`marginTop: 1`), `borderRadius: 6`, borde `1.5px` (`2px` HC):
  - Desmarcada: fondo `colors.bgSubtle`, borde `colors.borderInteractive`.
  - Marcada: fondo `colors.accentBg`, borde `colors.accentBg` (`colors.borderInteractive` en HC), icono `<Icon name="check" size={14} color={colors.accentOnBg} />`.
  - Error: borde `2px colors.statusDangerBorder`.
- **Semántica**: `accessibilityRole="checkbox"`, `accessibilityState={{ checked, disabled }}`. Si incluye enlace legal (`Ver resumen`, `Ver política`), el enlace es un `<Pressable>` hermano independiente (`hitSlop` alcanzando `44px`) que abre un `AccessibleModal` sólido sin alternar accidentalmente la casilla.

### 3.6 `RegistrationRoleSelector` (Selector exclusivo en P03B)
- **Contrato estricto**: `value: 'buyer' | 'seller'` (`RegistrationRole`), `onChange: (nextRole: 'buyer' | 'seller') => void`. **Selección mutuamente excluyente** (radiogroup).
- **Geometría**:
  - Contenedor: `flexDirection: 'row'`, `padding: 4`, `gap: 4`, `borderRadius: RADII.lg` (`14px`), fondo `colors.bgSubtle`, borde `1px colors.borderSubtle` (`2px` HC).
  - En `320px` con `fontScale >= 1.5`: cambia a `flexDirection: 'column'` para no truncar `Empresa / Vendedor`.
  - Cada segmento: `flex: 1`, `minHeight: 44`, `borderRadius: 10`, `paddingHorizontal: 10`, `paddingVertical: 8`, `flexDirection: 'row'`, `alignItems: 'center'`, `justifyContent: 'center'`, `gap: 6`.
  - **Activo**: fondo `colors.bgAccentSoft` (`colors.accentBg` en HC), borde `1.5px colors.accentIcon` (`2px colors.borderInteractive` en HC), texto `Inter` 600 `13.5px` en `colors.textPrimary` (`colors.accentOnBg` en HC) + icono (`profile` / `store`, `16px`).
  - **Inactivo**: fondo `transparent`, borde `transparent`, texto `Inter` 500 `13.5px` en `colors.textSecondary`.
- **Semántica**: contenedor `role="radiogroup"` (`aria-label="Tipo de cuenta exclusivo"`), opciones `role="radio"`, `aria-checked={isSelected}`, soporte `ArrowLeft` / `ArrowRight`.

### 3.7 `AuthStepper` (3 pasos horizontales en P03B)
- **Pasos exactos**: `1 Datos` · `2 Verificación` · `3 Finalizar`.
- **Geometría**:
  - Fila horizontal (`flexDirection: 'row'`, `alignItems: 'center'`, `justifyContent: 'space-between'`, `gap: 6`, `minHeight: 32`).
  - Cada paso: círculo `22×22` (`borderRadius: 9999`) + etiqueta `12px` (`Inter` 600 activo / `500` inactivo), separados por conectores lineales finos (`flex: 1`, `height: 1.5`, `minWidth: 10`, `colors.divider` o `colors.accentIcon` si completado).
  - Completado: círculo `colors.accentBg` + `check` `12px` en `colors.accentOnBg`.
  - Actual: círculo `colors.bgAccentSoft`, borde `1.5px colors.accentIcon`, número `tabular-nums` en `colors.textPrimary`, etiqueta en `colors.textPrimary`.
  - Pendiente: círculo `colors.bgSubtle`, borde `1px colors.borderSubtle`, número en `colors.textSecondary`, etiqueta en `colors.textSecondary`.
  - En `320px` o `fontScale >= 1.5`: mostrar texto completo del paso actual (`Paso 1 de 3 · Datos`) junto a los 3 nodos numerados para evitar compresión o overflow.

---

## 4. Anatomía Editorial y Funcional de las 5 Pantallas

---

### 4.1 P03 · Autenticación (`src/screens/p03-auth-landing/`)
- **`testID` raíz:** `p03-auth-landing-screen`
- **Propósito editorial:** Puerta de entrada serena y clara para elegir entre entrar, crear cuenta o recuperar acceso sin ruido visual ni fricción.

#### Wireframe de arquitectura
```text
MÓVIL (320–767px)                         ESCRITORIO (1280×800 / 1440×900 · <= 100dvh)
+-----------------------------------+     +---------------------------------------------------------------+
| (←)       [Z] Z E N V U     (☀)(♿)|     | (← Volver al inicio)                                   (☀)(♿) |
+-----------------------------------+     +-------------------------------+-------------------------------+
|                                   |     |                               |                               |
|  +-----------------------------+  |     |  [Z] Z E N V U   [hero-tech]  |  +-------------------------+  |
|  | [✦ Acceso ZENVU]            |  |     |      Crafted for few          |  | [✦ Puerta de acceso]    |  |
|  |                             |  |     |                               |  |                         |  |
|  | Accede a ZENVU              |  |     |  Tu próxima gran elección     |  | Accede a ZENVU          |  |
|  | Tu próxima gran elección    |  |     |  empieza aquí                 |  | Elige cómo deseas       |  |
|  | empieza aquí.               |  |     |  ...                          |  | continuar en tu cuenta. |  |
|  |                             |  |     |  ---------------------------  |  |                         |  |
|  | [     Iniciar sesión →    ] |  |     |  🛡 Sin patrones oscuros      |  | [   Iniciar sesión →  ] |  |
|  | [      Crear cuenta       ] |  |     |  🔒 Protección Ley 1581       |  | [    Crear cuenta     ] |  |
|  |    Recuperar contraseña     |  |     |  ✓  0 PDFs iniciales B2B      |  |  Recuperar contraseña   |  |
|  |                             |  |     |                               |  |  ---------------------  |  |
|  | --------------------------- |  |     |                               |  | Al continuar aceptas    |  |
|  | Al continuar aceptas las    |  |     |                               |  | las condiciones de uso  |  |
|  | condiciones de uso de ZENVU.|  |     |                               |  | de ZENVU.               |  |
|  +-----------------------------+  |     |                               |  +-------------------------+  |
+-----------------------------------+     +-------------------------------+-------------------------------+
```

#### Anatomía exacta de la tarjeta (de arriba abajo)
1. **Identificador editorial superior**:
   - En `< 1024px`: `<ZenvuMark size={26} />` dentro de una cápsula discreta `44×44` (`colors.bgAccentSoft`, `borderRadius: 14`) o `Badge variant="editorial" label="Acceso ZENVU"`.
   - En `>= 1024px`: `Badge variant="editorial" label="Puerta de acceso"` (evita duplicar el logo completo que ya protagoniza la columna izquierda).
2. **Titular `<h1>`**: **`Accede a ZENVU`** (`Plus Jakarta Sans` 700, `24px` móvil / `26px` desktop, `-0.025em`, `colors.textPrimary`).
3. **Subtítulo**: **`Tu próxima gran elección empieza aquí. Compra con respaldo legal o gestiona tu tienda verificada.`** (`14px`, `Inter` 400, `colors.textSecondary`, `lineHeight: 1.5`).
4. **Jerarquía de 3 acciones (`marginTop: 8`, `gap: 12`)**:
   - **Primaria**: `<Button variant="primary" fullWidth label="Iniciar sesión" animateTrailingArrowOnHover trailingIcon={<Icon name="arrow-right" size={16} color={colors.accentOnBg} />} />` (`height: 50`, fondo `#9CC22A`, texto `#141510`).
   - **Secundaria**: `<Button variant="secondary" fullWidth label="Crear cuenta" />` (`height: 48`, fondo `colors.bgSubtle`, borde `colors.borderInteractive`, texto `colors.textPrimary`).
   - **Terciaria sutil**: `<Button variant="ghost" fullWidth label="Recuperar contraseña" textStyle={{ color: colors.accentText }} />` (`minHeight: 44`).
5. **Divisor fino**: `height: 1`, `backgroundColor: colors.divider`, `marginVertical: 4`.
6. **Nota legal discreta**: **`Al continuar aceptas las condiciones de uso de ZENVU.`** (`12px`, `Inter` 400, `colors.textSecondary`, centrada, `lineHeight: 1.45`). El tramo `condiciones de uso` puede abrir un `AccessibleModal` sólido informativo (cero enlaces muertos).

---

### 4.2 P03A · Iniciar sesión (`src/screens/p03a-login/`)
- **`testID` raíz:** `p03a-login-screen`
- **Propósito editorial:** Ingreso directo con identificación automática de rol, acceso social compacto y demostración de perfiles **encapsulada en 1 clic** para mantener `<= 100dvh` y elegancia de estudio.

#### Wireframe de la tarjeta derecha (`maxWidth: 448`)
```text
+--------------------------------------------------+
| [✦ Acceso]                [✦ Acceso rápido demo] |  <- botón compacto discreto (abre modal sólido)
|                                                  |
| Iniciar sesión                                   |  <- h1 Plus Jakarta Sans 700
| Ingresa con tu correo para identificar tu rol.   |
|                                                  |
| Correo electrónico                               |
| [ nombre@correo.com                            ] |  <- fontSize >= 16, minHeight 46
|                                                  |
| Contraseña                                       |
| [ ••••••••••••••                          (👁) ] |  <- botón ver/ocultar 44×44
|                                                  |
| [ ] Recordarme         ¿Olvidaste tu contraseña? |  <- checkbox false por defecto
|                                                  |
| [                  Ingresar                    ] |  <- CTA primario #9CC22A / #141510 (isSubmitting)
|                                                  |
| ---------------- O continuar con --------------- |
| [ (G) Google ]   [ () Apple ]   [ (f) Facebook] |  <- fila compacta 44px (apilada en 320px/1.5x)
|                                                  |
| ¿Aún no tienes cuenta? Crear cuenta              |
+--------------------------------------------------+
```

#### Anatomía y reglas exactas
1. **Cabecera de tarjeta (`flexDirection: 'row'`, `justifyContent: 'space-between'`, `alignItems: 'center'`, `flexWrap: 'wrap'`, `gap: 8`)**:
   - Izquierda: `Badge variant="editorial" label="Acceso seguro"` (o solo el botón demo alineado a la derecha si se desea aún más limpieza en `320px`).
   - Derecha: **Botón compacto discreto `Acceso rápido demo`**:
     - `Pressable` con `minHeight: 36` visual y `hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}` (área táctil efectiva `>= 44×44`), `borderRadius: 9999`, `paddingHorizontal: 12`, fondo `colors.bgSubtle`, borde `1px colors.borderSubtle` (`2px` HC).
     - Icono `sparkle` `13px` en `colors.accentIcon` + texto **`Acceso rápido demo`** (`12px`, `Inter` 600, `colors.textPrimary`).
     - `testID="p03a-demo-trigger"`, `accessibilityRole="button"`, `accessibilityLabel="Abrir acceso rápido demo"`.
2. **Título `<h1>`**: **`Iniciar sesión`** (`24px` móvil / `26px` desktop) + subtítulo breve **`Ingresa con tu correo para identificar tu rol.`** (`14px`, `colors.textSecondary`).
3. **Campos (`gap: 12`)**:
   - **`Correo electrónico`** (`AuthTextField`, `fontSize: 16`, `autoComplete="email"`, `keyboardType="email-address"`, `autoCapitalize="none"`).
   - **`Contraseña`** (`PasswordField`, `fontSize: 16`, `autoComplete="current-password"`, botón ver/ocultar `44×44`).
4. **Fila auxiliar (`flexDirection: 'row'`, `justifyContent: 'space-between'`, `alignItems: 'center'`, `flexWrap: 'wrap'`, `gap: 8`)**:
   - **`Recordarme`**: `AuthCheckbox` **desmarcada por defecto (`false`)**.
   - **`¿Olvidaste tu contraseña?`**: enlace accesible (`minHeight: 44`, `justifyContent: 'center'`, `13.5px`, `Inter` 600, `colors.accentText`).
5. **Banner de error de credenciales / sesión (condicional)**:
   - Aparece encima del CTA con `role="alert"` y `accessibilityLiveRegion="assertive"`, fondo `colors.statusDangerBg`, borde `1px` (`2px` HC) `colors.statusDangerBorder`, `borderRadius: 12`, `padding: 10px 12px`, icono `alert` `16px` + texto humano en `colors.statusDanger` (ej. `"No pudimos validar tus datos. Revisa tu correo y contraseña e inténtalo nuevamente."`).
6. **CTA primario**: `<Button variant="primary" fullWidth label="Ingresar" isSubmitting={isSubmitting} />` (`height: 48–50`, previene doble envío).
7. **Acceso social sobrio**:
   - Divisor horizontal con etiqueta centrada **`O continuar con`** (`12px`, `Inter` 500, `colors.textSecondary`).
   - 3 botones sobrios (`minHeight: 44`, `borderRadius: RADII.md` `12px`, fondo `colors.bgSubtle`, borde `1px colors.borderInteractive` / `2px` HC, `flexDirection: 'row'`, `alignItems: 'center'`, `justifyContent: 'center'`, `gap: 8`):
     - En `>= 360px` y `fontScale <= 1.25`: **1 fila horizontal de 3 botones iguales (`flex: 1`, `gap: 8`)**: `Google`, `Apple`, `Facebook`, con `accessibilityLabel="Continuar con Google"`, `"Continuar con Apple"`, `"Continuar con Facebook"`.
     - En `320px` o `fontScale >= 1.5`: **columna vertical (`gap: 8`)** mostrando etiqueta completa `Continuar con Google`, `Continuar con Apple`, `Continuar con Facebook` sin truncamiento ni compresión.
8. **Pie de flujo**: texto `¿Aún no tienes cuenta?` (`13.5px`, `colors.textSecondary`) + enlace `Crear cuenta` (`13.5px`, `Inter` 600, `colors.accentText`, `hitSlop` `>= 44px`).

#### Modal `Acceso rápido demo` (`AccessibleModal` sólido)
- **Ubicación**: `placement={responsive.isMobileLayout ? 'sheet' : 'center'}`, `maxWidth={420}`, `testID="p03a-demo-modal"`.
- **Superficie**: `AccessibleModal` usa `SurfaceCard variant="modal"` (**sólido `#F6F5F1` claro / `#222220` oscuro**, sobre `MODAL_SCRIM` `rgba(0,0,0,0.55)`). **Jamás glassmorphism.**
- **Cabecera**: Título `Acceso rápido demo`, subtítulo `Selecciona un perfil para autocompletar y probar el acceso en un clic.`
- **4 opciones táctiles (`gap: 10`, cada una `minHeight: 58`, `borderRadius: 14`, `padding: 12px 14px`, fondo `colors.bgSubtle`, borde `1px colors.borderSubtle` / `2px` HC)**:
  1. **`Comprador`** — `Carlos Martínez · Cuenta personal verificada` (icono `profile` en círculo `36×36` `colors.bgAccentSoft` + `colors.accentIcon`).
  2. **`Empresa`** — `TechStore S.A.S. · Panel comercial B2B` (icono `store` en `colors.bgAccentSoft` + `colors.accentIcon`).
  3. **`Administrador`** — `Operaciones ZENVU · Gestión general` (icono `shield` en `colors.bgAccentSoft` + `colors.accentIcon`).
  4. **`Simular error`** — `Dispara un error controlado de inicio de sesión` (icono `alert` en `colors.statusDangerBg` + `colors.statusDanger`, borde `colors.statusDangerBorder` en HC).
- Al elegir cualquiera: el modal se cierra suavemente (`160ms`), ejecuta el callback limpio `onSelectDemoProfile(profileId)` y devuelve el foco al formulario (o al banner de error en `Simular error`).

---

### 4.3 P03B · Formulario de registro (`src/screens/p03b-register/`)
- **`testID` raíz:** `p03b-register-screen`
- **Propósito editorial:** Registro progresivo de 3 pasos con exclusividad estricta de rol, Plan Escudo sin fricción para empresas y cumplimiento íntegro de Ley 1581 de 2012.

#### Wireframe de la tarjeta derecha (`maxWidth: 448`)
```text
+--------------------------------------------------+
| (1) Datos ────── (2) Verificación ─── (3) Fin    |  <- AuthStepper horizontal
|                                                  |
| Crear cuenta                                     |  <- h1 Plus Jakarta Sans 700
|                                                  |
| +----------------------------------------------+ |
| | [👤 Comprador]    |  [🏪 Empresa / Vendedor] | |  <- RegistrationRoleSelector (exclusivo)
| +----------------------------------------------+ |
| Tu cuenta opera bajo un único rol exclusivo.     |
|                                                  |
| [🛡 Alta inicial en borrador · 0 PDFs obligat.]  |  <- visible SOLO si Empresa / Vendedor
|                                                  |
| Nombre completo  (o Nombre comercial | Contacto) |
| [ Ej. Laura Gómez                              ] |  <- fontSize >= 16
| Correo electrónico                               |
| [ nombre@correo.com                            ] |
| Contraseña                                       |
| [ ••••••••••••••                          (👁) ] |
| ━━━━ ━━━━ ━━━━ ────  Seguridad: Fuerte           |  <- PasswordStrengthMeter (texto + barras)
|                                                  |
| Autorizaciones legales (Ley 1581 de 2012)        |
| [ ] Acepto términos y mandato comercial*         |  <- 3 casillas SEPARADAS, false por defecto
| [ ] Autorizo tratamiento de datos personales*    |
| [ ] Recibir novedades y ofertas (opcional)       |
|                                                  |
| [                 Crear cuenta                 ] |  <- CTA primario #9CC22A / #141510
| ¿Ya tienes cuenta? Iniciar sesión                |
+--------------------------------------------------+
```

#### Anatomía exacta por paso
- **Cabecera común**: `AuthStepper` (`1 Datos`, `2 Verificación`, `3 Finalizar`) + `<h1>` **`Crear cuenta`** (`22px` móvil / `24px` desktop).
- **Paso 1 — `Datos` (estado inicial)**:
  1. **Selector segmentado exclusivo (`RegistrationRoleSelector`)**:
     - Opciones exactas: **`Comprador`** (`'buyer'`) | **`Empresa / Vendedor`** (`'seller'`) (`role="radiogroup"`, estrictamente 1 opción activa).
     - Micro-nota (`12px`, `colors.textSecondary`): **`Tu cuenta opera bajo un único rol exclusivo.`**
  2. **Aviso Plan Escudo (solo si `role === 'seller'`)**:
     - Callout compacto (`borderRadius: 12`, `padding: 10px 12px`, fondo `colors.bgAccentSoft`, borde `1px colors.borderSubtle` / `2px` HC, `flexDirection: 'row'`, `alignItems: 'center'`, `gap: 8`).
     - Icono `shield` `16px` en `colors.accentIcon` + texto **`Alta inicial en borrador · 0 PDFs obligatorios`** (`12.5px`, `Inter` 600, `colors.textPrimary`).
  3. **Campos de identidad y credenciales (`gap: 10` en desktop `fit`, `12` en móvil)**:
     - Si **`Comprador`**: `Nombre completo` (`autoComplete="name"`, `placeholder="Ej. Laura Gómez"`).
     - Si **`Empresa / Vendedor`**: `Nombre comercial` (`autoComplete="organization"`, `placeholder="Ej. Estudio Norte S.A.S."`) y `Nombre de contacto` (`autoComplete="name"`, `placeholder="Ej. Andrés Morales"`).
       - *Optimización desktop `1280×800` al `100%`*: renderizar ambos campos en **2 columnas iguales (`flexDirection: 'row', gap: 10`)** cuando `width >= 1024 && fontScaleMultiplier === 1`; apilar en 1 columna automáticamente en `< 1024px` o `fontScale > 1.0`.
     - **`Correo electrónico`** (`autoComplete="email"`, `keyboardType="email-address"`).
     - **`Contraseña`** (`PasswordField`, `autoComplete="new-password"`) + **`PasswordStrengthMeter`** (4 barras + etiqueta textual `Débil / Media / Fuerte / Muy fuerte`).
  4. **Consentimientos granulares Ley 1581 de 2012 (3 casillas separadas, TODAS `false` por defecto)**:
     - Micro-título: **`Autorizaciones legales (Ley 1581 de 2012)`** (`12px`, `Inter` 600, `colors.textSecondary`).
     - Casilla 1 *(obligatoria)*: **`Acepto los términos de uso y el mandato comercial de ZENVU.`** + enlace hermano `Ver resumen` (abre `AccessibleModal` sólido).
     - Casilla 2 *(obligatoria)*: **`Autorizo el tratamiento de mis datos personales (Ley 1581).`** + enlace hermano `Ver política` (abre `AccessibleModal` sólido con derechos ARCO).
     - Casilla 3 *(opcional)*: **`Deseo recibir novedades y ofertas de ZENVU (opcional).`**
     - Validación honesta: al pulsar `Crear cuenta` sin marcar casilla 1 o 2, muestra error inline claro junto a la casilla faltante (`Debes aceptar los términos y el mandato comercial para continuar.` / `Debes autorizar el tratamiento de datos personales.`), jamás obliga a marcar la casilla 3.
  5. **CTA primario**: `<Button variant="primary" fullWidth label="Crear cuenta" isSubmitting={isSubmitting} />`.
  6. **Pie**: `¿Ya tienes cuenta?` + `Iniciar sesión`.
- **Paso 2 — `Verificación` (al completar Paso 1)**:
  - Subtítulo claro: `Enviamos un código de 6 dígitos a {correo}.`
  - `AuthOtpInput` de 6 dígitos (`tabular-nums`) + temporizador de reenvío (`Reenviar en 00:45` -> `Reenviar código`).
  - Acciones: CTA primario `Verificar correo` + secundario `Editar datos` (vuelve a Paso 1 preservando lo escrito).
- **Paso 3 — `Finalizar` (al validar Paso 2)**:
  - Icono `check` en círculo `52×52` (`colors.statusSuccessBg`, borde `statusBorderWidth`, `colors.statusSuccess`).
  - Título: `Tu cuenta está lista` (`<h2>` o texto destacado `20px`).
  - Mensaje contextual según rol:
    - Comprador: `Ya puedes explorar productos verificados, guardar favoritos y comprar con respaldo legal.`
    - Empresa: `Tu empresa inició en modo borrador sin PDFs obligatorios. Ya puedes acceder a tu panel comercial.`
  - CTA primario: `Continuar a ZENVU`.

---

### 4.4 P04 · Recuperación de contraseña (`src/screens/p04-password-recovery/`)
- **`testID` raíz:** `p04-password-recovery-screen`
- **Propósito editorial:** Recuperación tranquila y sin ansiedad: 1 solo campo, aviso transparente y acción directa.

#### Wireframe de la tarjeta derecha (`maxWidth: 448`)
```text
+--------------------------------------------------+
| [🔑 Recuperación]                                |  <- Badge editorial
|                                                  |
| Volvamos a entrar                                |  <- h1 Plus Jakarta Sans 700
| Ingresa el correo asociado a tu cuenta para      |
| recibir un código de verificación.               |
|                                                  |
| Correo electrónico                               |
| [ nombre@correo.com                            ] |  <- fontSize >= 16
|                                                  |
| +----------------------------------------------+ |
| | [✉] Si el correo está registrado, enviaremos | |  <- aviso claro en --bg-subtle
| |     un código de 6 dígitos válido por 10 min.| |
| +----------------------------------------------+ |
|                                                  |
| [                Enviar código                 ] |  <- CTA primario #9CC22A / #141510
|                                                  |
|            Volver al inicio de sesión            |  <- Button ghost (>= 44px)
+--------------------------------------------------+
```

#### Anatomía exacta
1. **Pill editorial**: `<Badge variant="editorial" icon="key" label="Recuperación" />`.
2. **Titular `<h1>`**: **`Volvamos a entrar`** (`24px` móvil / `26px` desktop, `Plus Jakarta Sans` 700, `-0.025em`).
3. **Subtítulo**: **`Ingresa el correo asociado a tu cuenta para recibir un código de verificación.`** (`14px`, `colors.textSecondary`).
4. **Campo único**: `AuthTextField` **`Correo electrónico`** (`fontSize: 16`, `autoComplete="email"`, `keyboardType="email-address"`, `returnKeyType="send"`).
5. **Aviso claro de envío (callout anti-enumeración)**:
   - Superficie `colors.bgSubtle`, borde `1px colors.borderSubtle` (`2px` HC), `borderRadius: 14`, `padding: 12px 14px`, `flexDirection: 'row'`, `alignItems: 'flex-start'`, `gap: 10`.
   - Icono `mail` `18px` en `colors.accentIcon` + texto **`Si el correo está registrado, enviaremos un código de 6 dígitos válido por 10 minutos. Revisa también tu carpeta de correo no deseado.`** (`13px`, `Inter` 400, `colors.textSecondary`, `lineHeight: 1.45`).
6. **CTA primario**: `<Button variant="primary" fullWidth label="Enviar código" isSubmitting={isSubmitting} />` (`height: 50`).
7. **Enlace de retorno**: `<Button variant="ghost" fullWidth label="Volver al inicio de sesión" textStyle={{ color: colors.accentText }} />`.

---

### 4.5 P04B · Validación de código y nueva clave (`src/screens/p04b-reset-password/`)
- **`testID` raíz:** `p04b-reset-password-screen`
- **Propósito editorial:** Confirmar identidad mediante OTP de 6 dígitos y definir la nueva contraseña en un solo paso ordenado sin scroll innecesario en escritorio.

#### Wireframe de la tarjeta derecha (`maxWidth: 448`)
```text
+--------------------------------------------------+
| [🛡 Paso 2 de 2]                                 |  <- Badge editorial
|                                                  |
| Comprueba que eres tú                            |  <- h1 Plus Jakarta Sans 700
| Ingresa el código enviado a c***@zenvu.co y      |
| define tu nueva contraseña.                      |
|                                                  |
| Código de verificación         Reenviar en 00:45 |  <- tabular-nums
| [ 4 ] [ 8 ] [ 2 ] [ 9 ] [ 1 ] [ 0 ]              |  <- 6 celdas >= 44×48 (3+3 en 320px/1.5x)
|                                                  |
| Nueva contraseña                                 |
| [ ••••••••••••••                          (👁) ] |  <- fontSize >= 16, toggle 44×44
| ━━━━ ━━━━ ━━━━ ────  Seguridad: Fuerte           |  <- PasswordStrengthMeter compacto
|                                                  |
| Confirmar contraseña                             |
| [ ••••••••••••••                          (👁) ] |  <- validación coincidencia inline
|                                                  |
| [             Guardar nueva clave              ] |  <- CTA primario #9CC22A / #141510
|            Volver al inicio de sesión            |  <- Button ghost (>= 44px)
+--------------------------------------------------+
```

#### Anatomía exacta
1. **Pill editorial**: `<Badge variant="editorial" icon="shield" label="Paso 2 de 2" />`.
2. **Titular `<h1>`**: **`Comprueba que eres tú`** (`24px` móvil / `26px` desktop, `Plus Jakarta Sans` 700, `-0.025em`).
3. **Subtítulo contextual**: si recibe `maskedEmail` (ej. `c***@zenvu.co`), **`Ingresa el código de 6 dígitos enviado a c***@zenvu.co y define tu nueva clave.`**; si no viene correo, **`Ingresa el código de 6 dígitos que enviamos a tu correo y define tu nueva clave.`** (`14px`, `colors.textSecondary`).
4. **Bloque OTP**:
   - Cabecera en fila (`justifyContent: 'space-between'`, `alignItems: 'center'`, `flexWrap: 'wrap'`, `gap: 6`):
     - Izquierda: etiqueta **`Código de verificación`** (`13px`, `Inter` 500, `colors.textPrimary`).
     - Derecha: temporizador discreto en `TABULAR_NUMS_STYLE` (`12.5px`, `colors.textSecondary`): mientras `resendSeconds > 0` muestra **`Reenviar en 00:45`** (`aria-live="off"` para no saturar lectores cada segundo; anunciar solo al habilitarse); cuando llega a `0` se convierte en `<Pressable>` accesible **`Reenviar código`** (`Inter` 600, `colors.accentText`, `hitSlop` alcanzando `44×44`, `accessibilityLiveRegion="polite"` al reenviar: `"Enviamos un nuevo código de verificación."`).
   - **`AuthOtpInput`** de 6 celdas (`>= 44×48px`, pegado rápido de 6 dígitos, `tabular-nums`, degradación automática a `3 + 3` en `320px` o `fontScale >= 1.5`).
5. **Campos de nueva clave (`gap: 10`)**:
   - **`Nueva contraseña`** (`PasswordField`, `autoComplete="new-password"`, `fontSize: 16`, toggle `44×44`) + `PasswordStrengthMeter` compacto.
   - **`Confirmar contraseña`** (`PasswordField`, `autoComplete="new-password"`, `fontSize: 16`, toggle `44×44`). Error inline claro si no coinciden (`Las contraseñas no coinciden.`).
6. **CTA primario**: `<Button variant="primary" fullWidth label="Guardar nueva clave" isSubmitting={isSubmitting} />` (`height: 48–50`).
7. **Enlace de retorno**: `<Button variant="ghost" fullWidth label="Volver al inicio de sesión" textStyle={{ color: colors.accentText }} />`.

---

## 5. Los 5 Estados UI, 4 Modos Visuales, Motion y Accesibilidad WCAG 2.2 AA+

### 5.1 Matriz obligatoria de los 5 estados UI por pantalla

Toda pantalla acepta `uiState: UiAsyncState` (`'ideal' | 'loading' | 'empty' | 'error' | 'offline'`) y `errorInfo?: UiErrorInfo`, manteniendo la cabecera `AuthSplitShell` siempre operativa (tema, accesibilidad y botón `Volver` jamás bloqueados). Los esqueletos viven unificados en `src/components/auth/AuthSkeleton.tsx`.

| Estado | P03 · Autenticación | P03A · Iniciar sesión | P03B · Registro | P04 · Recuperación | P04B · Validar código |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Ideal** | Panel atmósfera (desktop) + tarjeta con `Accede a ZENVU`, 3 acciones y nota legal | Panel + tarjeta con inputs, `Recordarme` (`false`), CTA `Ingresar`, acceso social compacto y botón `Acceso rápido demo` -> `AccessibleModal` sólido | Panel + tarjeta con `AuthStepper`, selector exclusivo `Comprador`/`Empresa`, Plan Escudo condicional, campos + fortaleza, 3 casillas Ley 1581 (`false`) y `Crear cuenta` | Panel + tarjeta con `Recuperación`, `Volvamos a entrar`, correo, aviso de envío y `Enviar código` | Panel + tarjeta con `Paso 2 de 2`, `Comprueba que eres tú`, 6 celdas OTP + temporizador, 2 campos clave y `Guardar nueva clave` |
| **2. Carga (`loading` · Skeleton `CLS = 0`)** | Skeleton dentro de `SurfaceCard`: pill `96×22`, título `65%×28`, 2 líneas texto, 2 bloques pill `50px`, enlace `44px` | Skeleton estructural: cabecera + pill demo, título, 2 bloques input (`14px` label + `46px` caja), fila auxiliar, CTA `50px` y 3 botones sociales `44px` | Skeleton estructural: stepper 3 nodos, selector `50px`, 3 inputs `46px`, barra fortaleza, 3 filas checkbox y CTA `50px` | Skeleton estructural: pill, título, subtítulo, 1 input `46px`, bloque callout `56px` y CTA `50px` | Skeleton estructural: pill, título, fila 6 celdas OTP `48px`, 2 inputs `46px` y CTA `50px` |
| **3. Vacío (`empty` · `EmptyState`)** | `Acceso temporalmente no disponible` — descripción humana + acción `Volver al inicio` | `No hay métodos de acceso disponibles` — descripción humana + acción `Volver a autenticación` | `El registro no está disponible en este momento` — descripción humana + acción `Volver a autenticación` | `No hay un correo configurado para recuperar` — descripción humana + acción `Volver al inicio de sesión` | `Necesitas solicitar un código primero` — `Antes de definir una nueva clave, solicita un código de verificación con tu correo.` + CTA primario `Solicitar código` |
| **4. Error (`error` · `ErrorState`)** | `No pudimos cargar las opciones de acceso` + mensaje humano sin códigos HTTP + botón **`Reintentar`** | `No pudimos conectar con el inicio de sesión` + mensaje humano + **`Reintentar`** (y secundario `Volver`) | `No pudimos preparar el formulario de registro` + mensaje humano + **`Reintentar`** | `No pudimos enviar el código de verificación` + mensaje humano + **`Reintentar`** | `No pudimos validar tu solicitud de cambio de clave` + mensaje humano + **`Reintentar`** y `Solicitar nuevo código` |
| **5. Offline (`offline` · `OfflineBanner`)** | `OfflineBanner` compacto encima de la tarjeta (`Sin conexión a internet. Conéctate para acceder a tu cuenta.` + `Reintentar`); acciones de red informan o deshabilitan submit con explicación | `OfflineBanner` encima de la tarjeta; inputs permanecen legibles para no perder texto escrito, CTA `Ingresar` y acceso social muestran estado deshabilitado claro con aviso de conexión | `OfflineBanner` encima de la tarjeta; el usuario conserva lo escrito en borrador y `Crear cuenta` espera reconexión (`Reintentar` visible) | `OfflineBanner` encima de la tarjeta; `Enviar código` espera conexión con aviso claro | `OfflineBanner` encima de la tarjeta; el usuario puede terminar de digitar el código y las claves sin pérdida de datos; `Guardar nueva clave` espera reconexión |

### 5.2 Matriz de los 4 Modos Visuales + Transparencia Reducida

| Elemento Auth | `light` | `dark` | `light+high-contrast` (`>= 7:1`) | `dark+high-contrast` (`>= 7:1`) | `reducedTransparency` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Lienzo (`bgCanvas`)** | `#E5E2DC` | `#191917` | `#F2F0EC` | `#0B0B0A` | Sin cambios |
| **Tarjeta formulario (`SurfaceCard surface`)** | `rgba(255,255,255,0.56)` + `blur(14)` + borde `1px rgba(255,255,255,0.82)` | `rgba(44,44,41,0.67)` + `blur(14)` + borde `1px rgba(255,255,255,0.13)` | `#FFFFFF`, `blur: 0`, borde `2px #1B1B19` | `#141513`, `blur: 0`, borde `2px #D4D6CE` | `#EFECE9` / `#242522`, `blur: 0`, borde sólido `1px` |
| **Panel atmósfera izquierdo (desktop)** | `hero-tech.webp` + fusión clara suave | `hero-tech-dark.webp` + fusión carbón suave | **Sin foto de fondo**; superficie sólida `#FFFFFF` + borde `2px #1B1B19` | **Sin foto de fondo**; superficie sólida `#141513` + borde `2px #D4D6CE` | Foto con scrim sólido opaco en zona de texto, `blur: 0` |
| **Inputs y celdas OTP** | Fondo `rgba(255,255,255,0.56)`, borde `1px #757370`, foco `2px #4F660E` | Fondo `rgba(48,48,45,0.68)`, borde `1px #7A7C76`, foco `2px #A8D030` | Fondo `#FFFFFF`, borde `2px #000000`, foco `2px #000000` | Fondo `#1C1E1B`, borde `2px #FFFFFF`, foco `2px #FFFFFF` | Fondo sólido `#F4F2EF` / `#2E302C` |
| **CTA Primario** | `#9CC22A` + texto **`#141510`** | `#9CC22A` + texto **`#141510`** | `#9CC22A` + texto `#000000` + borde `2px #000000` | `#B9E82E` + texto `#000000` + borde `2px #FFFFFF` | Sin cambios |
| **Enlaces y textos acento** | `#4F660E` | `#A8D030` | `#344A00` (subrayado en foco/hover) | `#C9F73E` (subrayado en foco/hover) | Sin cambios |
| **Modal `Acceso rápido demo` y modales legales** | **Sólido `#F6F5F1`** + `MODAL_SCRIM` | **Sólido `#222220`** + `MODAL_SCRIM` | **Sólido `#FFFFFF`** + borde `2px #1B1B19` | **Sólido `#141513`** + borde `2px #D4D6CE` | Ya son 100% sólidos siempre |

### 5.3 Coreografía de Motion (`emil-design-eng` · reutilizando `src/theme/motion.ts`)
Solo propiedades aceleradas por GPU (`transform`, `opacity`) en `Animated` (con `NATIVE_DRIVER`) y transiciones CSS discretas en web (`getWebTransitionStyle`). **Prohibido animar `height`, `width`, `padding`, `margin` o hacer shake horizontal.**

| Interacción Auth | Propiedades GPU | Duración / Curva (`src/theme/motion.ts`) | Comportamiento `reduceMotion: true` |
| :--- | :--- | :--- | :--- |
| **Entrada de tarjeta Auth al montar pantalla** | `opacity: 0 -> 1`, `translateY: 8 -> 0` | `MOTION_DURATION.normal` (`220ms`), `easeOutQuint` | Inmediato (`0ms`, `opacity: 1`, `translateY: 0`) |
| **Cambio de paso en P03B (`1 -> 2 -> 3`)** | `opacity: 0 -> 1`, `translateX: ±10 -> 0` *(dirección consciente)* | `MOTION_DURATION.media` (`200ms`), `easeOutQuint` | Cambio instantáneo (`0ms`, sin `translateX`) |
| **Selector exclusivo `Comprador` / `Empresa`** | Transición `background-color`/`border-color` + aparición aviso Plan Escudo (`opacity: 0 -> 1`, `translateY: -4 -> 0`) | `MOTION_DURATION.fast` (`160ms`) / `pill` (`180ms`), `easeOutCubic` | Cambio directo (`0ms`, sin `translateY`) |
| **Error inline de campo o alerta de credenciales** | `opacity: 0 -> 1`, `translateY: -4 -> 0` *(CERO shake lateral)* | `MOTION_DURATION.fast` (`160ms`), `easeOutCubic` | Aparición directa (`0ms`) |
| **Checkbox marcado (`Recordarme` / Ley 1581)** | Icono `check`: `scale: 0.78 -> 1`, `opacity: 0 -> 1` | `MOTION_DURATION.fast` (`160ms`), `easeOutCubic` | Cambio instantáneo (`scale: 1`) |
| **Celda OTP al recibir dígito** | Micro-asentamiento `scale: 0.96 -> 1` + borde | `120ms`, `easeOutCubic` | Sin `scale`; solo borde inmediato |
| **Botones (`Ingresar`, sociales, `Acceso rápido demo`)** | Press `scale(0.97)` (`100ms`), retorno `160ms`; flecha CTA `translateX(+2px)` en hover web | `MOTION_DURATION.press` / `fast`, `easeOutCubic` | Sin `scale`/`translateX`; `opacity: 0.85` en press |
| **Modal `Acceso rápido demo` y modales legales** | Hereda `AccessibleModal` (`useModalMotion`): entrada `220ms easeOutQuint`, salida `160ms easeInQuad`, backdrop `180ms` / `140ms` | Tokens de `AccessibleModal.tsx` | Montaje/desmontaje inmediato (`0ms`) |
| **Skeleton de carga (`loading`)** | Hereda `Skeleton.tsx`: pulso `opacity 0.45 <-> 0.85` (`1200ms easeInOutSine`) | `Skeleton.tsx` | Estático en `opacity: 0.65` |

### 5.4 Accesibilidad WCAG 2.2 AA+ y Resiliencia ante Datos Largos / Texto al 200%
1. **Un solo `<h1>` por pantalla**, jerarquía limpia (`<h1> -> <h2>`) y landmarks `<header>` (`role="banner"`), `<main id="main-content">` y skip-link heredado de `ScreenContainer`.
2. **Foco visible (`WCAG 2.4.7 / 2.4.11 / 2.4.13`)**: todos los inputs, botones, enlaces inline, checkboxes, radios de rol y celdas OTP usan `getWebFocusRingStyle(isFocused, colors.focusRing)` (`2px solid`, `offset: 2`) en navegación por teclado.
3. **Áreas táctiles (`WCAG 2.5.8`)**: todos los controles `>= 44×44px` (incluyendo toggle ver/ocultar contraseña, 6 celdas OTP, disparador `Acceso rápido demo` vía `hitSlop`, enlaces `¿Olvidaste tu contraseña?`, `Crear cuenta`, `Reenviar código` y `Ver política`).
4. **Inputs `>= 16px`**: ningún `TextInput` baja de `16px`, evitando auto-zoom involuntario en iOS Safari y asegurando confort visual.
5. **Resiliencia ante datos largos y escala `200%`**:
   - **Correos largos (`usuario.corporativo.extremadamente.largo@distribuidora-nacional.com.co`)**: los inputs tienen `minWidth: 0, flex: 1` con scroll horizontal interno nativo del campo, sin ensanchar jamás la tarjeta; en P04B el correo enmascarado usa wrap seguro (`flexShrink: 1`).
   - **Nombres comerciales largos (`80+` caracteres en P03B Empresa)**: en escritorio al `100%` cada columna tiene `minWidth: 0`; a partir de `fontScale >= 1.25` se apilan en 1 sola columna.
   - **Texto al `200%`**:
     - `AuthSplitShell` desactiva el candado `fitDesktopViewport` cuando `fontScaleMultiplier > 1` permitiendo scroll vertical fluido sin solapamiento.
     - En P03A la fila `Recordarme` + `¿Olvidaste tu contraseña?` envuelve limpiamente (`flexWrap: 'wrap'`), y los 3 botones sociales pasan a 1 columna vertical con etiquetas completas.
     - En P04B y Paso 2 de P03B, `AuthOtpInput` pasa de `1×6` a `2×3` (`>= 44×48` por celda) para que los dígitos nunca se corten ni desborden `320px`.
     - Todos los botones primarios/secundarios usan `minHeight: 48` + `paddingVertical: 10` (nunca `height` rígido con `numberOfLines={1}` que mutile texto al `200%`).

---

## 6. Checklist Gate QA para Implementación (`sebastian-mobile` y `tomas-qa`)

- [ ] **Aislamiento total**: 5 carpetas independientes en `src/screens/` (`p03-auth-landing`, `p03a-login`, `p03b-register`, `p04-password-recovery`, `p04b-reset-password`) + primitivos compartidos únicamente en `src/components/auth/`, cumpliendo `no-restricted-imports`.
- [ ] **0 `BottomDock` y 0 `SearchBar`** en las 5 pantallas en cualquier viewport.
- [ ] **ADN vivo exacto**: lienzo `#E5E2DC` (Claro) / `#191917` (Oscuro), `SurfaceCard` cristal sutil, acento `#9CC22A`/`#141510`, enlaces `#4F660E`/`#A8D030`, modales `AccessibleModal` **sólidos** (`#F6F5F1`/`#222220` + `MODAL_SCRIM`), formato oración 100%.
- [ ] **Desktop `1280×800` y `1440×900` (`100%`)**: split 2 columnas con `hero-tech.webp` / `hero-tech-dark.webp`, isotipo `Z` + `Crafted for few`, 3 garantías reales y tarjeta `maxWidth: 448`; **`0` scroll vertical innecesario** en P03, P03A, P04, P04B y presupuesto controlado en P03B.
- [ ] **Móvil `320×568` y `390×844`**: barra superior 3 zonas (`Volver`, marca/título, tema + accesibilidad), **`0px` scroll horizontal**, OTP en `3+3` en `320px` con celdas `>= 44×48`, inputs `>= 16px`.
- [ ] **Reglas funcionales críticas**:
  - P03A: `Recordarme` desmarcada por defecto; `Acceso rápido demo` compacto -> abre `AccessibleModal` sólido con `Comprador`, `Empresa`, `Administrador`, `Simular error`.
  - P03B: stepper 3 pasos, rol estrictamente exclusivo (`Comprador` | `Empresa / Vendedor`), aviso `"Alta inicial en borrador · 0 PDFs obligatorios"` en Empresa, `PasswordStrengthMeter` con texto + barras, 3 casillas Ley 1581 separadas y desmarcadas por defecto.
  - P04B: 6 dígitos OTP `tabular-nums` con pegado rápido y temporizador de reenvío.
- [ ] **5 estados UI (`ideal`, `loading`, `empty`, `error`, `offline`)** y **4 modos visuales + `reduceMotion` + texto `200%`** verificados con 0 errores/warnings de consola y `CLS = 0`.
