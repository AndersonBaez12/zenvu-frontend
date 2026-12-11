# docs/DESIGN-FASE5-BUYER-CORE.md — Especificación Editorial, UI y Motion · Fase 5 (Comprador Núcleo)

> **Dirección de Arte y Motion:** Valentina (Estética editorial minimalista de estudio humano + `emil-design-eng`)  
> **Alcance exacto:** 4 pantallas aisladas de Comprador Núcleo — **P10 · Comprador · Dashboard / Mi cuenta**, **P11 · Catálogo y búsqueda · Autenticado**, **P11A · Detalle de producto · Autenticado** y **P12 · Pedidos y compras · Gestión**  
> **Sincronización obligatoria con molde vivo en disco:** [DESIGN.md](../DESIGN.md) · [docs/DESIGN-FASE4-AUTH.md](./DESIGN-FASE4-AUTH.md) · [docs/ARCHITECTURE-FASE5-BUYER-CORE.md](./ARCHITECTURE-FASE5-BUYER-CORE.md) · [docs/MOTION.md](./MOTION.md) · [src/theme/tokens.ts](../src/theme/tokens.ts) · [src/theme/motion.ts](../src/theme/motion.ts) · [SurfaceCard.tsx](../src/components/ui/SurfaceCard.tsx) · [AccessibleModal.tsx](../src/components/ui/AccessibleModal.tsx) · [BottomDock.tsx](../src/components/navigation/BottomDock.tsx)  
> **Plataforma objetivo:** React Native + TypeScript (`strict: true`, `0 any`) con Expo SDK 55 y `react-native-web`  
> **Viewports oficiales de auditoría:** `320×568`, `390×844`, `768×1024`, `1280×800`, `1440×900`  
> **Accesibilidad obligatoria:** W3C WCAG 2.2 Nivel AA+ en los 4 modos visuales (`light`, `dark`, `light+high-contrast` `>= 7:1`, `dark+high-contrast` `>= 7:1`), escala de texto hasta `200%`, `prefers-reduced-motion` y `prefers-reduced-transparency`.

---

## 1. Dirección de Arte Anti-IA y Contrato Visual Vivo (Fase 5)

### 1.1 ADN vivo obligatorio (idéntico a P01 y Fase 4)
Los bocetos de P10, P11, P11A y P12 sirven **exclusivamente como referencia funcional** de qué resuelve cada pantalla. Se prohíbe trasladar su estética blanca plana, cajas apiladas genéricas o textos en `MAYÚSCULAS SOSTENIDAS`. Las 4 pantallas heredan el ADN arquitectónico vivo en `src/theme/tokens.ts`:

- **Lienzo base (`colors.bgCanvas`)**:
  - `light`: piedra mineral cálida **`#E5E2DC`** (`stone[300]`).
  - `dark`: carbón mate neutro **`#191917`** (`charcoal[875]`).
  - `light+high-contrast`: **`#F2F0EC`** (cero blur, cero transparencias, bordes `2px`).
  - `dark+high-contrast`: **`#0B0B0A`** (cero blur, cero transparencias, bordes `2px`).
- **Tarjetas arquitectónicas (`SurfaceCard variant="surface"`)**:
  - Cristal sutil con borde especular fino (`1px`: `rgba(255,255,255,0.82)` en claro / `rgba(255,255,255,0.13)` en oscuro; `2px` sólido en alto contraste), sombra neutra suave en `light` y gradiente grafito imperceptible en `dark` web.
  - Degradación determinista a sólido (`#EFECE9` claro / `#242522` oscuro, `blur = 0`) cuando `reducedTransparency || highContrast`.
- **Acento lima oliva calibrado**:
  - CTA primario, badges de descuento, progreso destacado y botón central `Z`: **`#9CC22A`** (`#B9E82E` en `dark+high-contrast`).
  - Tinta encima de `--accent-bg`: **obligatoriamente `#141510`** (`#000000` en HC). Nunca texto blanco sobre verde lima.
  - Enlaces interactivos, precios COP, KPIs destacados y `focusRing`: **`#4F660E`** (`light`), **`#A8D030`** (`dark`), **`#344A00`** (`light+high-contrast`), **`#C9F73E`** (`dark+high-contrast`).
  - Iconos de acento: **`#658017`** (`light`), **`#9CC22A`** (`dark`), **`#3B5400`** (`light+high-contrast`), **`#C9F73E`** (`dark+high-contrast`).
- **Tipografía y formato oración 100%**:
  - Títulos, cifras KPI, scoring y precios: `Plus Jakarta Sans` (`600` / `700`), tracking negativo proporcional `-0.025em`.
  - Cuerpo, controles, tabs, etiquetas y avisos legales: `Inter` (`400` / `500` / `600`).
  - **`TABULAR_NUMS_STYLE` (`fontVariant: ['tabular-nums']`) obligatorio** en precios COP (`$ 4.199.000`), scoring (`4.85 / 5.00`), KPIs (`2`, `12`, `1`, `3`), ratings (`4.8`, `(1.024)`), conteos de resultados, cantidad del stepper, códigos de orden (`ORD-0091`, `ORD-0005`, `ORD-0100`, `RES-0042`) y fechas/horas (`America/Bogota`).
  - **Formato oración en el 100% de la UI** (`textTransform: 'uppercase'` prohibido). Únicas siglas permitidas en copy visible: `ZENVU`, `COP`, `IVA`, `PIN`, `ARCO`, `PQRS`, `ORD`, `RES`, `USB`, `OLED`, `GPS`, `NFC`, `ANC`, `RAM`, `SSD`, `IPS`, `RTX`, `5G`, `GB`, `TB`, `W`.
- **Modales 100% sólidos vs. glassmorphism exclusivo del Dock**:
  - Todo modal, popover o sheet de Fase 5 (`¿Cómo se calcula?` RF-86 en P10, `Ordenar` y `Filtrar` en P11, `ReservationModal` en P11A, `OrderDetailModal` en P12, `BuyerCartModal` y `AccessibilityPopover`) usa obligatoriamente **`AccessibleModal`** con **`SurfaceCard variant="modal"`** (**sólido `#F6F5F1` claro / `#222220` oscuro / `colors.bgSurface` HC**) sobre **`MODAL_SCRIM`** (`rgba(0, 0, 0, 0.55)`).
  - **Prohibido aplicar `variant="dock"` o `backdropFilter` translúcido en modales.** El glassmorphism translúcido (`blur(24px) saturate(180%)`) es **exclusivo de `BottomDock`** (y la barra superior sticky de escritorio `64px`).

### 1.2 Lista negra específica de Fase 5 (estrictamente prohibido)
1. **Cero clonación de wireframes blancos planos**: prohibido apilar cajas blancas sin ritmo editorial, textos en mayúsculas (`EN PREPARACIÓN`, `AÑADIR AL CARRITO`, `IR AL CARRITO`) o barras de progreso chillonas/neón.
2. **Cero segundo buscador en P11 (`>= 768px`)**: en tablet y escritorio existe **exactamente 1 `AppHeader` (`64px`) con buscador integrado (`desktopSearchProps`)**. Jamás montar `SearchBar` bajo el título `Catálogo` en `>= 768px`.
3. **Cero `BottomDock` fuera de su contrato**:
   - **P10, P11, P12**: `BottomDock` visible **solo en `< 768px`** (`paddingBottom: 112 + insets.bottom` dentro del `ScrollView`) y **`0` `BottomDock` en `>= 768px`**.
   - **P11A**: **`0` `BottomDock` en todos los viewports** (`320`, `390`, `768`, `1280`, `1440px`).
4. **Cero `nested-interactive` (`axe-core`)**: en P11 (`BuyerProductCard`) y P12 (`BuyerOrderCard`), **nunca** anidar botones (`Favorito`, `Añadir al carrito`, `Ver detalle`) dentro de un `<Pressable>` padre. Siempre estructurar controles interactivos como **hermanos** en el árbol DOM/RN.
5. **Cero dark patterns y cero cajas negras algorítmicas**: prohibidas urgencias falsas en stock, precios tachados ficticios o puntuaciones opacas en P10 (el scoring RF-86 explica siempre sus criterios transparentes en 1 clic).
6. **Cero edición de archivos bloqueados de Fases 3 y 4**: no modificar `P01`, `P02`, `P02A`, `P03`–`P04B`, `AppHeader.tsx`, `DesktopHeaderBar.tsx`, `ProductCard.tsx`, `BottomDock.tsx`, `AccessibleModal.tsx`, `SurfaceCard.tsx`, `src/theme/tokens.ts`, `Icons.tsx`, `storage.ts` ni `src/components/auth/**`. Cero imports cruzados entre carpetas de `src/screens/` (`no-restricted-imports`). La cabecera de rol comprador (`BuyerHeader.tsx` en `src/components/buyer/`) replica al píxel la geometría de `AppHeader` (`64px` en `>= 768px`, 3 zonas en `< 768px`) sin tocar el archivo público.

---

## 2. Arquitectura Responsive y Matriz Maestra de Viewports

Basada en `useResponsive()` (`src/hooks/useResponsive.ts`):

| Breakpoint | Ancho (px) | `containerMaxWidth` | `horizontalPadding` | Cabecera | `BottomDock` | P10 Layout | P11 Grilla | P11A Layout | P12 Layout |
| :--- | :--- | :---: | :---: | :--- | :---: | :--- | :---: | :--- | :--- |
| **Compacto** | `320 – 389` (`320×568`) | `100%` | `12px` | `BuyerHeader` móvil 3 zonas | Sí (P10/P11/P12) · **No P11A** | 1 col (`KPIs 2×2` -> `1 col` si `>= 1.5x`) | `2` cols (`1` col si `>= 1.3x`) | 1 col apilada; acciones apiladas | 1 col; tabs con wrap/scroll |
| **Móvil** | `390 – 767` (`390×844`) | `100%` | `16px` | `BuyerHeader` móvil 3 zonas | Sí (P10/P11/P12) · **No P11A** | 1 col (`KPIs 2×2`, `Accesos 2×2`) | `2` cols (`gap: 12`) | 1 col apilada; acciones en fila | 1 col vertical |
| **Tablet** | `768 – 1023` (`768×1024`) | `960px` | `24px` | `BuyerHeader` único `64px` | **No (0)** | 1 col aireada (`KPIs 4×1` o `2×2`, `Accesos 2×2`) | `3` cols (`gap: 16`, **1 buscador**) | **2 cols `56% / 44%` sticky** | 1 col o 2 cols si `>= 900px` |
| **Escritorio** | `1024 – 1279` / `1280×800` | `1184` / `1280` | `24` / `32` | `BuyerHeader` único `64px` | **No (0)** | **2 cols asimétricas `54% / 46%` · `<= 100dvh`** | `4` cols (`gap: 16`, **1 buscador**) | **2 cols `56% / 44%` sticky** | **2 cols `36% / 64%`** (`Compra actual` sticky) |
| **Amplio** | `>= 1440` (`1440×900`) | `1320px` | `32px` | `BuyerHeader` único `64px` | **No (0)** | **2 cols asimétricas `54% / 46%` · `<= 100dvh`** | `4` cols (`gap: 20`, **1 buscador**) | **2 cols `56% / 44%` sticky** | **2 cols `36% / 64%`** (`Compra actual` sticky) |

---

## 3. Especificación Pixel-Ready de las 4 Pantallas

---

### 3.1 P10 · Comprador · Dashboard / Mi cuenta (`src/screens/p10-buyer-dashboard/`)

- **`testID` raíz:** `p10-buyer-dashboard-screen`
- **Objetivo editorial:** Panel personal de control sobrio y táctil. Comunica reputación transparente (RF-86), pulso de pedidos y accesos clave en un solo golpe de vista en escritorio sin scroll vertical innecesario.
- **Cabecera y navegación (`BuyerHeader` · misma gramática visual que `AppHeader`):**
  - `< 768px`: `BuyerHeader` móvil 3 zonas (`activeDestination="dashboard"`, menú lateral `onOpenMenu`, marca ZENVU, tema y accesibilidad) + `BottomDock` flotante (`bagCount={cartSummary.totalItems}`, `paddingBottom: 112 + insets.bottom`).
  - `>= 768px`: `BuyerHeader` único (`64px`, `0` `BottomDock`), 1 sola fila sticky con navegación `Inicio` (`P10`), `Catálogo` (`P11`), `Pedidos` (`P12`), botón de carrito con conteo `tabular-nums`, tema y accesibilidad.

#### Wireframe de arquitectura (Móvil vs. Escritorio `<= 100dvh`)
```text
MÓVIL (320×568 / 390×844)                     ESCRITORIO (1280×800 / 1440×900 · <= 100dvh · 0 SCROLL)
+-----------------------------------+         +-----------------------------------------------------------------------+
| (≡)      [Z] Z E N V U     (☀)(♿)|         | [Z] Z E N V U  | Inicio  Catálogo  Pedidos |      (Carrito 2) (☀)(♿)|
+-----------------------------------+         +-----------------------------------+-----------------------------------+
| +-------------------------------+ |         | COLUMNA IZQUIERDA (~54%, gap 16)  | COLUMNA DERECHA (~46%, gap 16)    |
| | [✦ Comprador]   [✓ Verificado]| |         | +-------------------------------+ | +-------------------------------+ |
| | Hola, Carlos                  | |         | | [✦ Comprador]   [✓ Verificado]| | | Accesos rápidos               | |
| | Resumen de tu cuenta ZENVU.   | |         | | Hola, Carlos                  | | | Atajos principales            | |
| | ----------------------------- | |         | | Resumen de tu actividad...    | | | +------------+ +------------+ | |
| | Scoring del comprador  (i)?   | |         | | ----------------------------- | | | | [⊞]        | | [🛍 2]     | | |
| | 4.85 / 5.00 [✓ Confiable]     | |         | | Scoring del comprador  (i)?   | | | | Catálogo   | | Carrito    | | |
| | ███████████████████░░ 0–5.00  | |         | | 4.85 / 5.00   [✓ Confiable]   | | | | Explorar   | | 2 productos| | |
| +-------------------------------+ |         | | ██████████████████░░ 0.00-5.00| | | +------------+ +------------+ | |
| +--------------+ +--------------+ |         | +-------------------------------+ | | +------------+ +------------+ | |
| | [🚚] 2       | | [♥] 12       | |         | +--------------+ +--------------+ | | | [🚚]       | | [👤]       | | |
| | En tránsito  | | Favoritos    | |         | | [🚚]  2    > | | [♥]  12    > | | | | Seguimiento| | Mi perfil  | | |
| +--------------+ +--------------+ |         | | En tránsito  | | Favoritos    | | | | 2 activos  | | ARCO · PQRS| | |
| +--------------+ +--------------+ |         | +--------------+ +--------------+ | | +------------+ +------------+ | |
| | [📅] 1       | | [🔔] 3       | |         | +--------------+ +--------------+ | +-------------------------------+ |
| | Reserva pend.| | Notificac.   | |         | | [📅]  1    > | | [🔔]  3    > | | +-------------------------------+ |
| +--------------+ +--------------+ |         | | Reserva pend.| | Notificac.   | | | Último pedido        Ver todo | |
| +-------------------------------+ |         | +--------------+ +--------------+ | | [img .webp] ORD-0005 [En cam] | |
| | Accesos rápidos (2×2)         | |         |                                   | | Laptop Gaming Z15 · $4.199.000| |
| +-------------------------------+ |         |                                   | | 🔒 Requiere PIN · 10 dic 2026 | |
| | Último pedido en curso        | |         |                                   | | [       Ver seguimiento     ] | |
| +-------------------------------+ |         |                                   | +-------------------------------+ |
|     ╭─── BottomDock ───╮          |         +-----------------------------------+-----------------------------------+
+-----------------------------------+
```

#### Presupuesto estricto `<= 100dvh` en Escritorio (`1280×800` y `1440×900`)
Activado cuando `responsive.fitDesktopViewport === true` (`width >= 1280 && height >= 760 && fontScaleMultiplier === 1`):

| Bloque | Alto en `1280×800` | Alto en `1440×900` | Notas de contención |
| :--- | :---: | :---: | :--- |
| `BuyerHeader` único (patrón `AppHeader` `64px`) | `64px` | `64px` | 1 fila sticky, `0` `BottomDock` |
| Padding vertical del contenedor (`top 18 + bottom 18`) | `36px` | `48px` | Aire limpio sobre lienzo `#E5E2DC` / `#191917` |
| **Columna izquierda** (`flex: 1.15`, `gap: 16px`):<br>1) Bienvenida + Scoring RF-86 (`~292px`)<br>2) Cuadrícula `2×2` de 4 KPIs (`2 × 120px + 12px = 252px`) | **`560px`** | **`588px`** | Ambas tarjetas con `padding: 18–20px`; cero paddings inflados |
| **Columna derecha** (`flex: 0.85`, `gap: 16px`):<br>1) Accesos rápidos `2×2` (`~304px`)<br>2) Último pedido en curso (`~240px`) | **`560px`** | **`588px`** | Alineación inferior equilibrada con columna izquierda |
| **Total vertical ocupado** | **`660px <= 800px`** | **`700px <= 900px`** | **0 scroll vertical innecesario** (`140px` margen de seguridad contra fuentes del SO). Si `fontScaleMultiplier > 1` o `height < 760`, degrada a `ScrollView` natural |

#### Anatomía exacta por módulo en P10
1. **Tarjeta editorial de bienvenida + Scoring del Comprador (RF-86)** (`BuyerScoringBadge`):
   - Contenedor: `SurfaceCard variant="surface" borderRadius={RADII.hero} elevation="card"`, padding `20px` (`16px` en `320px`), `gap: 12px`.
   - **Fila superior**: `<Badge variant="editorial" icon="sparkle" label="Comprador" />` + `<Badge variant="success" icon="shield" label="Cuenta verificada" />` (con `flexWrap: 'wrap'`, `gap: 8`).
   - **Saludo `<h1>`**: **`Hola, Carlos`** (`Plus Jakarta Sans` 700, `26px` desktop / `22px` móvil, `-0.025em`, `colors.textPrimary`, `flexShrink: 1`). Subtítulo breve: `Resumen de tu actividad, envíos y reputación en ZENVU.` (`14px`, `Inter` 400, `colors.textSecondary`, máx. 2 líneas).
   - **Divisor fino**: `1px solid colors.divider`.
   - **Bloque Scoring del Comprador (`0.00–5.00`, RF-86)**:
     - Cabecera (`flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8`):
       - Izquierda: etiqueta **`Scoring del comprador`** (`13px`, `Inter` 600, `colors.textSecondary`).
       - Derecha: botón inline accesible **`¿Cómo se calcula?`** (`minHeight: 44`, `paddingHorizontal: 10`, icono `info` `15px` de `BuyerIcons` + texto `13px`, `Inter` 600, `colors.accentText`, `testID="p10-scoring-explainer-trigger"`).
     - Fila cifra + nivel (`flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8`):
       - Cifra: **`4.85`** (`Plus Jakarta Sans` 700, `28px`, `TABULAR_NUMS_STYLE`, `colors.priceTextOnSurface`) + **`/ 5.00`** (`14px`, `Inter` 500, `TABULAR_NUMS_STYLE`, `colors.textSecondary`).
       - Nivel semántico accesible (texto + icono + color): `>= 4.50` -> `<Badge variant="success" label="Nivel confiable" />`; `3.00–4.49` -> `<Badge variant="neutral" icon="check" label="Nivel estándar" />`; `< 3.00` -> `<Badge variant="warning" label="En revisión" />`.
     - **Medidor / barra accesible (`role="progressbar"`)**:
       - Contenedor `View` con `role={Platform.OS === 'web' ? 'progressbar' : undefined}`, `aria-valuemin={0}`, `aria-valuemax={5}`, `aria-valuenow={score}`, `aria-valuetext={`${score.toFixed(2)} de 5.00, ${tierLabel}`}`, `accessibilityRole="progressbar"`, `accessibilityValue={{ min: 0, max: 5, now: score }}`.
       - Track `height: 8px`, `borderRadius: RADII.pill`, `backgroundColor: colors.bgSubtle`, `borderWidth: components.borderWidth`, `borderColor: colors.borderSubtle`, `overflow: 'hidden'`.
       - Relleno interno GPU-amigable: `width: '100%'` escalado con `scaleX: score / 5` (`transformOrigin: 'left center'`) o porcentaje estático en `reduceMotion`, `backgroundColor: isHighContrast ? colors.accentIcon : colors.accentBg`, `borderRadius: RADII.pill`.
       - Escala inferior: `0.00` · `2.50` · `5.00` (`12px`, `TABULAR_NUMS_STYLE`, `colors.textSecondary`).
   - **Modal `¿Cómo se calcula?` (integrado en `BuyerScoringBadge`)**:
     - Usa **`AccessibleModal`** (`placement={responsive.isMobileLayout ? 'sheet' : 'center'}`, `maxWidth={460}`, `testID="p10-scoring-modal"`) -> superficie **100% sólida** (`SurfaceCard variant="modal"` `#F6F5F1`/`#222220` sobre `MODAL_SCRIM`).
     - Título: `¿Cómo se calcula tu scoring?` · Subtítulo: `Transparencia algorítmica de tu reputación en ZENVU (0.00 a 5.00).`
     - Desglose claro en 3 factores con pesos reales en `tabular-nums`:
       1. `Cumplimiento de pagos y reservas (45%)` — Pagos confirmados sin contracargos y abonos cumplidos dentro del plazo.
       2. `Entregas confirmadas (35%)` — Recepción oportuna de pedidos y validación correcta de PIN en compras mayores a $ 300.000 COP.
       3. `Historial y uso transparente (20%)` — Antigüedad de cuenta y ejercicio regular de garantías y derecho de retracto.
     - Nota de garantía: `Tu puntuación no usa datos sensibles ni variables discriminatorias. Puedes solicitar revisión humana desde PQRS en Mi perfil.`
     - Pie: `<Button variant="primary" fullWidth label="Entendido" onPress={onClose} />`.

2. **Cuadrícula `2×2` de 4 KPIs (`BuyerKpiStrip`)**:
   - 4 tarjetas interactivas (`accessibilityRole="button"`, `minHeight: 112` desktop / `102` móvil, `borderRadius: RADII.card`, `SurfaceCard variant="surface"`, `padding: 16px`, `gap: 10px`):
     1. **`2`** — `En tránsito` (`BuyerIcon name="truck"`, `colors.bgAccentSoft`, navega a P12 tab `Activos` / seguimiento).
     2. **`12`** — `Favoritos` (`Icon name="heart-filled"`, `colors.bgAccentSoft`, navega a favoritos).
     3. **`1`** — `Reserva pendiente` (`BuyerIcon name="calendar"`, `colors.statusWarningBg` + `colors.statusWarning`, navega a P12 tab `Reservas`).
     4. **`3`** — `Notificaciones` (`BuyerIcon name="bell"`, `colors.bgAccentSoft`, con punto indicador accesible si `> 0`, navega a notificaciones).
   - En `320px` con `fontScaleMultiplier >= 1.5`: cambia de `2×2` a `1` columna (`gap: 10px`) para evitar truncamiento de `Reserva pendiente` o `Notificaciones`.

3. **Bloque `Accesos rápidos` (4 atajos curados)**:
   - Contenedor: `SurfaceCard variant="surface" borderRadius={RADII.hero}`, padding `20px` (`16px` compacto), `gap: 12px`.
   - `<h2>` **`Accesos rápidos`** (`sectionTitle`) + cuadrícula `2×2` (`gap: 10px`) de botones táctiles (`minHeight: 98` desktop / `88` móvil, `borderRadius: RADII.category`, `backgroundColor: colors.bgSubtle`, `borderWidth: components.borderWidth`, `borderColor: colors.borderSubtle`, `padding: 14px`):
     1. **`Catálogo`** — `Explorar productos` (`Icon name="grid"`, `onNavigateCatalog`).
     2. **`Carrito`** — `{cartItemCount > 0 ? `${cartItemCount} productos listos` : 'Sin productos'}` (`Icon name="bag"` + pill conteo `tabular-nums`, `onNavigateCart`).
     3. **`Seguimiento`** — `{inTransitCount} envíos activos` (`BuyerIcon name="map-pin"`, `onNavigateTracking`).
     4. **`Mi perfil`** — `Datos, ARCO y PQRS` (`Icon name="profile"`, `onNavigateProfile`).

4. **Bloque compacto `Último pedido en curso`**:
   - Contenedor: `SurfaceCard variant="surface" borderRadius={RADII.hero}`, padding `20px` (`16px` compacto), `gap: 12px`.
   - Cabecera: `<h2>` **`Último pedido en curso`** + enlace `Ver todos` (`minHeight: 44`, `colors.accentText`, navega a P12).
   - Contenido: miniatura `.webp` real (`SafeImage`, `64×64`, `fitMode="contain"`, fondo `colors.bgSubtle`, `borderRadius: RADII.md`) + `ORD-0005` (`tabular-nums`) + `<OrderStatusBadge status="in_transit" />` (`En camino`, icono `truck` + texto + color) + nombre producto (`Laptop Gaming Z15`, `numberOfLines={1}`) + `$ 4.199.000` (`tabular-nums`) + `Estimado: 10 dic 2026` (`America/Bogota`).
   - Si `totalCop > 300000`: micro-nota con `Icon name="lock"` (`13px`): `Entrega protegida con PIN`.
   - Acción: `<Button variant="secondary" fullWidth label="Ver seguimiento" onPress={...} />`. Si el usuario no tiene pedidos en curso, muestra estado compacto sereno (`No tienes envíos en curso por ahora`) con botón `Explorar catálogo`.

---

### 3.2 P11 · Catálogo y búsqueda · Autenticado (`src/screens/p11-buyer-catalog/`)

- **`testID` raíz:** `p11-buyer-catalog-screen`
- **Objetivo editorial:** Exploración autenticada rápida y curada con compra en 1 toque sin perder la limpieza mineral de P02 ni duplicar el buscador.

#### Regla crítica de buscador único (`>= 768px`)
- **En `< 768px` (`320×568`, `390×844`)**:
  1. `BuyerHeader` móvil 3 zonas (`onBack` o `onOpenMenu`, marca ZENVU, tema y accesibilidad).
  2. `OfflineBanner` (si `uiState === 'offline'`).
  3. Título `<h1>` **`Catálogo`** (`pageTitle`, `22px`) + subtítulo breve opcional (`Selección personalizada para tu cuenta`).
  4. **`SearchBar`** en cápsula (`48px`) con botón de filtros (`activeFilterCount` indicator).
  5. `BottomDock` flotante (`activeTab="categories"`, **`bagCount={cartSummary.totalItems}`** actualizado en vivo con micro-pop, `ScrollView` con `paddingBottom: 112 + insets.bottom`).
- **En `>= 768px` (`768`, `1280`, `1440px`)**:
  1. **1 única cabecera `BuyerHeader` (`64px`) con `desktopSearchProps` integrado** (`testID="p11-desktop-search"`).
  2. **0 segundo `SearchBar`** debajo de `Catálogo`.
  3. **0 `BottomDock`**.

#### Wireframe de arquitectura (Móvil vs. Escritorio)
```text
MÓVIL (390×844)                               ESCRITORIO (1280×800 / 1440×900 · 1 SOLO BUSCADOR)
+-----------------------------------+         +-----------------------------------------------------------------------+
| (≡)      [Z] Z E N V U     (☀)(♿)|         | [Z] Z E N V U | Inicio Catálogo Pedidos | (🔍 Buscar... | 🎛) | (☀)(♿)|
+-----------------------------------+         +-----------------------------------------------------------------------+
| Catálogo  (<h1>)                  |         | Catálogo  (<h1>)                                                      |
| (🔍 Buscar productos...     | 🎛 )|         | [✓ Recomendados]  [Más vendidos]  [Ofertas]  [Todos]                  |
| [✓ Recomendados] [Más vendidos] ->|         |                                                                       |
| Para ti  · 8 productos            |         | Para ti · 8 productos disponibles           [↕ Ordenar] [🎛 Filtrar]  |
|                [↕ Ordenar][🎛 Fil]|         | +-------------+  +-------------+  +-------------+  +-------------+    |
| +---------------+ +-------------+ |         | | [-14%]  (♡) |  | [-12%]  (♡) |  | [-18%]  (♡) |  | [-10%]  (♡) |    |
| | [-14%]    (♡) | | [-12%]  (♡) | |         | | [img .webp] |  | [img .webp] |  | [img .webp] |  | [img .webp] |    |
| | [ img .webp ] | | [img .webp] | |         | | Laptop Z15  |  | Audífonos X |  | Smartwatch  |  | Control Pro |    |
| | Laptop Z15    | | Audífonos X | |         | | ★ 4.9 (227) |  | ★ 4.8(1024) |  | ★ 4.8 (318) |  | ★ 4.7 (194) |    |
| | ★ 4.9 (227)   | | ★ 4.8(1024) | |         | | $ 4.199.000 |  | $ 899.000   |  | $ 749.000   |  | $ 359.000   |    |
| | $ 4.199.000   | | $ 899.000   | |         | | [🛒 Añadir] |  | [🛒 Añadir] |  | [🛒 Añadir] |  | [🛒 Añadir] |    |
| | [🛒 Añadir ]  | | [🛒 Añadir] | |         | +-------------+  +-------------+  +-------------+  +-------------+    |
| +---------------+ +-------------+ |         +-----------------------------------------------------------------------+
|     ╭─── BottomDock (bag: 3) ───╮ |
+-----------------------------------+
```

#### Anatomía de módulos y reglas interactivas en P11
1. **Chips autenticados (4 opciones en formato oración)**:
   - **`Recomendados`** (`'recommended'`) · **`Más vendidos`** (`'best_sellers'`) · **`Ofertas`** (`'deals'`) · **`Todos`** (`'all'`).
   - Geometría: `minHeight: 44`, `paddingHorizontal: 16`, `borderRadius: RADII.pill`, `gap: 8`.
   - Semántica accesible (0 errores `axe-core`): `accessibilityRole="button"`, `aria-pressed={isSelected}` (jamás `aria-selected` sobre `role="button"`).
   - En `< 768px`: `ScrollView horizontal` contenido (`showsHorizontalScrollIndicator={false}`); en `>= 768px`: `flexDirection: 'row', flexWrap: 'wrap'`.
   - Estilo activo: fondo `colors.bgAccentSoft` (`colors.accentBg` en HC), borde `1.5px colors.accentIcon` (`2px colors.borderInteractive` HC), icono `check` `14px` + texto `Inter` 600 `colors.textPrimary` (`colors.accentOnBg` HC).
2. **Cabecera de resultados `Para ti` + acciones**:
   - Fila flexible (`flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10`):
     - Izquierda: `<h2>` **`Para ti`** (`sectionTitle`) + conteo vivo **`{totalCount} productos disponibles`** (`14px`, `colors.textSecondary`, `TABULAR_NUMS_STYLE`, `accessibilityLiveRegion="polite"` / `aria-live="polite"`).
     - Derecha (`flexDirection: 'row', gap: 8, flexWrap: 'wrap'`):
       - Botón **`Ordenar`** (`minHeight: 44`, superficie `colors.bgSurface`, borde `components.borderWidth colors.borderSubtle`, radio `RADII.md`, icono `sort` + `Ordenar` + `chevron-down`). Abre `AccessibleModal` **sólido** con opciones en formato oración (`Recomendados`, `Más vendidos`, `Menor precio`, `Mayor precio`, `Mejor calificación`).
       - Botón **`Filtrar`** (`minHeight: 44`, misma geometría, icono `sliders` + `Filtrar` + pill conteo si `activeFilterCount > 0`). Abre `AccessibleModal` **sólido** con filtros de Categoría (`Todas`, `Laptops`, `Smartphones`, `Audio`, `Wearables`, `Gaming`, `Accesorios`, `Uso cotidiano`), Rango de precio COP (`Todos`, `Hasta $ 500.000`, `$ 500.000 a $ 2.000.000`, `Más de $ 2.000.000`), switches `Solo ofertas con descuento`, `Solo con stock disponible` y `Solo vendedores verificados`, más botones `Limpiar filtros` (secundario) y `Aplicar filtros` (primario).
   - Cuando existan filtros activos, tira removible de chips activos + botón `Limpiar todo` (`minHeight: 44`).
3. **Grilla responsive `2 -> 3 -> 4` de `BuyerProductCard` (0 `nested-interactive`)**:
   - Columnas: `320px` = `2` cols (`1` col si `fontScale >= 1.3`), `390px` = `2` cols (`gap: 12`), `768px` = `3` cols (`gap: 16`), `1024px+` = `4` cols (`gap: 16` en `1280` / `20` en `1440`).
   - **Estructura DOM/RN sin anidación interactiva (`0 nested-interactive`)**:
     ```text
     SurfaceCard (variant="surface", borderRadius=20)
       └─ View (cardInner, position: 'relative')
           ├─ Pressable [Hermano 1 · Abre P11A]
           │    ├─ Zona imagen .webp transparente (SafeImage aspectRatio="4/3", fitMode="contain" + sombra de contacto)
           │    └─ Cuerpo datos: Nombre (máx 2 líneas), ★ 4.8 (1.024) tabular-nums, precio tachado, precio COP tabular-nums
           ├─ View (pointerEvents="none") -> Badge descuento [-14%] (top: 8, left: 8)
           ├─ ProductFavoriteButton [Hermano 2 · 44×44 absoluto top: 2, right: 2 · micro-pop · aria-pressed]
           └─ View (actionFooter, paddingHorizontal: 12, paddingBottom: 12)
                └─ Button/Pressable [Hermano 3 · >= 44×44 · "Añadir al carrito" / "En el carrito (N)"]
     ```
   - **Botón rápido `Añadir al carrito`**:
     - Área táctil `minHeight: 44`, `width: '100%'`, `borderRadius: RADII.pill`.
     - Etiqueta: **`Añadir al carrito`** (en `320px` en 2 cols usa etiqueta visual compacta **`Añadir`** con `accessibilityLabel="Añadir {product.name} al carrito"` para 0 truncamiento). Cuando `cartQuantityForProduct > 0`, muestra variante activa sutil (`colors.bgAccentSoft`, borde `1.5px colors.accentIcon`) con icono `check` + **`En carrito ({n})`** (o `+1 · En carrito ({n})`) permitiendo seguir sumando hasta `stockAvailable`.
     - Al pulsar: ejecuta `onAddToCart(product.id)`, actualiza el conteo real `cartItemCount` (disparando micro-pop en el badge `bagCount` del `BottomDock` y del botón carrito desktop) y actualiza una región `aria-live="polite"` sutil (`"{product.name} añadido al carrito. {total} en tu carrito."`).
     - Si `stockAvailable === 0`: botón deshabilitado con texto **`Agotado`**.

---

### 3.3 P11A · Detalle de producto · Autenticado (`src/screens/p11a-buyer-product-detail/`)

- **`testID` raíz:** `p11a-buyer-product-detail-screen`
- **Regla de navegación inviolable:** **`0` `BottomDock` en ningún viewport** (`320`, `390`, `768`, `1280`, `1440px`).
- **Cabecera:**
  - `< 768px`: `BuyerHeader variant="detail" contextTitle="Detalle de producto" onBack={onBack}` (botón circular `44×44` `←`, título centrado `Detalle de producto`, tema y accesibilidad).
  - `>= 768px`: `BuyerHeader` único (`64px`, sin buscador duplicado) + barra breadcrumb discreta **`← Volver al catálogo`** (`minHeight: 44`, `Inter` 500, `colors.textSecondary`, hover `colors.textPrimary`) + separador `/` + `Detalle de producto`.

#### Wireframe de arquitectura (Móvil vs. Escritorio `56% / 44%` sticky)
```text
MÓVIL (< 768px · 0 BottomDock)                ESCRITORIO (>= 768px · 56% / 44% STICKY · 0 BottomDock)
+-----------------------------------+         +-----------------------------------------------------------------------+
| (←)   Detalle de producto  (☀)(♿)|         | [Z] Z E N V U | Inicio  Catálogo  Pedidos |                 (☀)(♿)  |
+-----------------------------------+         +-----------------------------------------------------------------------+
| +-------------------------------+ |         | ← Volver al catálogo  /  Detalle de producto                          |
| | [-12%]                    (♡) | |         +-----------------------------------+-----------------------------------+
| |       [ Foto .webp 4/3        | |         | COLUMNA IZQUIERDA (56%)           | COLUMNA DERECHA (44% · STICKY)    |
| |         + sombra contacto ]   | |         | +-------------------------------+ | +-------------------------------+ |
| +-------------------------------+ |         | | [-12%]                    (♡) | | | Audio       [✓ Stock dispon.] | |
| [min1] [min2]                     |         | |       [ Galería .webp 4/3     | | | Audífonos Pro X (<h1>)    (♡) | |
| +-------------------------------+ |         | |         + sombra contacto ]   | | | ★★★★★ 4.8 (1.024 reseñas)     | |
| | Audio       [✓ Stock dispon.] | |         | +-------------------------------+ | | $ 899.000   $ 1.020.000 [-12%]| |
| | Audífonos Pro X (<h1>)        | |         | [min1] [min2]                     | | | Precio total COP · IVA incl.  | |
| | ★★★★★ 4.8 (1.024 reseñas)     | |         | +-------------------------------+ | | [📦 Stock disponible: 24 ud.] | |
| | $ 899.000  $ 1.020.000        | |         | | Descripción del producto      | | | +---------------------------+ | |
| | Precio total COP · IVA incl.  | |         | | Audífonos circumaurales...    | | | | Información comercial y   | | |
| | Descripción completa...       | |         | | ----------------------------- | | | | garantías (Ley 1480/2439) | | |
| | [📦 Stock disponible: 24 ud.] | |         | | Especificaciones clave        | | | | 🛡 Sonora S.A.S. · Medellín| | |
| | +---------------------------+ | |         | | Cancelación · ANC híbrida     | | | | 🕒 Hasta 4 días hábiles   | | |
| | | Información comercial y   | | |         | | Autonomía   · 40 horas        | | | | ↻ Retracto 5 días hábiles | | |
| | | garantías (Ley 1480/2439) | | |         | +-------------------------------+ | | +---------------------------+ | |
| | | (SIEMPRE ANTES DE ACCIÓN) | | |         |                                   | | Cantidad        [ - ] 1 [ + ] | |
| | +---------------------------+ | |         |                                   | | [ Reservar ] [Añadir carrito] | |
| | Cantidad        [ - ] 1 [ + ] | |         |                                   | +-------------------------------+ |
| | [ Reservar ] [Añadir carrito] | |         +-----------------------------------+-----------------------------------+
| +-------------------------------+ |
+-----------------------------------+
```

#### Anatomía exacta de la Tarjeta de Compra (orden normativo inviolable)
1. **Galería protagonista (`BuyerProductGallery`)**:
   - `SurfaceCard variant="surface"`, `borderRadius: RADII.hero` (`22` móvil) / `RADII.sheet` (`24` desktop), `SafeImage` `aspectRatio="4/3"` con foto `.webp` transparente (`fitMode="contain"`, `padding: 24`, sombra de contacto `getFloatingContactShadowStyle(isDark, 'stage')`, `priority="high"` para proteger LCP).
   - Badge descuento `top: 14, left: 14`; botón favorito `44×44` `top: 8, right: 8` con micro-pop (`useFavoritePop`); tira de miniaturas manuales `72×54` si `media.length > 1` (sin auto-rotación, crossfade `200ms`).
2. **Encabezado comercial dentro de la tarjeta principal**:
   - Fila superior: `{product.categoryLabel}` (`13px`, `colors.textSecondary`) a la izquierda + badge disponibilidad a la derecha:
     - `stockAvailable > 0`: `<Badge variant="success" icon="check" label="Stock disponible" />`.
     - `stockAvailable === 0`: `<Badge variant="danger" icon="alert" label="Agotado" />`.
   - **Título `<h1>`**: `product.detailTitle ?? product.name` (`Plus Jakarta Sans` 700, `22px` móvil / `26px` desktop, `-0.025em`, `colors.textPrimary`, **sin truncar jamás**). En desktop, opcional botón favorito discreto `44×44` junto al título o conservado únicamente en la galería para evitar duplicación de controles.
   - **Calificación**: fila de 5 estrellas vectoriales (estrellas rellenas según `Math.round(rating)` en `colors.accentIcon`) + **`4.8`** (`TABULAR_NUMS_STYLE`, `Inter` 600, `colors.textPrimary`) + **`(1.024 reseñas)`** (`TABULAR_NUMS_STYLE`, `colors.textSecondary`).
3. **Bloque de precio COP + transparencia Ley 1480**:
   - Precio actual (`priceHero`, `26px` móvil / `30px` desktop, `Plus Jakarta Sans` 700, `colors.priceTextOnSurface`, `TABULAR_NUMS_STYLE`, `flexShrink: 0`, **jamás truncar**) + precio anterior tachado (si `originalPriceCop > priceCop`) + badge descuento (`-12%`).
   - Línea de transparencia: **`Precio total en COP · IVA incluido.`** + envío transparente (`Envío gratis.` si `shippingCostCop === 0`, `Envío: $ 14.900.` si `> 0`, o `El valor del envío se informa antes de pagar.` si `null`).
4. **Descripción + Stock exacto**:
   - En móvil: párrafo de descripción (`15–16px`, `lineHeight: 1.55`, `colors.textPrimary`) seguido del bloque de stock (`colors.bgSubtle`, `borderRadius: 14`, `padding: 10px 14px`, icono `package` + `Stock disponible` + **`{stockAvailable} unidades`** en `TABULAR_NUMS_STYLE`).
   - En escritorio (`>= 768px`): la descripción extendida y la tabla limpia de especificaciones (`product.specs`) se alojan en la columna izquierda debajo de la galería para que la columna derecha **`sticky`** (`position: 'sticky', top: 84`) mantenga siempre visible precio, bloque legal, stepper y acciones.
5. **Bloque legal Ley 1480 de 2011 y Ley 2439 de 2024 (`BuyerLegalCard`) — ESTRICTAMENTE ANTES DEL BLOQUE DE ACCIÓN**:
   - `SurfaceCard variant="subtle" borderRadius={RADII.category} elevation="none"`:
     1. **Vendedor verificado**: `shield` + `{seller.commercialName} · {seller.city}` + `<Badge variant="success" label="Vendedor verificado" />`.
     2. **Plazo máximo de entrega**: `clock` + `Plazo máximo de entrega` + `{seller.deliveryPromiseText}` (siempre `<= 30` días calendario).
     3. **Derecho de retracto / Excepción producto personalizado (Art. 47 num. 3)**:
        - Estándar (`isPersonalized === false`): `refresh` + `Derecho de retracto` + `Tienes 5 días hábiles desde la entrega para ejercer el derecho de retracto, con reembolso en máximo 15 días calendario previa devolución física del producto.`
        - Personalizado (`isPersonalized === true`, ej. `Sneakers Premium Blancos edición taller`): `alert` (`colors.statusWarning`) + `<Badge variant="warning" label="Producto personalizado" />` + **`Tiempo de preparación estimado: {tiempoPreparacion}.`** + texto claro del artículo 47 numeral 3 antes de comprar.
6. **Selector `Cantidad` (`QuantityStepper`)**:
   - Contenedor en fila (`flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10`):
     - Izquierda: etiqueta **`Cantidad`** (`14px`, `Inter` 600, `colors.textPrimary`) y subtítulo de stock tope (`Máx. {stockAvailable} disponibles`, `12px`, `TABULAR_NUMS_STYLE`, `colors.textSecondary`).
     - Derecha: cápsula stepper (`borderRadius: RADII.pill`, `backgroundColor: colors.bgSubtle`, `borderWidth: components.borderWidth`, `borderColor: colors.borderInteractive`, `flexDirection: 'row', alignItems: 'center'`):
       - Botón **`-`**: **`44×44` mínimo**, `BuyerIcon name="minus"`, `accessibilityLabel="Disminuir cantidad"`, `disabled={quantity <= 1 || stockAvailable === 0}`.
       - Valor numérico: `minWidth: 40`, `textAlign: 'center'`, `Plus Jakarta Sans` 700, `16px`, `TABULAR_NUMS_STYLE`, `colors.textPrimary`, `accessibilityLiveRegion="polite"`.
       - Botón **`+`**: **`44×44` mínimo**, `BuyerIcon name="plus"`, `accessibilityLabel="Aumentar cantidad"`, `disabled={quantity >= stockAvailable || stockAvailable === 0}`.
   - Cuando `quantity > 1`, muestra línea discreta `Subtotal ({quantity} unidades): {formatCop(product.priceCop * quantity)}` (`TABULAR_NUMS_STYLE`, `13px`, `colors.textSecondary`).
7. **Par de acciones en formato oración + feedback claro**:
   - **`>= 390px` y `fontScale <= 1.25`**: fila horizontal (`flexDirection: 'row', gap: 10`):
     - Secundario (`flex: 0.88`, `minHeight: 50`): **`Reservar`** (`Button variant="secondary"`, `BuyerIcon name="calendar"`, `isSubmitting={isSubmittingReservation}`, `disabled={stockAvailable === 0 || isSubmittingCart}`; abre `ReservationModal` **100% sólido** con abono 20% / saldo 80%, condiciones claras del vendedor y cero dark patterns).
     - Primario (`flex: 1.32`, `minHeight: 50`): **`Añadir al carrito`** (`Button variant="primary"`, fondo `#9CC22A` / texto `#141510`, `BuyerIcon name="cart-plus"`, `isSubmitting={isSubmittingCart}`, `disabled={stockAvailable === 0 || isSubmittingReservation}`).
   - **`320px` o `fontScale >= 1.5`**: apilados verticalmente (`flexDirection: 'column', gap: 10`, ambos `fullWidth`), con `Añadir al carrito` primero y `Reservar` segundo.
   - Si `stockAvailable === 0`: botón primario deshabilitado honesto **`Producto sin stock disponible`** (sin botón `Reservar` habilitado).
   - **Confirmación accesible (`role="status"`, `aria-live="polite"`)**: tras completar `Añadir al carrito` o `Reservar`, aparece callout compacto (`colors.statusSuccessBg`, `borderRadius: 14`, `padding: 10px 12px`) con `Icon name="check"` + `"Añadiste {qty} unidad(es) al carrito."` + enlace rápido `Ir al carrito` (`colors.statusSuccess` / `colors.textPrimary`, `minHeight: 44`), o `"Reserva creada para {qty} unidad(es). Puedes gestionarla en Pedidos."`.

---

### 3.4 P12 · Pedidos y compras · Gestión (`src/screens/p12-buyer-orders/`)

- **`testID` raíz:** `p12-buyer-orders-screen`
- **Objetivo editorial:** Centro unificado de compra activa y seguimiento de pedidos sin saturar la pantalla, destacando el carrito listo y entregando trazabilidad clara con semáforo accesible y protección PIN.
- **Cabecera y Dock:**
  - `< 768px`: `BuyerHeader` 3 zonas + `BottomDock` flotante (`activeTab="bag"`, `bagCount={cartSummary.totalItems}`, `ScrollView` con `paddingBottom: 112 + insets.bottom`).
  - `>= 768px`: `BuyerHeader` único (`64px`) + **`0` `BottomDock`**.

#### Wireframe de arquitectura (Móvil vs. Escritorio `36% / 64%`)
```text
MÓVIL (< 768px)                               ESCRITORIO (>= 1024px · 36% / 64% · 0 BottomDock)
+-----------------------------------+         +-----------------------------------------------------------------------+
| (≡)      [Z] Z E N V U     (☀)(♿)|         | [Z] Z E N V U | Inicio  Catálogo  Pedidos |                 (☀)(♿)  |
+-----------------------------------+         +-----------------------------------------------------------------------+
| Pedidos y compras  (<h1>)         |         | Pedidos y compras  (<h1>)                                             |
| [Activos (2)][Historial][Reservas]|         | [ Activos (2) ]   [ Historial (1) ]   [ Reservas (1) ]                |
| +-------------------------------+ |         +------------------------------+----------------------------------------+
| | Compra actual                 | |         | COLUMNA IZQUIERDA (36% · stk)| COLUMNA DERECHA (64%)                  |
| | [🛍] Carrito listo · 2 ud.    | |         | +--------------------------+ | Pedidos recientes  · 3 de 3            |
| | Subtotal: $ 5.098.000         | |         | | Compra actual            | | +------------------------------------+ |
| | [       Ir al carrito →     ] | |         | | [✦ Carrito listo]        | | | [img] ORD-0091   [🕒 En preparac.] | |
| +-------------------------------+ |         | | 2 productos seleccionados| | | Audífonos Pro X · $ 899.000        | |
| Pedidos recientes                 |         | | Subtotal: $ 5.098.000    | | | 06 dic 2026 · 🔒 PIN de entrega  > | |
| +-------------------------------+ |         | | IVA incluido             | | +------------------------------------+ |
| | [img] ORD-0091 [🕒 En prep.]  | |         | | [    Ir al carrito →   ] | | +------------------------------------+ |
| | Audífonos Pro X · $ 899.000   | |         | +--------------------------+ | | [img] ORD-0005      [🚚 En camino] | |
| | 06 dic 2026 · 🔒 PIN entrega >| |         |                              | | Laptop Gaming Z15 · $ 4.199.000    | |
| +-------------------------------+ |         |                              | | 04 dic 2026 · 🔒 PIN de entrega  > | |
| | [img] ORD-0005 [🚚 En camino] | |         |                              | +------------------------------------+ |
| | Laptop Z15 · $ 4.199.000     >| |         |                              | +------------------------------------+ |
| +-------------------------------+ |         |                              | | [img] ORD-0100      [✓ Entregado]  | |
| | [img] ORD-0100 [✓ Entregado]  | |         |                              | | Cargador GaN 100 W · $ 189.900     | |
| | Cargador GaN · $ 189.900     >| |         |                              | | 28 nov 2026                      > | |
| +-------------------------------+ |         |                              | +------------------------------------+ |
|     ╭─── BottomDock (bag: 2) ───╮ |         +------------------------------+----------------------------------------+
+-----------------------------------+
```

#### Anatomía exacta de P12
1. **Encabezado único**:
   - **`<h1>` `Pedidos y compras`** (`pageTitle`, `22px` móvil / `28px` desktop, `-0.025em`, `colors.textPrimary`).
   - Subtítulo breve: `Revisa tu carrito listo, el estado de tus envíos y tus reservas.` (`14px`, `colors.textSecondary`).
2. **Tabs accesibles (`BuyerOrderTabs`)**:
   - 3 opciones exactas en formato oración con conteo opcional `tabular-nums`: **`Activos`**, **`Historial`**, **`Reservas`**.
   - **Contrato WAI-ARIA estricto libre de errores `axe-core`**:
     - Contenedor: `role={Platform.OS === 'web' ? 'tablist' : undefined}`, `aria-label="Filtrar pedidos y compras"`, superficie `colors.bgSubtle`, `borderRadius: RADII.lg` (`14px`), `padding: 4px`, `gap: 4px`, borde `components.borderWidth colors.borderSubtle`.
     - Cada pestaña (`Pressable`): `role={Platform.OS === 'web' ? 'tab' : undefined}`, `aria-selected={isActive}`, `aria-controls={panelId}`, `nativeID={tabId}`, `tabIndex={isActive ? 0 : -1}` en web, `accessibilityRole="tab"`, `accessibilityState={{ selected: isActive }}`, soporte teclado `ArrowLeft` / `ArrowRight` / `Home` / `End`, `minHeight: 44`.
     - Panel asociado: `<View nativeID={panelId} role={Platform.OS === 'web' ? 'tabpanel' : undefined} aria-labelledby={activeTabId}>` envolviendo el listado filtrado.
     - *(Alternativa válida si el tab actúa como filtro sin panel separado: usar `role="button"` + `aria-pressed={isActive}` en un `<View role="group">`, pero **jamás** mezclar `aria-selected` en `role="button"` ni `role="tab"` sin `role="tablist"` + `role="tabpanel"`).*
   - Activo: fondo `colors.bgSurface` (o `colors.accentBg` en HC), borde `1.5px colors.accentIcon` (`2px colors.borderInteractive` HC), texto `Inter` 600 `colors.textPrimary` (`colors.accentOnBg` HC).
   - En `320px` o `fontScale >= 1.5`: contenedor con `ScrollView horizontal` o `flexWrap: 'wrap'` para garantizar `0px` overflow horizontal y `minHeight: 44` en cada pestaña.
3. **Tarjeta editorial destacada `Compra actual`**:
   - Contenedor: `SurfaceCard variant="surface" borderRadius={RADII.hero} elevation="card"`, padding `20px` (`16px` compacto), `gap: 12px`. En `>= 1024px`, vive en columna izquierda (`36%`, `position: 'sticky', top: 84`).
   - Encabezado: `<h2>` **`Compra actual`** + `<Badge variant="editorial" icon="bag" label="Carrito listo" />`.
   - Cuerpo (cuando `cartItemCount > 0`):
     - Miniatura `.webp` del primer producto en carrito (`SafeImage`, `52×52`, `fitMode="contain"`, `borderRadius: 12`, fondo `colors.bgSubtle`) + resumen `{cartItemCount} {cartItemCount === 1 ? 'unidad' : 'unidades'} en tu carrito` (`TABULAR_NUMS_STYLE`, `Inter` 600, `colors.textPrimary`).
     - Subtotal COP: **`$ 5.098.000`** (`Plus Jakarta Sans` 700, `22px`, `TABULAR_NUMS_STYLE`, `colors.priceTextOnSurface`) + nota `IVA incluido · Envío calculado al confirmar`.
     - CTA primario: `<Button variant="primary" fullWidth label="Ir al carrito" animateTrailingArrowOnHover trailingIcon={<Icon name="arrow-right" size={16} color={colors.accentOnBg} />} onPress={onGoToCart} />`.
   - Variante cuando `cartItemCount === 0`: mensaje sereno `Aún no tienes productos en tu carrito` + `<Button variant="secondary" fullWidth label="Explorar catálogo" onPress={onExploreCatalog} />`.
4. **Listado `Pedidos recientes` (`BuyerOrderCard`, máx. 3–5 ítems por página)**:
   - Cabecera de sección: `<h2>` contextual (`Pedidos recientes` en `Activos`, `Historial de compras` en `Historial`, `Tus reservas` en `Reservas`) + indicador `Mostrando 1–{shown} de {total}` (`TABULAR_NUMS_STYLE`, `13px`, `colors.textSecondary`).
   - **Ítems semilla oficiales con activos `.webp` reales de `assets/products/`**:
     | Código | Tab | Producto principal | Activo `.webp` | Estado semáforo (texto + icono + color) | Fecha (`America/Bogota`) | Total COP | PIN (`> $ 300.000`) |
     | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :---: |
     | **`ORD-0091`** | `Activos` | `Audífonos Pro X` | `audifonos-pro-x.webp` | **`En preparación`** (`clock` · `warning`) | `06 dic 2026 · 09:15 a. m.` | `$ 899.000` | **Sí** (`🔒 PIN de entrega`) |
     | **`ORD-0005`** | `Activos` | `Laptop Gaming Z15` | `laptop-z15.webp` | **`En camino`** (`truck` · `editorial/info`) | `04 dic 2026 · 02:40 p. m.` | `$ 4.199.000` | **Sí** (`🔒 PIN de entrega`) |
     | **`ORD-0100`** | `Historial` | `Cargador rápido GaN 100 W multipuerto` | `cargador-gan.webp` | **`Entregado`** (`check` · `success`) | `28 nov 2026 · 04:10 p. m.` | `$ 189.900` | No |
     | **`RES-0042`** | `Reservas` | `Smartwatch Minimal` | `smartwatch-minimal.webp` | **`Pendiente`** (`calendar` · `warning`) | `05 dic 2026 · 11:20 a. m.` | `$ 749.000` *(Abono `$ 399.000` · Restante `$ 350.000`)* | **Sí** |
   - **Geometría de `BuyerOrderCard`** (`0 nested-interactive`):
     - La tarjeta completa es un único `<Pressable>` (`accessibilityRole="button"`, `accessibilityLabel="Ver detalle del pedido ORD-0091, Audífonos Pro X, En preparación, $ 899.000"`) que abre `OrderDetailModal` — sin botones internos anidados.
     - Interior (`flexDirection: 'row', alignItems: 'center', gap: 12`, `padding: 14px`):
       - Miniatura `.webp` (`SafeImage`, `64×64` móvil / `72×72` desktop, `fitMode="contain"`, `borderRadius: RADII.md`, fondo `colors.bgSubtle`).
       - Bloque central (`flex: 1, minWidth: 0, gap: 4`):
         - Fila 1 (`flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6`): código **`ORD-0091`** (`Inter` 700, `14px`, `TABULAR_NUMS_STYLE`, `colors.textPrimary`) + **`<OrderStatusBadge />`** (siempre icono + texto + color).
         - Fila 2: nombre producto (`Inter` 600, `14px`, `colors.textPrimary`, `numberOfLines={2}`) y vendedor (`12px`, `colors.textSecondary`).
         - Fila 3 (`flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6`): fecha `America/Bogota` (`12px`, `TABULAR_NUMS_STYLE`, `colors.textSecondary`) + total COP (`Plus Jakarta Sans` 700, `15px`, `TABULAR_NUMS_STYLE`, `colors.priceTextOnSurface`).
         - Fila 4 condicional (`totalCop > 300000`): micro-etiqueta discreta con `Icon name="lock" size={13} color={colors.accentIcon}` + **`Entrega protegida con PIN`** (`12px`, `Inter` 500, `colors.textSecondary`).
       - Indicador derecho decorativo (`pointerEvents="none"`): `<Icon name="chevron-right" size={18} color={colors.textSecondary} />`.
   - **Paginación controlada**: si el tab activo tiene `> 5` ítems, barra inferior de paginación con botones `Anterior` / `Siguiente` (`>= 44×44`, `Button variant="secondary"`) + `Página 1 de N` (`TABULAR_NUMS_STYLE`).
5. **Modal sólido de Detalle Rápido de Pedido (`OrderDetailModal`)**:
   - Usa **`AccessibleModal`** (`placement={responsive.isMobileLayout ? 'sheet' : 'center'}`, `maxWidth={480}`, `testID="p12-order-detail-modal"`) -> superficie **100% sólida** (`SurfaceCard variant="modal"` `#F6F5F1`/`#222220` + `MODAL_SCRIM`).
   - Contiene:
     - Código pedido + `<OrderStatusBadge />` + fecha `America/Bogota`.
     - Resumen de producto (miniatura `.webp`, nombre completo sin truncar, cantidad, vendedor verificado y ciudad).
     - Desglose transparente COP (`Subtotal`, `Envío`, `Total`, `IVA incluido`, todo en `TABULAR_NUMS_STYLE`; para reservas muestra `Monto abonado` y `Saldo restante`).
     - Progreso resumido del pedido (3 pasos: `Confirmado` -> `En camino` -> `Entregado`, con iconos + texto, nunca solo color).
     - **Aviso obligatorio de PIN de entrega cuando `order.totalCop > 300000`**:
       - Callout (`colors.bgAccentSoft`, `borderRadius: RADII.lg`, `padding: 12px 14px`, borde `components.borderWidth colors.borderSubtle`):
       - Icono `lock` (`18px`, `colors.accentIcon`) + título **`Entrega protegida con código PIN`** (`13.5px`, `Inter` 600, `colors.textPrimary`) + cuerpo **`Como tu pedido supera $ 300.000 COP, al momento de la entrega deberás confirmar tu identidad compartiendo tu PIN de 4 dígitos con el repartidor autorizado.`** (`12.5px`, `colors.textSecondary`).
     - Pie de acciones (`flexDirection: 'row', gap: 10`, apilado en `320px`/`>= 1.5x`): secundario `Cerrar` + primario contextual (`Ver seguimiento` en `Activos`, `Comprar de nuevo` en `Historial`, `Gestionar reserva` en `Reservas`).

---

## 4. Reutilización y Arquitectura de Primitivos en `src/components/buyer/`

### 4.1 Mapa estricto de reutilización (cero duplicación, cero edición de archivos bloqueados)

| Origen existente (intacto) | Qué reutilizan P10, P11, P11A y P12 | Regla de protección |
| :--- | :--- | :--- |
| `src/theme/tokens.ts` · `ThemeContext.tsx` · `typography.ts` · `focus.ts` · `shadows.ts` · `motion.ts` | Todos los tokens de 4 modos, `TABULAR_NUMS_STYLE`, `getWebFocusRingStyle`, `getFloatingContactShadowStyle`, `MOTION_*` | **Bloqueado** — solo lectura/import |
| `src/components/ui/` (`SurfaceCard`, `AccessibleModal`, `AccessibilityPopover`, `Button`, `Badge`, `SafeImage`, `Skeleton`, `States`, `SwitchSettingRow`) | Superficies, modales 100% sólidos, botones `>= 44×44`, badges semánticos, imágenes seguras y los 5 estados | `SurfaceCard` y `AccessibleModal` **bloqueados** — solo import |
| `src/components/navigation/` (`ScreenContainer`, `SearchBar`, `BottomDock`) | `ScreenContainer`, `BottomDock` (`< 768px` en P10/P11/P12 con `bagCount={cartSummary.totalItems}`), `SearchBar` (`< 768px` en P11 y dentro de `BuyerHeader` en `>= 768px`) | `BottomDock.tsx`, `AppHeader.tsx` y `DesktopHeaderBar.tsx` **intactos** — la cabecera de rol vive en `src/components/buyer/BuyerHeader.tsx` replicando exactamente el patrón `AppHeader` (`64px` / 3 zonas) |
| `src/components/catalog/ProductFavoriteButton.tsx` · `src/hooks/` (`useResponsive`, `useFavoritePop`, `useCardEntrance`, `useDebouncedValue`, `useModalMotion`) | Micro-pop de favorito, entrada escalonada, debounce de búsqueda y breakpoints | `ProductCard.tsx` **intacto**; solo import de `ProductFavoriteButton` y hooks |
| `src/components/icons/Icons.tsx` | `menu`, `search`, `sliders`, `sun`, `moon`, `accessibility`, `star`, `heart`, `heart-filled`, `home`, `grid`, `bag`, `bag-filled`, `profile`, `arrow-left`, `arrow-right`, `sparkle`, `check`, `alert`, `wifi-off`, `close`, `clock`, `shield`, `package`, `refresh`, `chevron-down`, `chevron-left`, `chevron-right`, `lock`, `sort` | **Bloqueado** — jamás editar |
| `src/data/catalogMock.ts` · `src/utils/formatters.ts` | Catálogo `.webp` real (`0` bytes de imágenes nuevas), vendedores verificados, políticas Ley 1480/2439 y `formatCop` | Reutilizar y crear datos comprador en `src/data/buyerMock.ts` (en RAM, 0 PII) |

### 4.2 Nuevos primitivos en `src/components/buyer/` (sincronizados con `ARCHITECTURE-FASE5-BUYER-CORE.md`)

| Archivo | Responsabilidad visual, funcional y WCAG 2.2 AA+ | Pantallas |
| :--- | :--- | :---: |
| **`src/components/buyer/BuyerIcons.tsx`** | Iconos SVG vectoriales livianos (`viewBox="0 0 24 24"`, `strokeWidth={1.85}`, `react-native-svg`) sin tocar `Icons.tsx`: **`cart-plus`**, **`truck`**, **`receipt`**, **`bookmark-check`**, **`award`**, **`minus`**, **`plus`**, **`bell`**, **`pin-key`**, **`info`**, **`calendar`**, **`map-pin`** | P10, P11, P11A, P12 |
| **`src/components/buyer/BuyerHeader.tsx`** | Cabecera única adaptativa con la misma gramática visual que `AppHeader`: en `>= 768px` barra sticky de 1 fila (`64px`, `Inicio`, `Catálogo`, `Pedidos`, buscador integrado únicamente en P11, botón carrito con conteo `tabular-nums`, tema y accesibilidad); en `< 768px` barra 3 zonas (`≡` o `←`, marca/contexto, tema + accesibilidad) | P10, P11, P11A, P12 |
| **`src/components/buyer/BuyerScoringBadge.tsx`** | Bloque Scoring del Comprador `0.00–5.00` (RF-86) con medidor `role="progressbar"` accesible, badge de nivel (texto + icono + color), y botón `¿Cómo se calcula?` que abre `AccessibleModal` **100% sólido** explicando pesos y garantías algorítmicas | P10 *(y futura P18)* |
| **`src/components/buyer/BuyerProductCard.tsx`** | Tarjeta autenticada de producto con `.webp` transparente + sombra de contacto, favorito micro-pop hermano y botón táctil rápido **`Añadir al carrito`** (`>= 44×44`, **0 `nested-interactive`**) actualizando `bagCount` real | P11 *(y futura P13)* |
| **`src/components/buyer/QuantityStepper.tsx`** | Selector `Cantidad` (`-` `N` `+`) con botones `>= 44×44`, `tabular-nums`, tope real en `stockAvailable` y anuncio `aria-live="polite"` | P11A, `BuyerCartModal` *(y futura P12A)* |
| **`src/components/buyer/OrderStatusBadge.tsx`** | Semáforo accesible obligatorio (texto + icono + color, formato oración) para `En preparación`, `En camino`, `Entregado`, `Cancelado`, `Pendiente` / `Reserva activa` | P10, P12 *(y futuras P14/P15/P16)* |
| **`src/components/buyer/BuyerSkeleton.tsx`** | 4 layouts de esqueleto `CLS = 0` (`dashboard`, `catalog`, `detail`, `orders`) heredando `Skeleton.tsx` (estáticos en `reduceMotion`) | P10, P11, P11A, P12 |
| **`src/components/buyer/BuyerCartModal.tsx`** | `AccessibleModal` **100% sólido** de resumen rápido de carrito (RAM) con `QuantityStepper`, desglose COP (`Subtotal`, `IVA incluido`, `Envío`, `Total`), aviso de PIN si `> $ 300.000 COP` y CTA hacia P12/P12A | P10, P11, P11A, P12 |
| **`src/components/buyer/index.ts`** | Barrel export interno de `src/components/buyer/` | Todas |

**Subcomponentes locales aislados por pantalla (0 imports cruzados entre pantallas):**
- **`src/screens/p10-buyer-dashboard/components/`**: `BuyerKpiStrip.tsx` (`2×2` KPIs `tabular-nums`), `BuyerQuickActionsCard.tsx` (4 accesos `Catálogo`, `Carrito`, `Seguimiento`, `Mi perfil`), `BuyerRecentOrdersCard.tsx` (bloque compacto último pedido en curso).
- **`src/screens/p11-buyer-catalog/components/`**: `BuyerCollectionTabs.tsx` (`Recomendados`, `Más vendidos`, `Ofertas`, `Todos`), `BuyerCategoryChips.tsx`, `BuyerCatalogModals.tsx` (`Ordenar` y `Filtrar` sobre `AccessibleModal` **100% sólido**).
- **`src/screens/p11a-buyer-product-detail/components/`**: `BuyerProductGallery.tsx` (galería `.webp` transparente + sombra de contacto + miniaturas manuales + favorito micro-pop), `BuyerPurchasePanel.tsx` (`sticky` en `>= 768px`, precio COP, stock, `QuantityStepper`, `Reservar` + `Añadir al carrito` con `isSubmitting`), `BuyerLegalCard.tsx` (Ley 1480/2011 y Ley 2439/2024 **antes** del bloque de acción), `ReservationModal.tsx` (`AccessibleModal` **100% sólido** con abono 20% / saldo 80%, condiciones claras del vendedor y 0 dark patterns).
- **`src/screens/p12-buyer-orders/components/`**: `BuyerOrderTabs.tsx` (tabs accesibles `Activos`, `Historial`, `Reservas`), `BuyerOrderCard.tsx` (miniatura `.webp`, `ORD-0091`/`ORD-0005`/`ORD-0100`, fecha `America/Bogota`, `OrderStatusBadge`, indicador PIN `> $ 300.000`), `BuyerReservationCard.tsx`, `OrderDetailModal.tsx` (`AccessibleModal` **100% sólido** con aviso PIN `> $ 300.000 COP`).

---

## 5. Coreografía de Motion (`docs/MOTION.md` · `emil-design-eng`)

Toda animación consume exclusivamente constantes de `src/theme/motion.ts` (`NATIVE_DRIVER`, `getDuration`, `getStaggerDelay`, `getWebTransitionStyle`, `MOTION_DURATION`, `MOTION_EASING`, `MOTION_SCALE`, `MOTION_OFFSET`). **Prohibido animar `width`, `height`, `top`, `left`, `padding` o `margin` (`CLS = 0`).**

| Interacción / Componente | Propiedades GPU | Duración / Física (`src/theme/motion.ts`) | Comportamiento `reduceMotion: true` |
| :--- | :--- | :--- | :--- |
| **Barra Scoring RF-86 en P10** | `scaleX: 0 -> score/5` (`transformOrigin: 'left center'`) en montaje inicial | `MOTION_DURATION.normal` (`220ms`), `easeOutQuint` | Posición final directa (`0ms`, sin barrido) |
| **KPIs y Accesos rápidos en P10** | Press: `scale: 1 -> 0.96`, `opacity: 0.90`; Hover web: `translateY: -2px` + borde sutil | `100ms` in / `160ms` out (`easeOutCubic`) | `scale: 1`, `translateY: 0`, `opacity: 0.88` en press |
| **`BuyerProductCard` en P11** | Entrada escalonada `opacity: 0->1, translateY: 8->0` (`max 4` ítems, `0/35/70/105ms`); Hover web imagen: `translateY(-2px)` + sombra `scaleX(1.06)`; Press tarjeta: `scale(0.98)` | `220ms` (`easeOutQuint`) / `100–160ms` (`easeOutCubic`) | Montaje directo (`0ms`), sin `scale`/`translateY` |
| **Botón rápido `Añadir al carrito` (P11) + badge `BottomDock`** | Press: `scale(0.97)` (`100ms`); al añadir: micro-pop del contador `bagCount` en `BottomDock` (`1 -> 1.22 -> 1`, `180ms` vía `useDockMotion`) | `MOTION_DURATION.press` / `pill` (`180ms`) | Actualización numérica inmediata sin escalado |
| **Favorito en P11 y P11A (`useFavoritePop`)** | Press: `scale(0.92)` (`100ms`); ON: micro-pop `1 -> 1.18 -> 1` (`180ms`); OFF: `1 -> 0.92 -> 1` (`140ms`) | `useFavoritePop` (`src/hooks/useFavoritePop.ts`) | Cambio inmediato de icono relleno/outline |
| **Galería `BuyerProductGallery` (P11A)** | Cambio de miniatura: `opacity: 0.25 -> 1`, `scale: 0.992 -> 1` (sin animar el primer pintado para proteger LCP) | `MOTION_DURATION.media` (`200ms`, `easeOutCubic`) | Intercambio instantáneo (`0ms`) |
| **Stepper `Cantidad` (`QuantityStepper`, P11A)** | Press `-` / `+`: `scale(0.95)` (`100ms`); cifra actualizada con micro-asentamiento `scale: 0.94 -> 1` (`120ms`) | `100ms` / `120ms` (`easeOutCubic`) | Actualización numérica directa (`0ms`) |
| **Tabs `Activos / Historial / Reservas` (`BuyerOrderTabs`, P12)** | Cambio de fondo/borde (`160ms` CSS web) + entrada sutil del listado (`opacity: 0.6 -> 1`, `160ms`) sin stagger pesado | `MOTION_DURATION.fast` (`160ms`, `easeOutCubic`) | Cambio directo (`0ms`) |
| **Modales sólidos (`BuyerScoringBadge`, `BuyerCatalogModals`, `ReservationModal`, `OrderDetailModal`, `BuyerCartModal`)** | Heredan `AccessibleModal` (`useModalMotion`): entrada `220ms easeOutQuint`, salida `160ms easeInQuad`, backdrop `180ms`/`140ms` | Tokens de `AccessibleModal.tsx` | Montaje/desmontaje inmediato (`0ms`) |
| **Esqueletos `BuyerSkeleton`** | Heredan `Skeleton.tsx`: pulso suave `opacity: 0.45 <-> 0.85` (`1200ms easeInOutSine`) | `Skeleton.tsx` | Estático en `opacity: 0.65` |

---

## 6. Matriz de los 4 Modos Visuales + Transparencia Reducida

| Elemento Fase 5 | `light` | `dark` | `light+high-contrast` (`>= 7:1`, `2px`, `blur: 0`) | `dark+high-contrast` (`>= 7:1`, `2px`, `blur: 0`) | `reducedTransparency` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Lienzo (`bgCanvas`)** | `#E5E2DC` | `#191917` | `#F2F0EC` | `#0B0B0A` | Sin cambios |
| **Tarjetas (`SurfaceCard surface`)** | `rgba(255,255,255,0.56)` + `blur(14)` + `1px rgba(255,255,255,0.82)` | `rgba(44,44,41,0.67)` + `blur(14)` + `1px rgba(255,255,255,0.13)` | `#FFFFFF` sólido + borde `2px #1B1B19` | `#141513` sólido + borde `2px #D4D6CE` | `#EFECE9` / `#242522` sólido, `blur: 0`, borde `1px` sólido |
| **Controles sutiles (accesos, stepper, bloque legal)** | `rgba(255,255,255,0.56)` | `rgba(48,48,45,0.68)` | `#FFFFFF` + borde `2px #1B1B19` | `#1C1E1B` + borde `2px #D4D6CE` | `#F4F2EF` / `#2E302C` sólido |
| **CTA Primario (`Añadir al carrito`, `Ir al carrito`)** | `#9CC22A` + texto **`#141510`** | `#9CC22A` + texto **`#141510`** | `#9CC22A` + `#000000` + borde `2px #000000` | `#B9E82E` + `#000000` + borde `2px #FFFFFF` | Sin cambios |
| **Precios COP, Scoring, Enlaces (`accentText`)** | `#4F660E` | `#A8D030` | `#344A00` | `#C9F73E` | Sin cambios |
| **Semáforos de pedido (`En preparación` / `En camino` / `Entregado`)** | Warning `#854D0E`/`#FEF9C3` · Info `#4F660E`/`rgba(156,194,42,0.26)` · Success `#166534`/`#DCFCE7` | Warning `#FACC15`/`#422006` · Info `#A8D030`/`rgba(156,194,42,0.22)` · Success `#4ADE80`/`#052E16` | Warning `#5C3400`/`#FEF3C7` `2px` · Info `#344A00`/`#E4F0B8` `2px` · Success `#0B4620`/`#DCFCE7` `2px` | Warning `#FDE047`/`#2E1603` `2px` · Info `#C9F73E`/`#252E0D` `2px` · Success `#86EFAC`/`#052E16` `2px` | Fondos sólidos (`#E3EAC8`/`#333C1D` en info) |
| **Modales (`AccessibleModal` + `SurfaceCard variant="modal"`)** | **Sólido `#F6F5F1`** + `MODAL_SCRIM` | **Sólido `#222220`** + `MODAL_SCRIM` | **Sólido `#FFFFFF`** + borde `2px #1B1B19` | **Sólido `#141513`** + borde `2px #D4D6CE` | Ya son 100% sólidos siempre |
| **`BottomDock` (`< 768px`, P10/P11/P12)** | Vidrio `rgba(246,245,241,0.48)` + `blur(24)` | Vidrio `rgba(34,34,32,0.46)` + `blur(24)` | Sólido `#FFFFFF` + borde `2px` | Sólido `#111210` + borde `2px` | Sólido `#F0EDE9` / `#222320`, `blur: 0` |

---

## 7. Matriz Completa de los 5 Estados UI + Resiliencia `320px` y `200%`

Toda pantalla acepta `uiState: UiAsyncState` (`'ideal' | 'loading' | 'empty' | 'error' | 'offline'`) y `errorInfo?: UiErrorInfo`, manteniendo la cabecera siempre interactiva (tema, accesibilidad y navegación).

### 7.1 Los 5 estados obligatorios por pantalla

| Estado | P10 · Dashboard Comprador | P11 · Catálogo Autenticado | P11A · Detalle Autenticado | P12 · Pedidos y compras |
| :--- | :--- | :--- | :--- | :--- |
| **1. Ideal** | Bienvenida `Hola, Carlos` + Scoring `0.00–5.00` + `¿Cómo se calcula?` + 4 KPIs `2×2` + 4 Accesos rápidos + Último pedido (`<= 100dvh` desktop) | Buscador único + chips `Recomendados / Más vendidos / Ofertas / Todos` + `Para ti` + `Ordenar`/`Filtrar` + grilla `2→3→4` con favorito + `Añadir al carrito` | Galería `.webp` + precio COP + stock + bloque legal Ley 1480/2439 **antes** de `Cantidad` + `Reservar` y `Añadir al carrito` (`56% / 44%` sticky desktop, `0` Dock) | `Pedidos y compras` + tabs `Activos / Historial / Reservas` + `Compra actual` (`Carrito listo` + `Ir al carrito`) + `Pedidos recientes` (`ORD-0091`, `ORD-0005`, `ORD-0100`) + modal rápido con aviso PIN |
| **2. Carga (`loading` · Skeleton `CLS = 0`)** | `BuyerSkeleton variant="dashboard"`: respeta exactamente las 2 columnas desktop (tarjeta bienvenida + barra scoring + 4 bloques KPI `112px`; 4 bloques acceso + tarjeta último pedido) | `BuyerSkeleton variant="catalog"`: 4 chips pill + barra `Para ti`/acciones + 6–8 tarjetas skeleton extendidas con barra de botón `44px` en la misma grilla `2→3→4` | `BuyerSkeleton variant="detail"`: galería `4/3` + tarjeta derecha con barras de título, rating, precio, bloque legal `3` filas, stepper `44px` y 2 botones `50px` | `BuyerSkeleton variant="orders"`: 3 tabs pill + tarjeta `Compra actual` (`160px`) + 3 tarjetas horizontales de pedido (`96px`) con slot miniatura `64×64` |
| **3. Vacío (`empty` · `EmptyState`)** | `Tu cuenta aún no tiene movimientos` — `Cuando realices tu primera compra o guardes favoritos verás aquí tu resumen.` + CTA primario **`Explorar catálogo`** *(conservando el saludo y scoring base si la cuenta está activa)* | `No encontramos productos que coincidan` — texto indicando término o filtro activo + CTA primario **`Limpiar filtros`** (o `Explorar todo el catálogo`) | `Este producto no está disponible` — `Puede haber sido retirado del catálogo o no contar con ficha activa.` + CTA primario **`Volver al catálogo`** | Contextual por tab:<br>• `Activos`: `No tienes pedidos activos` + `Explorar catálogo`<br>• `Historial`: `Aún no tienes compras completadas` + `Explorar catálogo`<br>• `Reservas`: `No tienes reservas registradas` + `Ver productos reservables` |
| **4. Error (`error` · `ErrorState`)** | `No pudimos cargar tu resumen de cuenta` + mensaje humano sin códigos HTTP + CTA **`Reintentar`** | `No pudimos cargar el catálogo` + `Tus filtros seleccionados se conservarán al reintentar.` + CTA **`Reintentar`** | `No pudimos cargar el detalle del producto` + mensaje humano + **`Reintentar`** (primario) y **`Volver al catálogo`** (secundario) | `No pudimos cargar tus pedidos y compras` + mensaje humano + CTA **`Reintentar`** |
| **5. Offline (`offline` · `OfflineBanner`)** | `OfflineBanner` persistente bajo el header (`Sin conexión a internet. Mostrando la última versión disponible.` + `Reintentar`); KPIs y último pedido siguen legibles en caché | `OfflineBanner` bajo el header; búsqueda/filtrado sobre caché local operativo; `Añadir al carrito` muestra estado deshabilitado claro o avisa que requiere conexión | `OfflineBanner` bajo la barra de retorno; ficha y garantías Ley 1480 legibles en lectura; `Reservar` y `Añadir al carrito` informan que se necesita conexión para confirmar | `OfflineBanner` bajo el header; lista de pedidos y modal rápido legibles en caché; `Ir al carrito` / acciones de red avisan estado sin conexión |

### 7.2 Resiliencia estricta en `320×568`, datos largos y texto al `200%`
1. **Zero horizontal overflow (`0px`) en los 5 viewports**: todo contenedor flexible aplica `minWidth: 0` y `flexShrink: 1`; los precios COP (`$ 18.999.000`), códigos (`ORD-0091`) y controles de acción usan `flexShrink: 0` y espacio duro `\u00A0` tras `$`.
2. **Nombres de usuario, vendedor y producto largos (`70+ caracteres`)**:
   - P10: `Hola, Carlos Alberto Martínez Villalobos` hace wrap limpio en máx. 2 líneas sin empujar la barra de scoring ni romper el ancho de tarjeta.
   - P11: título en `BuyerProductCard` trunca limpiamente en `2` líneas (`ellipsizeMode="tail"`) manteniendo altura uniforme de fila y `accessibilityLabel` completo.
   - P11A: título `<h1>`, nombre de vendedor y ciudad hacen wrap libre sin truncar jamás; el pill `Vendedor verificado` envuelve con `flexWrap: 'wrap'`.
   - P12: nombres largos en `BuyerOrderCard` truncan en `2` líneas en la lista y se muestran íntegros dentro de `OrderDetailModal`.
3. **Adaptación automática en `320px` y texto al `200%` (`fontScaleMultiplier >= 1.5`)**:
   - **P10**: `fitDesktopViewport` se desactiva automáticamente si `fontScaleMultiplier > 1`, habilitando `ScrollView` fluido sin recortes. En `320px` + `>= 1.5x`, las cuadrículas `2×2` de KPIs y Accesos rápidos pasan a `1` columna.
   - **P11**: la grilla pasa a `1` columna en `320px` cuando `fontScaleMultiplier >= 1.3` (ya resuelto en `useResponsive`); la fila `Para ti` + `Ordenar`/`Filtrar` envuelve limpiamente; `BuyerProductCard` muestra el botón `Añadir al carrito` en ancho completo sin cortar texto.
   - **P11A**: la fila `Cantidad` envuelve etiqueta arriba y stepper abajo si el ancho es reducido; los botones `Reservar` y `Añadir al carrito` pasan automáticamente a columna vertical `fullWidth` con `minHeight: 48` y `paddingVertical: 10` (nunca `height` rígido con `numberOfLines={1}`).
   - **P12**: `BuyerOrderTabs` envuelve o hace scroll horizontal contenido con botones `minHeight: 44`; las filas internas de `BuyerOrderCard` envuelven badge de estado y precio COP sin superposición.

---

## 8. Checklist Gate QA para Implementación (`sebastian-mobile` y `tomas-qa`)

- [ ] **Aislamiento estricto**: 4 carpetas independientes en `src/screens/` (`p10-buyer-dashboard`, `p11-buyer-catalog`, `p11a-buyer-product-detail`, `p12-buyer-orders`) + primitivos reutilizables solo en `src/components/buyer/` (incluyendo `BuyerIcons.tsx`), respetando `no-restricted-imports` y sin editar ningún archivo bloqueado de Fases 3–4.
- [ ] **ADN vivo exacto**: `#E5E2DC` (Claro) / `#191917` (Oscuro), `SurfaceCard variant="surface"`, acento `#9CC22A`/`#141510`, enlaces/precios `#4F660E`/`#A8D030`, `Plus Jakarta Sans` + `Inter`, `tabular-nums`, formato oración 100%, **modales 100% sólidos** (`AccessibleModal` + `#F6F5F1`/`#222220` + `MODAL_SCRIM`) y glassmorphism exclusivo de `BottomDock`.
- [ ] **P10 escritorio (`1280×800`, `1440×900`)**: `BuyerHeader` único `64px` (patrón `AppHeader`), `0` `BottomDock`, **`<= 100dvh` sin scroll vertical innecesario**, Scoring `0.00–5.00` (RF-86) con `progressbar` accesible + modal sólido `¿Cómo se calcula?`, 4 KPIs `2×2`, 4 Accesos rápidos y último pedido en curso.
- [ ] **P11 buscador único y cero `nested-interactive`**: en `>= 768px` exactamente `1` buscador dentro de `BuyerHeader` (`0` segundo buscador bajo `Catálogo`, `0` `BottomDock`); chips `Recomendados / Más vendidos / Ofertas / Todos`; `Para ti` + `aria-live="polite"` + `Ordenar` y `Filtrar` en modales sólidos; `BuyerProductCard` con `.webp` transparente, favorito micro-pop y botón táctil `Añadir al carrito` (`>= 44×44`, **0 `nested-interactive`**, actualizando `bagCount` real).
- [ ] **P11A sin Dock y cumplimiento Ley 1480/2439**: `0` `BottomDock` en los 5 viewports; `56% / 44%` sticky en `>= 768px`; bloque legal (vendedor verificado, ciudad, plazo `<= 30` días, retracto `5` días hábiles vs. personalizado Art. 47 num. 3 + `tiempoPreparacion`) **antes** del stepper `Cantidad` (`-` `1` `+`, `>= 44×44`, tope en stock) y botones `Reservar` + `Añadir al carrito` (`isSubmitting` + feedback `aria-live`).
- [ ] **P12 gestión de pedidos**: único `<h1>` `Pedidos y compras`; tabs accesibles `Activos / Historial / Reservas` sin errores `axe-core`; tarjeta destacada `Compra actual` (`Carrito listo` + `Ir al carrito`); `Pedidos recientes` (`ORD-0091`, `ORD-0005`, `ORD-0100`, máx. 3–5 ítems con paginación si crece, miniatura `.webp`, fecha `America/Bogota`, semáforo texto + icono + color) y modal sólido de detalle rápido con aviso de PIN de entrega cuando total `> $ 300.000 COP`.
- [ ] **Verificación transversal**: 5 estados UI (`ideal`, `loading`, `empty`, `error`, `offline`), 4 modos visuales + `reducedTransparency` + `reduceMotion`, `0px` scroll horizontal en `320 / 390 / 768 / 1280 / 1440px`, texto al `200%`, `0` errores/warnings de consola y `CLS = 0`.
