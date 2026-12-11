# REDISEÑO CREATIVO ZENVU — Dirección de Arte Flagship, Unificación Cromática Total y Saneamiento Visual (28 Pantallas)

> **Autora:** Valentina · Directora de Arte Web/Mobile y Motion Anti-IA  
> **Metodología:** Dirección creativa **Hallmark** (composición editorial real, cero plantillas genéricas) + **emil-design-eng** (motion GPU `transform`/`opacity`, `prefers-reduced-motion`)  
> **Referencia de marca:** `DESIGN.md` v1.2 · `Estandares zenvu/p01 zenvu y todas.jpg` · `src/theme/tokens.ts`  
> **Alcance:** Las **28 pantallas** de `src/screens/` (`P01` a `P31C`) + shells compartidos (`src/components/auth/`, `buyer/`, `company/`, `navigation/`, `ui/`)  
> **Viewports verificables:** `320×568`, `390×844`, `768×1024`, `1280×800`, `1440×900`  
> **Modos visuales obligatorios:** `light`, `dark`, `light+high-contrast` (`>= 7:1`), `dark+high-contrast` (`>= 7:1`) + `reducedTransparency` + `reduceMotion`

---

## 0. Bloque de Dirección Creativa (Hallmark Picks)

- **Redesign** · `full` en Módulo Auth (`P03–P04B`) + `restyle` y saneamiento editorial en las 28 pantallas (`P01–P31C`).
- **Diagnóstico real (Before):**
  1. **Quiebre cromático oculto:** el código actual mezcla **dos lienzos incompatibles** (`#D7CFCC`/`#262626` vía `getEditorialCanvasColor` y hardcode en `P01HomeScreen.tsx:157` vs `#E5E2DC`/`#191917` en `SEMANTIC_TOKENS` y `App.tsx:284`). Además, en oscuro `#262626` es **más claro** que las tarjetas sólidas `#242522`, invirtiendo la profundidad natural.
  2. **Auth como plantilla genérica:** `AuthMobileLayout` (`AuthMobileSheet.tsx:312`) centra verticalmente una cajita blanca flotante en medio de `844px`, dejando `150–200px` de desierto gris arriba y abajo, sin fotografía editorial en móvil y con un chip `Acceso rápido demo` invadiendo el `<h1>` de `P03A`.
  3. **Saturación burocrática:** pantallas principales (`P18`, `P02A`, `P11A`, `P12B`, `P12C`, `P03`, `P03B`, `P31A`, `P10`, `P14`) exhiben bloques enteros con citas a `Ley 1581 de 2012`, `Ley 1480`, `Artículo 47`, `Radicado PQRS-2026-0042`, `Plan Escudo`, `Step-Up KYC` y `respaldo legal` que destruyen la calma editorial.
- **Material real preservado:** fotografía de estudio ya existente en el bundle (`assets/products/hero-tech.webp`, `hero-tech-dark.webp`, `hero-audio.webp`, `hero-workspace.webp` — `0 bytes` extra), emblema vectorial `AuthBrandLockup` (`Z / Z ≡ N V U / Crafted for few`), familias `Plus Jakarta Sans` + `Inter`, acento lima oliva `#9CC22A`, todos los flujos, validaciones y estados `ideal / loading / empty / error / offline`.
- **Firma visual (Signature):**
  - En **`P03`:** portada editorial *full-viewport* (`48%` fotografía atmosférica fundida en degradado hacia el lienzo + emblema sin fondo negro + `52%` tipografía izquierda grande y acciones ancladas abajo — `0px` de vacío muerto).
  - En **`P03A / P03B / P04 / P04B`:** franja editorial superior limpia sobre el lienzo + **hoja arquitectónica anclada *full-height* al borde inferior** (`borderTopLeftRadius: 32`, `borderTopRightRadius: 32`, `flex: 1`).
  - En **`P18` y pantallas secundarias:** **cero muros legales visibles**; toda información jurídica/soporte vive detrás de una fila minimalista de 1 línea que abre un modal/hoja limpia aparte.

---

## 1. Paleta Única Oficial — 100% Unificada en las 28 Pantallas

### 1.1 Inventario exacto de divergencias cromáticas detectadas hoy en código

| Archivo y línea | Override actual (conflicto) | Impacto visual real | Acción exacta |
| :--- | :--- | :--- | :--- |
| `src/theme/tokens.ts:360-368` | `getEditorialCanvasColor()` retorna `'#D7CFCC'` (light) / `'#262626'` (dark) | Ignora `SEMANTIC_TOKENS.bgCanvas` (`#E5E2DC` / `#191917`); `#D7CFCC` vira a gris rosado y `#262626` es más claro que `bgSurfaceSolid` (`#242522`), rompiendo la jerarquía de elevación en oscuro | **Eliminar `getEditorialCanvasColor()`** (o delegar 100% a `colors.bgCanvas` sin literales) |
| `src/screens/p01-home/P01HomeScreen.tsx:156-158` | `backgroundColor={isHighContrast ? colors.bgCanvas : isDark ? '#262626' : '#D7CFCC'}` | Hardcodea el lienzo divergente únicamente en `P01` | **Eliminar prop `backgroundColor`** en `P01HomeScreen` para heredar `colors.bgCanvas` de `ScreenContainer` |
| `src/components/navigation/ScreenContainer.tsx:69-71` | `backgroundColor ?? getEditorialCanvasColor(visualMode, colors.bgCanvas)` | Propaga el override `#D7CFCC`/`#262626` a las pantallas que no pasan `backgroundColor` | Usar directamente **`backgroundColor ?? colors.bgCanvas`** |
| `src/components/buyer/BuyerHeader.tsx:55,94` | `const desktopCanvasBg = getEditorialCanvasColor(...)` | Topbar desktop sólido plano distinto al topbar cristalino de `P01/P02` (`DesktopHeaderBar`) | Unificar topbar desktop con `SurfaceCard variant="dock"` (idéntico a `DesktopHeaderBar`) y móvil transparente |
| `src/components/company/CompanyTopbar.tsx:125` | `backgroundColor: getEditorialCanvasColor(...)` | Misma divergencia en B2B desktop | Unificar con `SurfaceCard variant="dock"` en desktop y transparente en móvil |
| `src/components/company/CompanyBottomDock.tsx:63-69` | `rgba(246, 245, 241, 0.78)` / `rgba(34, 34, 32, 0.76)` hardcodeados | Opacidad y borde distintos a `BottomDock` (`P01/P02/P10–P18`) | Unificar ambos docks al token `colors.bgDock` calibrado + `blur(24)` |
| `src/components/ui/SurfaceCard.tsx:60-66,125-127` | Hardcode `#222220` / `#F6F5F1` en `modal` y gradiente `rgba(54,54,50,0.68)` | Literales fuera del bloque de tokens | Mover a tokens semánticos `bgModal`, `surfaceGlassDarkStart/End` en `src/theme/tokens.ts` |
| `src/assets/products/ProductArtwork.tsx` (16 líneas) | `#9CC722` literal | Lima ligeramente distinto al token oficial `#9CC22A` | Reemplazar por `PRIMITIVE_COLORS.lime[500]` (`#9CC22A`) |
| `HomeOverlays.tsx`, `CatalogFiltersModal.tsx`, `CatalogOverlays.tsx`, `CatalogSortModal.tsx`, `PriceRangeSection.tsx`, `DemoRolePopover.tsx` | `#30302F` y `#FFFFFF` literales para filas de modal | Tonos desconectados de `colors.bgSubtle` | Consumir `colors.bgModalRow` / `colors.bgSubtle` desde `tokens.ts` |
| 11 pantallas (`SocialAuthRow`, `RegisterStepVerification`, `P04`, `P12`, `P12A`, `P12B`, `P12C`, `P14A`, `P16`, `P17`, `AuthTextField`) | Literales inline `rgba(255,255,255,0.56–0.78)` y `rgba(46,48,44,0.62–0.72)` | Sutiles saltos de opacidad entre controles hermanos | Centralizar en tokens semánticos (`bgInput`, `bgInputFocused`, `bgChipInactive`, `bgSheet`) |

---

### 1.2 Fuente Única de Verdad Cromática (100% de las 28 pantallas, incluida `P01`)

Se adopta **una única pareja de lienzos** — la paleta piedra cálida / carbón profundo de `p01 zenvu y todas.jpg` ya validada matemáticamente en `__tests__/unit/tokensContrast.test.ts` — eliminando cualquier excepción por pantalla:

| Capa / Token semántico | `light` (Oficial único) | `dark` (Oficial único) | `light+high-contrast` (`>= 7:1`, borde `2px`) | `dark+high-contrast` (`>= 7:1`, borde `2px`) | Contraste verificado / Regla de uso |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`bgCanvas`** *(28/28 pantallas + `App.tsx` boot)* | **`#E5E2DC`** *(Piedra cálida mineral)* | **`#191917`** *(Carbón profundo mate)* | **`#F2F0EC`** | **`#0B0B0A`** | **Único color de fondo en toda la app.** Cero overrides en `P01` ni en shells. |
| **`bgSurface`** *(Tarjetas cristalinas)* | `rgba(255, 255, 255, 0.70)`<br>Sólido: `#EFECE9` · `blur(14)` | `rgba(40, 41, 38, 0.78)`<br>Sólido: `#242522` · `blur(14)` | `#FFFFFF` (`blur 0`) | `#141513` (`blur 0`) | Siempre **más luminosa** que `bgCanvas` tanto en Claro (`+18%`) como en Oscuro (`+11 RGB`). |
| **`bgSheet`** *(Hoja arquitectónica Auth `P03A–P04B`)* | `rgba(251, 250, 247, 0.88)`<br>Sólido: `#F5F3EF` · `blur(18)` | `rgba(36, 37, 34, 0.92)`<br>Sólido: `#222320` · `blur(18)` | `#FFFFFF` (`blur 0`) | `#141513` (`blur 0`) | Hoja anclada *full-height* al borde inferior (`radiusTop: 32`). |
| **`bgInput` / `bgInputFocused`** *(Campos `52px`)* | Reposo: `rgba(255, 255, 255, 0.86)`<br>Foco: `#FFFFFF`<br>Sólido: `#F4F2EF` | Reposo: `rgba(25, 25, 23, 0.56)`<br>Foco: `rgba(52, 53, 49, 0.94)`<br>Sólido: `#2E302C` | `#FFFFFF` | `#1C1E1B` | Contraste claro frente a la hoja o tarjeta; foco nítido `2px focusRing`. |
| **`bgDock`** *(Dock móvil + Topbar desktop)* | `rgba(246, 245, 241, 0.74)`<br>Sólido: `#F0EDE9` · `blur(24)` | `rgba(34, 35, 32, 0.76)`<br>Sólido: `#222320` · `blur(24)` | `#FFFFFF` (`blur 0`) | `#111210` (`blur 0`) | Idéntico en `BottomDock`, `CompanyBottomDock` y topbars desktop. Garantiza legibilidad al hacer scroll. |
| **`bgSubtle`** *(Botones header, chips inactivos, filas)* | `rgba(255, 255, 255, 0.62)`<br>Sólido: `#F4F2EF` | `rgba(48, 49, 45, 0.74)`<br>Sólido: `#2E302C` | `#FFFFFF` | `#1C1E1B` | Controles secundarios y wells discretos sin sombra. |
| **`bgModal`** *(Modales 100% sólidos)* | `#F6F5F1` | `#222320` | `#FFFFFF` | `#141513` | Jamás cristal transparente en modales (`MODAL_SCRIM = rgba(0,0,0,0.55)`). |
| **`bgAccentSoft`** *(Pill activo, chip seleccionado)* | `rgba(156, 194, 42, 0.24)`<br>Sólido: `#E3EAC8` | `rgba(156, 194, 42, 0.22)`<br>Sólido: `#333C1D` | `#E4F0B8` | `#252E0D` | Señal activa suave; nunca inunda fondos completos. |
| **`borderSubtle` / `divider`** | Borde vidrio: `rgba(255, 255, 255, 0.88)`<br>Divisor: `rgba(27, 27, 25, 0.12)` | Borde vidrio: `rgba(255, 255, 255, 0.13)`<br>Divisor: `rgba(255, 255, 255, 0.14)` | `#1B1B19` (`2px`) | `#D4D6CE` (`2px`) | **Prohibido usar `borderInteractive` en estado reposo.** |
| **`borderInteractive`** *(Solo foco/HC)* | `#757370` | `#7A7C76` | `#000000` (`2px`) | `#FFFFFF` (`2px`) | Solo en foco, alto contraste o estados interactivos activos. |
| **`textPrimary`** | `#1B1B19` (`13.4:1` sobre `#E5E2DC`) | `#F4F4F2` (`16.3:1` sobre `#191917`) | `#000000` | `#FFFFFF` | Títulos, wordmark, nombres de producto y valores principales. |
| **`textSecondary`** | `#575551` (`5.8:1` sobre `#E5E2DC`) | `#A6A7A2` (`7.3:1` sobre `#191917`) | `#2B2A27` | `#E2E3DE` | Subtítulos, placeholders y metadatos. |
| **`accentBg` / `accentOnBg`** | **`#9CC22A`** / **`#141510`** (`9.4:1`) | **`#9CC22A`** / **`#141510`** (`9.4:1`) | `#9CC22A` / `#000000` | `#B9E82E` / `#000000` | CTA primario, badge descuento y botón `Z`. **Jamás texto blanco sobre lima.** |
| **`accentText` / `linkOnCanvas` / `priceTextOnSurface`** | `#4F660E` (`5.04:1` sobre `#E5E2DC`) | `#A8D030` (`9.9:1` sobre `#191917`) | `#344A00` | `#C9F73E` | Precios COP destacados y enlaces. |
| **`accentIcon`** | `#658017` (`>= 3.6:1`) | `#9CC22A` (`>= 8.6:1`) | `#3B5400` | `#C9F73E` | Íconos activos, estrellas, accesibilidad. |
| **`focusRing`** | `#4F660E` (`2px solid`, offset `2`) | `#A8D030` (`2px solid`, offset `2`) | `#000000` | `#FFFFFF` | Aparición instantánea en `:focus-visible`. |

> **Verificación de luz y contraste:** En modo claro `#E5E2DC` + `bgSurface` `rgba(255,255,255,0.70)` compone `#F7F6F4` (contraste `1.19:1` de superficie + filete blanco nacarado `0.88` + sombra neutra `0 8px 24px rgba(27,27,25,0.06)`), logrando relieve arquitectónico nítido sin verse sucio ni lavado. En modo oscuro `#191917` + `bgSurface` `rgba(40,41,38,0.78)` compone `#242522`, logrando elevación positiva limpia y `0` tinte azul/morado.

---

## 2. Rediseño Creativo Flagship para Auth (`P03`, `P03A`, `P03B`, `P04`, `P04B`)

**Regla maestra de Auth:** **Queda prohibida la cajita blanca flotante centrada verticalmente en el medio del lienzo.** En móvil (`< 768px`), las 5 pantallas de Auth ocupan el **100% de la altura útil (`flex: 1`)** con **0px de vacío muerto arriba o abajo**, mediante dos arquitecturas editoriales complementarias.

### 2.1 `P03` · Accede a ZENVU — Composición Full-Viewport Editorial (`48% / 52%`)

#### Blueprint móvil (`390×844` y `320×568`)

```text
┌───────────────────────────────────────────────┐  ▲
│ ( ← )                            ( ☀ ) ( ♿ )  │  │  Controles circulares 44×44 flotantes
│                                               │  │  sobre fotografía edge-to-edge
│        [ Fotografía editorial real:           │  │  hero-tech.webp (Light)
│          hero-tech.webp / hero-tech-dark ]    │  │  hero-tech-dark.webp (Dark)
│                                               │  │  ~48% del alto (~395px en 844px)
│ ░░░░░░░░░░ degradado suave al lienzo ░░░░░░░░ │  │
│                    [ Z ]                      │  │  AuthBrandLockup (sin caja ni fondo negro)
│                  Z ≡ N V U                    │  │  asentado donde la foto se funde
│              — Crafted for few —              │  │  con #E5E2DC / #191917
├───────────────────────────────────────────────┤  ▼
│                                               │  ▲
│  Accede a ZENVU                               │  │  Plus Jakarta Sans Bold 32px (27px en 320)
│  Compra tecnología curada o gestiona tu       │  │  Inter Regular 15px, máx 2 líneas humanas
│  tienda desde un solo lugar.                  │  │  (0 "respaldo legal", 0 eyebrow)
│                                               │  │
│  [Contexto opcional 1 línea si viene de P02A] │  │  ~52% del alto (~449px en 844px)
│                                               │  │  sobre lienzo #E5E2DC / #191917
│                                               │  │  justifyContent: 'space-between'
│  ╭─────────────────────────────────────────╮  │  │
│  │          Iniciar sesión  →              │  │  │  54px · pill · #9CC22A / #141510
│  ╰─────────────────────────────────────────╯  │  │
│  ╭─────────────────────────────────────────╮  │  │
│  │             Crear cuenta                │  │  │  52px · pill · vidrio cálido bgSurface
│  ╰─────────────────────────────────────────╯  │  │
│                                               │  │
│   Recuperar clave         Explorar catálogo   │  │  Fila discreta (44px hitbox c/u)
│             Términos y privacidad             │  │  1 línea micro 12px → abre modal aparte
└───────────────────────────────────────────────┘  ▼
```

#### Especificación exacta de `P03`
1. **Escenario visual superior (`~48%` del viewport; `minHeight: 280`, `maxHeight: 420`, en `320×568` baja a `~42%` / `230px`):**
   - **Fotografía real (`0 bytes` extra):** `hero-tech.webp` en `light`, `hero-tech-dark.webp` en `dark`, renderizada `edge-to-edge` (`width: '100%'`, `height: '100%'`, `fitMode="cover"`, `priority="high"`).
   - **Degradado atmosférico de fundido:** capa `StyleSheet.absoluteFill` (`pointerEvents="none"`):
     - En Web (`light`): `linear-gradient(180deg, rgba(229,226,220,0.38) 0%, rgba(229,226,220,0.06) 28%, rgba(229,226,220,0.68) 70%, #E5E2DC 100%)`.
     - En Web (`dark`): `linear-gradient(180deg, rgba(25,25,23,0.48) 0%, rgba(25,25,23,0.12) 28%, rgba(25,25,23,0.74) 70%, #191917 100%)`.
     - En iOS/Android: usar capas superpuestas suaves o `expo-linear-gradient` si está instalado (si no, 3 bandas translúcidas progresivas en el 40% inferior fundiendo a `colors.bgCanvas`) para garantizar transición suave sin corte duro.
     - En **`high-contrast` (`light+high-contrast` / `dark+high-contrast`)**: ocultar la fotografía (`!isHighContrast`) para garantizar `>= 7:1` AAA en todo texto y botón, dejando el emblema protagonista sobre `colors.bgCanvas` con un filete inferior `2px`.
   - **Controles superiores flotantes:** `position: 'absolute'`, `top: Math.max(10, insets.top + 6)`, `left: 16`, `right: 16`, `zIndex: 10`. Botones circulares `44×44` (`←` volver, `☀/☾` tema, `♿` accesibilidad) con superficie `colors.bgDock` (`blur(16)`).
   - **Emblema oficial:** `AuthBrandLockup` (`variant="hero"`, `align="center"`, **sin fondo negro ni caja**) anclado en la base del escenario visual (`paddingBottom: 14`).
2. **Escenario tipográfico y de acciones inferior (`flex: 1`, `paddingHorizontal: 20` en `390px` / `16` en `320px`, `paddingTop: 12`, `paddingBottom: Math.max(24, insets.bottom + 14)`):**
   - **Eje editorial izquierdo** (Hallmark Craft §3 — salir del centrado genérico de plantilla):
     - `<h1>` (`testID="p03-heading"`): **`Accede a ZENVU`**, `Plus Jakarta Sans` Bold, `32px` (`27px` en `320px`), `lineHeight: 36` (`31` en `320px`), `letterSpacing: -0.8`, `colors.textPrimary`.
     - Subtítulo (`15px`, `lineHeight: 22`, `Inter` Regular, `colors.textSecondary`): **`Compra tecnología curada o gestiona tu tienda desde un solo lugar.`**
     - Bloque contextual opcional (`LandingContextBlocks`): si el usuario llega desde un producto (`returnContextLabel`) o tiene sesión activa, se presenta como pill compacto de 1 línea sin envoltorio pesado.
   - **Bloque de acciones anclado al pie (`marginTop: 'auto'`, `paddingTop: 20`, `gap: 12`):**
     - **Primario (`testID="p03-login-cta"`):** `Iniciar sesión` + ícono `arrow-right`, altura **`54px`**, `borderRadius: 9999`, `colors.accentBg` (`#9CC22A`), tinta `colors.accentOnBg` (`#141510`).
     - **Secundario (`testID="p03-register-cta"`):** `Crear cuenta`, altura **`52px`**, `borderRadius: 9999`, vidrio cálido `colors.bgSurface`, borde `1px colors.borderSubtle` en light / `colors.divider` en dark (`2px colors.borderInteractive` en HC).
     - **Fila inferior (`flexDirection: 'row'`, `justifyContent: 'space-between'`, `alignItems: 'center'`, `paddingTop: 4`):**
       - `Recuperar clave` (`testID="p03-recovery-cta"`, `colors.accentText`, `13px`, `600`, `minHeight: 44`).
       - `Explorar catálogo` (`testID="p03-guest-cta"`, `colors.textSecondary`, `13px`, `500`, `minHeight: 44`).
     - **Enlace legal único discreto (centrado al fondo, `minHeight: 44`):** `Términos y privacidad` (`testID="p03-terms-trigger"`, `12px`, `colors.textSecondary`, subrayado solo en HC/focus) → abre `TermsSummaryModal`.
3. **Tablet (`768–1023px`) y Desktop (`>= 1024px`, `<= 100dvh`):**
   - Split asimétrico **`56%` panel fotográfico editorial + `44%` columna de acceso**:
     - Panel izquierdo (`AuthEditorialPanel` rediseñado): fotografía `hero-tech`/`hero-tech-dark` a sangre limpia con degradado sutil, `AuthBrandLockup` arriba izquierda, y abajo un titular sereno (`Tu próxima gran elección empieza aquí`) + 1 frase corta (`Tecnología verificada y tiendas reales, sin ruido.`). **Se eliminan por completo las 3 viñetas burocráticas (`Sin patrones oscuros`, `Protección Ley 1581`, `0 PDFs / Plan Escudo`).**
     - Panel derecho: superficie arquitectónica (`borderRadius: 28`, `padding: 32`) con `Accede a ZENVU`, subtítulo de 1 línea y acciones con la misma jerarquía limpia. Todo encaja `<= 100dvh` en `1280×800` y `1440×900`.

---

### 2.2 `P03A`, `P03B`, `P04` y `P04B` — Top Editorial + Hoja Arquitectónica Full-Height

#### Blueprint móvil (`390×844` — `0px` de vacío muerto arriba ni abajo)

```text
┌───────────────────────────────────────────────┐  ▲
│ ( ← )           [Z] Z E N V U     ( ☀ ) ( ♿ ) │  │  Header transparente sobre lienzo (56px)
│                                               │  │  #E5E2DC (Light) / #191917 (Dark)
│  Iniciar sesión                               │  │  <h1> 28px Plus Jakarta Sans Bold
│  Ingresa con tu correo para continuar.        │  │  Subtítulo humano 14px (1 línea)
│                                               │  │  (Sin badge/eyebrow, sin chip Demo aquí)
╭───────────────────────────────────────────────╮  ▼
│                                               │  ▲  Hoja arquitectónica anclada full-height
│  Correo electrónico                           │  │  flex: 1 · borderTopRadius: 32px
│  ╭─────────────────────────────────────────╮  │  │  borderBottomRadius: 0 · bgSheet
│  │ ✉  nombre@correo.com                    │  │  │  Input 52px · radius 16 · leadingIcon
│  ╰─────────────────────────────────────────╯  │  │
│                                               │  │
│  Contraseña                                   │  │
│  ╭─────────────────────────────────────────╮  │  │
│  │ 🔒  Ingresa tu contraseña            👁  │  │  │  Input 52px · foco 2px focusRing
│  ╰─────────────────────────────────────────╯  │  │
│  ☐ Recordarme          ¿Olvidaste tu clave?   │  │
│                                               │  │
│  ╭─────────────────────────────────────────╮  │  │
│  │                Ingresar                 │  │  │  CTA 54px · pill · #9CC22A / #141510
│  ╰─────────────────────────────────────────╯  │  │
│                                               │  │
│  ───────────  O continuar con  ─────────────  │  │
│  ( G Google )   (  Apple )   ( f Facebook )  │  │  Cápsulas 48px · borderRadius 9999
│                                               │  │
│                  [respiro flexible]           │  │  marginTop: 'auto' empuja el pie al fondo
│                                               │  │
│       ¿Aún no tienes cuenta? Crear cuenta     │  │
│          · Acceso rápido demo › ·             │  │  Chip ultra discreto (12px, hitbox 44px)
└───────────────────────────────────────────────┘  ▼  Llega limpio hasta el borde inferior
```

#### Especificación compartida de `AuthSplitShell` + `AuthMobileSheet` (modo `anchored-sheet` por defecto en `P03A–P04B`)
1. **Franja superior editorial sobre el lienzo `#E5E2DC` / `#191917`:**
   - `AuthShellHeader`: transparente sobre el lienzo, `minHeight: 56`, izquierda botón circular `←` (`44×44`), centro `ZenvuLogo` compacto sin tagline (`showBrandInMobileHeader`), derecha `Tema` + `Accesibilidad` (`44×44`).
   - **Bloque de título en el lienzo** (nuevo slot `mobileHeroHeader` en `AuthSplitShell` para `< 768px`):
     - `paddingHorizontal: 20` (`16` en `320px`), `paddingTop: 10`, `paddingBottom: 18`, `gap: 6`, alineado a la izquierda.
     - **`<h1>` expresivo:** `Plus Jakarta Sans` Bold `28px` (`24px` en `320px`), `lineHeight: 33`, `letterSpacing: -0.7`, `colors.textPrimary`.
     - **Subtítulo corto:** `Inter` Regular `14px`, `lineHeight: 20`, `colors.textSecondary` (máx. 12 palabras).
     - **Sin badges decorativos arriba del título** (`Acceso seguro`, `Recuperación`, `Paso 2 de 2` como píldora suelta se eliminan; en `P03B`, `AuthStepper` compacto de 3 pasos vive limpiamente en la base de esta franja o encabezando la hoja).
2. **Hoja arquitectónica anclada *full-height* (`AuthMobileSheet variant="sheet"` como estándar para formularios Auth):**
   - `flex: 1`, `flexGrow: 1`, `width: '100%'`.
   - `borderTopLeftRadius: 32`, `borderTopRightRadius: 32`, `borderBottomLeftRadius: 0`, `borderBottomRightRadius: 0`.
   - `backgroundColor: colors.bgSheet` (`blur(18px)` en web/nativo cuando `components.useBlur`; sólido en `reducedTransparency` y `high-contrast`).
   - Borde superior `1px` luminoso (`rgba(255,255,255,0.92)` light / `rgba(255,255,255,0.14)` dark; `2px colors.borderSubtle` en HC), sin borde inferior.
   - Sombra superior sutil en web: `0 -10px 30px rgba(27,27,25,0.06)` (light) / `0 -12px 32px rgba(0,0,0,0.36)` (dark); `0` en HC.
   - `paddingHorizontal: 20` (`16` en `320px`), `paddingTop: 26`, `paddingBottom: Math.max(28, insets.bottom + 18)`.
   - **Contenido distribuido sin huecos rotos:** contenedor interno `flexGrow: 1`, `justifyContent: 'space-between'` con un bloque superior de formulario (`gap: 16`) y un bloque `sheetFooter` anclado abajo (`paddingTop: 20`, `gap: 8`). En pantallas cortas (`320×568`) o con teclado visible, `ScrollView contentContainerStyle={{ flexGrow: 1 }}` permite desplazamiento natural sin cortar jamás el CTA.
3. **Micro-artesanía de controles dentro de la hoja:**
   - **`AuthTextField`:** altura `52px` (`46px` solo en desktop compact `fitDesktopViewport`), `borderRadius: 16`, `leadingIcon` siempre activo (`mail`, `lock`, `user`, `store`), fondo `colors.bgInput` → `colors.bgInputFocused`, borde `1px colors.divider` en reposo → `2px colors.focusRing` en foco → `2px colors.statusDangerBorder` en error.
   - **CTA primario:** altura **`54px`**, `borderRadius: 9999`, `#9CC22A` + `#141510`.
   - **Botones sociales (`SocialAuthRow`):** cápsulas completas **`borderRadius: 9999`**, altura `48px`, `gap: 8`, fondo `colors.bgInput`, borde `1px colors.divider`. En `< 360px` o `fontScale >= 1.5`, se apilan en 1 columna con etiquetas completas (`Continuar con Google`).

#### Ajustes pantalla por pantalla (`P03A`, `P03B`, `P04`, `P04B`)

| Pantalla | Titular sobre lienzo (`<h1>`) | Subtítulo humano (1 línea) | Ajustes clave dentro de la hoja |
| :--- | :--- | :--- | :--- |
| **`P03A` · Iniciar sesión** | `Iniciar sesión` | `Ingresa con tu correo para continuar.` | Quitar `Acceso rápido demo` de al lado del `<h1>`. Reubicarlo en el pie de la hoja como enlace/chip ultra discreto (`12px`, `colors.textSecondary`, `testID="p03a-demo-trigger"`, hitbox `44px`) debajo de `¿Aún no tienes cuenta? Crear cuenta`. Mantener `DemoRolePopover` intacto al tocarlo. |
| **`P03B` · Crear cuenta** | `Crear cuenta` *(paso 3: `Tu cuenta está lista`)* | `Elige cómo quieres usar ZENVU y completa tus datos.` | `AuthStepper` limpio de 3 pasos (`1 Datos`, `2 Confirmar`, `3 Listo`). **Paso 1:** selector de rol en cápsula segmentada (`Comprador` \| `Empresa`); eliminar caja verde `"Plan Escudo / 0 PDFs obligatorios"` y dejar 1 sola línea discreta bajo `Nombre de tu tienda`: `"Podrás configurar los detalles de tu tienda después."` **Paso 2:** resumen limpio + 2 casillas obligatorias breves y humanas (+ 1 opcional de novedades, todas en `false` por defecto) sin título `"Autorizaciones legales (Ley 1581 de 2012)"` ni `"mandato comercial"`; enlace discreto `Términos y privacidad ›` abre el modal aparte. |
| **`P04` · Recuperar contraseña** | `Recuperar contraseña` | `Te enviaremos un código de 6 dígitos a tu correo.` | Input `Correo electrónico` `52px` con ícono `mail` + nota anti-enumeración serena de 2 líneas directamente bajo el campo (sin caja pesada alrededor; conserva `testID="p04-neutral-notice"`) + CTA `54px` `Enviar código` + pie `Volver al inicio de sesión`. |
| **`P04B` · Validar código** | `Nueva contraseña` | `Ingresa el código enviado a {correo} y crea tu nueva clave.` | 6 celdas `AuthOtpInput` (`52px` alto, `borderRadius: 14`, `tabular-nums`, grilla `3+3` en `320px`/`>= 1.5x`) + reenvío compacto en línea + campos `Nueva contraseña` y `Confirmar contraseña` (`52px`, ícono `lock`) + medidor de fortaleza sutil + CTA `54px` `Guardar nueva clave` + pie `Volver al inicio de sesión`. |

---

## 3. Saneamiento Visual Radical — Eliminación de Bloques Legales y Burocráticos

**Principio editorial ZENVU:** *La confianza se siente en el oficio, la claridad de precios y tiempos de entrega — jamás empapelando las pantallas principales con artículos de ley, números de radicado PQRS ni jerga de cumplimiento.* Toda información legal o de soporte permanece **100% accesible en 1 toque**, pero vive en su **modal/hoja dedicada aparte** (`AccessibleModal` sólido `#F6F5F1` / `#222320`).

### 3.1 Mapa completo de saneamiento (Antes → Después)

| Pantalla / Archivo | Bloque o copy burocrático actual (ELIMINAR de vista principal) | Reemplazo minimalista en pantalla principal | Dónde vive el detalle completo (modal aparte) |
| :--- | :--- | :--- | :--- |
| **`P18` · Mi perfil**<br>`src/screens/p18-profile/P18ProfileScreen.tsx` | • KPI `{ label: 'PQRS activas', value: '1' }`<br>• `SurfaceCard` completo `Tus derechos sobre datos` (`Ley 1581 de 2012...`)<br>• Bloque `Atención PQRS` (`Ley 1480...`, `Radicado PQRS-2026-0042`) | • **3 KPIs limpios** en 1 fila de 3 cols iguales: `Pedidos`, `Favoritos`, `Reservas`.<br>• **1 sola lista de cuenta** (`SurfaceCard` con divisores `1px`, filas `52px`):<br>  1. `Editar datos personales  ›`<br>  2. `Pedidos y reservas  ›`<br>  3. `Mis favoritos  ›`<br>  4. **`Centro de ayuda y privacidad  ›`** (`testID="p18-help-privacy-trigger"`) | Nuevo **`HelpAndPrivacyModal`** (`AccessibleModal` sólido): pestañas o secciones limpias de *Soporte y solicitudes (PQRS)* (incluye `PQRS-2026-0042` si el usuario consulta sus casos), *Privacidad y datos personales (Ley 1581 / ARCO)* y *Garantías y devoluciones (Ley 1480)*. |
| **`P18A` · Editar perfil**<br>`src/screens/p18a-edit-profile/P18AEditProfileScreen.tsx:156` | `"Tus cambios se validan de inmediato y protegen tu información bajo la Ley 1581."` | Eliminar párrafo. Opcional: micro-enlace discreto `Política de privacidad ›` que abre el mismo modal. | `HelpAndPrivacyModal` (sección privacidad). |
| **`P02A` · Detalle público** y **`P11A` · Detalle comprador**<br>`ProductLegalNoticeCard.tsx`<br>`BuyerLegalCard.tsx` | • Tarjeta `"Información comercial y garantías"`<br>• `"Comercio identificado en Colombia conforme al Estatuto del Consumidor."`<br>• Párrafos de `"Derecho de retracto"`, `"artículo 47 numeral 3 de la Ley 1480 de 2011"`, `"conforme a la Ley 1480 de 2011 y la Ley 2439 de 2024"` | **2 filas limpias separadas por 1 divisor `1px` (sin caja anidada):**<br>• **Fila 1:** `Vendido por {seller.commercialName} · {seller.city}` + badge discreto `Verificado` · debajo: `Entrega estimada en 3 a 5 días hábiles` *(o `Hecho a pedido · 5 a 7 días hábiles`)*.<br>• **Fila 2 (enlace `44px`):** **`Garantía y devoluciones  ›`** *(en personalizado: `Condiciones de producto a pedido  ›`)* (`testID="product-conditions-trigger"`). | Nuevo **`PurchaseConditionsModal`** (`AccessibleModal` sólido compartido por `P02A`, `P11A` y `P12B`): muestra vendedor verificado, plazo máximo de entrega, política de devoluciones/retracto (o excepción de producto personalizado) y garantía. |
| **`P12B` · Checkout**<br>`P12BCheckoutScreen.tsx`<br>`CheckoutParts.tsx` | • Bloques repetidos `"Plazo máximo de entrega"` + `"Derecho de retracto"` (`withdrawalLegalNotice`) en cada vendedor<br>• `"Estos datos solo se validan en esta previsualización; no se transmiten ni se guardan."`<br>• `"Confirmo que revisé productos, vendedor, entrega y condiciones de retracto."` | • En cada `CheckoutSellerCard`: `{sellerName} · {city}` + `Entrega estimada: 4 a 5 días hábiles` + productos + enlace de 1 línea **`Ver política de devoluciones ›`**.<br>• Eliminar nota de "previsualización".<br>• Casilla concisa: **`Confirmo mi pedido y los datos de entrega.`** + enlace `Condiciones ›`. | `PurchaseConditionsModal` (mismo modal compartido). |
| **`P12C` · Pagos** y **`P14A` · Pago reserva**<br>`P12CPaymentScreen.tsx`<br>`P14AReservationPaymentScreen.tsx` | • `"Pago tokenizado con verificación 3DS y sin pedir datos de tarjeta."`<br>• `"Pago tokenizado PCI-DSS"`<br>• `"Step-Up KYC tokenizado sin documentos físicos."`<br>• `"El scoring del comprador es menor a 3.0."`<br>• `"Completar verificación de prueba"` / `"Pago de prueba confirmado"` | • Subtítulo: **`Elige cómo quieres pagar tu compra.`**<br>• Reemplazar tarjeta PCI-DSS por 1 línea con candado bajo el botón pagar: **`Pago cifrado y protegido`**.<br>• Step-Up → **`Verificación rápida de identidad`** (`Confirmar identidad`).<br>• 3DS → **`Validación con tu banco`** (`Autorizar pago`).<br>• Confirmación → **`Pago confirmado`** / **`Abono registrado`**. | Modal discreto opcional `Seguridad del pago` al tocar `Pago cifrado y protegido`. |
| **`P03` · Auth Landing** y **`AuthEditorialPanel`**<br>`P03AuthLandingScreen.tsx`<br>`AuthEditorialPanel.tsx` | • `"Compra con respaldo legal o gestiona tu tienda verificada."`<br>• 3 garantías desktop: `"Sin patrones oscuros"`, `"Protección Ley 1581 / ARCO"`, `"0 PDFs / Plan Escudo"` | • Subtítulo `P03`: **`Compra tecnología curada o gestiona tu tienda desde un solo lugar.`**<br>• En `AuthEditorialPanel`: eliminar lista de 3 garantías; dejar solo fotografía + emblema + titular + 1 frase corta.<br>• Pie `P03`: 1 línea **`Términos y privacidad`**. | `TermsSummaryModal` (renombrado visualmente a `Términos y privacidad`). |
| **`P03B` · Registro**<br>`RegisterStepPersonal.tsx`<br>`RegisterStepVerification.tsx`<br>`RegisterStepComplete.tsx` | • `"Plan Escudo sin trámites bloqueantes"`, `"Alta inicial en borrador · 0 PDFs obligatorios"`<br>• `"Autorizaciones legales (Ley 1581 de 2012)"`<br>• `"mandato comercial"`, `"Ver derechos ARCO"`, `"comprar con respaldo legal"` | • Al elegir `Empresa`: 1 línea suave bajo el campo de tienda (`"Podrás completar el perfil de tu tienda después."`).<br>• Paso 2: **sin encabezado de ley**; 2 casillas obligatorias breves (`"Acepto los términos de uso de ZENVU."`, `"Autorizo el uso de mis datos para gestionar mi cuenta."`) + 1 opcional (`"Recibir novedades y ofertas por correo (opcional)."`), con enlaces `Leer términos ›` y `Privacidad ›`.<br>• Paso 3: `"Ya puedes explorar productos verificados y comprar en ZENVU."` | `Ley1581Modal` (mantiene su código/detalle legal completo, pero con título humano `Términos y privacidad` cuando el usuario lo abre). |
| **`P01` HomeOverlays** y **`P02` CatalogFiltersModal** | • `HomeOverlays.tsx:235`: `"garantía en Colombia bajo Ley 1480 de 2011 y Ley 2439 de 2024."`<br>• `CatalogFiltersModal.tsx:177`: `"Comercios validados bajo Plan Escudo ZENVU"` | • `HomeOverlays`: **`Productos con respaldo directo y vendedores verificados.`**<br>• `CatalogFiltersModal`: **`Tiendas verificadas por ZENVU`** | No requiere modal extra. |
| **`P10` Panel comprador** y **`BuyerScoringBadge`** | • `BuyerQuickActionsCard.tsx:35`: `detail: 'Datos, ARCO y PQRS'`<br>• `P10BuyerDashboardScreen.tsx:80`: párrafo ARCO/PQRS/demo en modal<br>• `BuyerScoringBadge.tsx:73,81,84`: `"Transparencia algorítmica"`, `"derecho de retracto"`, `"PQRS en Mi perfil"` | • Acceso rápido `Mi perfil`: **`Datos y preferencias`**.<br>• Modal de perfil `P10`: nombre, ciudad, estado verificado y botón `Ir a mi perfil`.<br>• `BuyerScoringBadge`: `"Tu reputación en ZENVU"`, `"Historial y devoluciones"`, `"¿Dudas sobre tu puntaje? Visita Centro de ayuda."` | Enlace al `HelpAndPrivacyModal` desde `P18`. |
| **`P14` · Reservas** y **`P16` · Historial** | • `P14`: párrafo largo `"Condiciones de la empresa: ..."` en cada tarjeta<br>• `buyerAfterSalesMock.ts:95`: `{ label: 'Solicitud PQRS', reference: 'PQRS-2026-0042' }` | • `P14`: fila compacta **`Ver condiciones de reserva ›`** (abre modal) + barra visual de progreso abonado/restante.<br>• `P16`: reemplazar la operación mock burocrática por `{ label: 'Abono de reserva', reference: 'RES-2026-0014' }`. | Modal de condiciones de reserva en `P14`. |
| **`P31A` · Formulario producto** y **`catalogMock.ts`** | • `P31A:275`: `"Aplica la excepción de retracto prevista en el Art. 47, numeral 3."`<br>• `catalogMock.ts`: `"(máximo 8 días calendario; tope legal 30 días)"`<br>• `previewConfig.ts`: `"(Retracto 5 días)"` / `"(Personalizado Art. 47)"` | • `P31A`: **`Informa el tiempo estimado de elaboración antes de publicar.`**<br>• `catalogMock.ts` (`deliveryPromiseText`): **`Entrega en 3 a 5 días hábiles`** (limpio, escaneable; el texto legal completo permanece en `withdrawalPolicy.legalNotice` únicamente para `PurchaseConditionsModal`).<br>• `previewConfig.ts`: `"(Estándar)"` y `"(Personalizado)"`. | `PurchaseConditionsModal`. |

---

## 4. Checklist de Unificación Visual y Elevación Editorial — Las 28 Pantallas

Objetivo: que recorrer de `P01` a `P31C` se sienta como **un único producto diseñado por un mismo estudio de arte** (mismo lienzo `#E5E2DC` / `#191917`, misma densidad, misma familia de controles, cero pantallas sosas o desordenadas).

### 4.1 Reglas transversales de oficio (aplican a las 28 pantallas)
1. **Un solo sistema de cabeceras y docks:**
   - Móvil (`< 768px`): todos los headers (`AppHeader`, `BuyerHeader`, `CompanyTopbar`, `AuthShellHeader`) son **transparentes sobre `colors.bgCanvas`**, sin línea divisoria rígida, con botones circulares `44×44` idénticos. En `CompanyTopbar` móvil, **eliminar `marginEnd: 42/66` (línea 114)** y quitar el badge `Demo` pegado al wordmark.
   - Desktop (`>= 768px`): `DesktopHeaderBar`, `BuyerHeader` y `CompanyTopbar` usan la misma superficie `SurfaceCard variant="dock"` (`64px`, `blur(16)`, `borderBottom: 1px colors.borderSubtle`).
   - Docks móviles (`BottomDock` y `CompanyBottomDock`): idéntico cristal `colors.bgDock` (`blur(24)`), cápsula `borderRadius: 9999`, `height: 64`, `paddingBottom: 112 + insets.bottom` en el scroll.
2. **Escalera de superficies (Hallmark Craft §3 — Cero "tarjeta dentro de tarjeta"):**
   - Agrupar listas homogéneas (ítems de carrito `P12A`, filas de historial `P16`, notificaciones `P17`, menú de perfil `P18`, productos recientes `P31`, lista de stock `P31C`) dentro de **1 sola `SurfaceCard`** separados por divisores `1px colors.divider`, en lugar de apilar 6 cajas independientes que saturan el ritmo visual.
   - **Cero cajas detrás de fotos de producto:** todas las fotos (`P01`, `P02`, `P11`, `P11A`, `P12`, `P12A`, `P13`, `P14`, `P31`, `P31B`) flotan directamente sobre la superficie cristalina con `fitMode="contain"` y sombra de contacto sutil (`getFloatingContactShadowStyle`), nunca encerradas en recuadros sólidos `bgSubtle`.
3. **Cero bordes duros en reposo y cero emojis/símbolos crudos:**
   - `colors.borderInteractive` se reserva exclusivamente para foco y alto contraste. En reposo: `colors.borderSubtle` o `colors.divider`.
   - `SwitchSettingRow` (visible en `P31A` y modales): declarar explícitamente `activeThumbColor={colors.accentOnBg}` y `trackColor={{ false: colors.divider, true: colors.accentBg }}` para erradicar el teal `#009688` por defecto de `react-native-web`.
4. **Cero eyebrows decorativos ni textos de "previsualización / sesión de prueba":**
   - Limpiar textos meta-técnicos (`"en esta sesión de demostración"`, `"esta previsualización"`, `"de prueba"`) de la UI visible al usuario final; redactar en español natural de producto real.
   - Mantener formato oración estricto en el 100% de la UI y `TABULAR_NUMS_STYLE` en cada precio COP, conteo, porcentaje, OTP y fecha.

### 4.2 Checklist puntual por pantalla (las 28 vistas)

| Grupo | Pantallas | Acciones concretas de unificación y elevación visual |
| :--- | :--- | :--- |
| **Público** | **`P01` · `P02` · `P02A`** | • `P01`: eliminar prop hardcodeado `backgroundColor` (`#D7CFCC`/`#262626`) para unificar a `#E5E2DC`/`#191917`; limpiar copy legal en `HomeOverlays`.<br>• `P02`: hereda lienzo unificado; limpiar `"Plan Escudo"` en `CatalogFiltersModal`.<br>• `P02A`: reemplazar `ProductLegalNoticeCard` por bloque limpio de 2 líneas (`Vendido por... · Entrega...` + `Garantía y devoluciones ›` → `PurchaseConditionsModal`). |
| **Auth** | **`P03` · `P03A` · `P03B` · `P04` · `P04B`** | • `P03`: rediseño *full-viewport* editorial (`48%` foto `hero-tech` + degradado + emblema / `52%` titular izquierdo `32px` + acciones ancladas abajo).<br>• `P03A–P04B`: rediseño *top editorial sobre lienzo* + *hoja arquitectónica anclada full-height* (`radiusTop: 32`, `flex: 1`), inputs `52px`, CTAs `54px`, `Acceso rápido demo` movido al pie discreto de `P03A`, `P03B` saneado de jerga legal. |
| **Comprador Core** | **`P10` · `P11` · `P11A` · `P12`** | • `P10`: bienvenida editorial con `greeting` `28px` y 1 sola etiqueta de estado; KPIs en grilla limpia `2×2` con cifras `24px`; accesos rápidos como lista unificada con divisores `1px` y subtítulo `Mi perfil → Datos y preferencias`.<br>• `P11`: `BuyerProductCard` con foto flotante idéntica a `P01` (sin caja blanca); chips y botones `Ordenar/Filtrar` con borde suave `colors.divider`.<br>• `P11A`: reemplazar `BuyerLegalCard` extenso por 2 líneas + enlace `Garantía y devoluciones ›` → `PurchaseConditionsModal`; galería sin caja blanca interior.<br>• `P12`: tabs `Activos / Historial / Reservas` en barra segmentada única (`bgSubtle` + pill activo elevado); pedidos con jerarquía clara (título, estado, monto tabular, chevron). |
| **Checkout y Pagos** | **`P12A` · `P12B` · `P12C`** | • `P12A`: ítems agrupados en 1 `SurfaceCard` con divisores `1px`, miniaturas limpias sin fondo gris, stepper en cápsula, cupón en línea compacta, total `24px` tabular.<br>• `P12B`: stepper superior minimalista sin bordes gruesos; `CheckoutSellerCard` condensada (entrega estimada + enlace `Ver política de devoluciones ›`); `GlassTextField` `52px`; casilla humana `"Confirmo mi pedido y los datos de entrega."`<br>• `P12C`: eliminar jerga `PCI-DSS` / `Step-Up KYC` / `de prueba`; métodos de pago en cápsulas limpias; 1 línea discreta `🔒 Pago cifrado y protegido` bajo el CTA `54px`. |
| **Postventa y Perfil** | **`P13` · `P14` · `P14A` · `P15` · `P16` · `P17` · `P18` · `P18A`** | • `P13`: grilla 2 cols real + botón corazón `44×44` en esquina superior derecha de la tarjeta (como `ProductCard`), eliminando el pill redundante `"Guardado"` debajo del precio.<br>• `P14`: añadir barra visual limpia de progreso abonado/restante; condensar condiciones en `Ver condiciones de reserva ›` → modal aparte.<br>• `P14A`: input `Monto a pagar` protagonista (`22px` tabular con prefijo `$`), copy limpio sin jerga de prueba ni CVV.<br>• `P15`: fusionar encabezado de pedido + guía copiable en 1 tarjeta; timeline vertical con línea `2px` y nodos vectoriales `28×28`; eliminar nota técnica `America/Bogota`.<br>• `P16`: 2 KPIs en fila compacta 2 cols; agrupar filas por mes en 1 `SurfaceCard` por grupo con divisores `1px`; quitar mock `PQRS-2026-0042`.<br>• `P17`: agrupar notificaciones en 1 contenedor con divisores `1px`; alinear `Marcar como leída` a la derecha; quitar doble borde/punto decorativo.<br>• `P18`: rediseño limpio — tarjeta de identidad (`avatar 64px` + nombre `22px`), tarjeta de reputación con **3 KPIs** (`Pedidos`, `Favoritos`, `Reservas`), **1 lista de menú limpia** con fila `Centro de ayuda y privacidad ›` → `HelpAndPrivacyModal`, y `Cerrar sesión` sereno.<br>• `P18A`: `GlassTextField` `52px` bien definidos sobre tarjeta cristalina; eliminar nota Ley 1581. |
| **Empresa B2B** | **`P30` · `P31` · `P31A` · `P31B` · `P31C`** | • `CompanyTopbar`: corregir `marginEnd` móvil roto, quitar badge `Demo` pegado al logo y unificar topbar desktop con `dock`. `CompanyBottomDock`: idéntico cristal a `BottomDock`.<br>• `P30`: romper monotonía de 6 cuadritos iguales → **1 tarjeta héroe superior `Ingresos del mes`** (`30px` tabular) + grilla limpia de métricas secundarias + lista `Órdenes recientes` con divisores `1px`.<br>• `P31`: atajo principal + 2 secundarios en fila simétrica; productos recientes en 1 tarjeta con divisores `1px` y fotos sin recuadro.<br>• `P31A`: `GlassTextField` `52px`, `SwitchSettingRow` en lima `#9CC22A` (0 teal!), quitar cita `"Art. 47, numeral 3"`.<br>• `P31B`: vista principal destacada + filas ordenables con botones icónicos compactos (`↑`, `↓`, eliminar) sin saturación textual.<br>• `P31C`: buscador cápsula idéntico a `SearchBar` de `P01`, lista en 1 tarjeta con divisores `1px` y control de stock rápido con `-` / `+` + campo numérico. |

---

## 5. Diseño de los 4 Estados Obligatorios (+ Offline) y Sistema de Motion

### 5.1 Contrato de los 4 estados en vistas rediseñadas y modales nuevos
Toda pantalla (en especial el nuevo Auth *full-viewport* / *anchored-sheet*, `P18` y `P30–P31C`) debe resolver con precisión los **4 estados obligatorios** más `offline`:

| Estado | Comportamiento visual en Auth (`P03–P04B`) | Comportamiento visual en pantallas secundarias (`P10–P31C`) y modales |
| :--- | :--- | :--- |
| **1. Vacío (`empty`)** | En `P03`, mantiene cabecera + escenario visual y muestra `EmptyState` editorial limpio en la zona inferior con 1 CTA (`Volver al inicio`). En `P03A–P04B`, el `EmptyState` vive dentro de la hoja anclada *full-height* centrada con aire real (sin colapsar la hoja). | `EmptyState` dentro de `SurfaceCard` único: ícono vectorial `28px` en círculo `bgAccentSoft`, título `18px` Plus Jakarta Sans, descripción de 1 línea y 1 CTA pill accionable. En `HelpAndPrivacyModal`, si no hay solicitudes activas: `"Aún no tienes solicitudes registradas"` + CTA `"Escribir a soporte"`. |
| **2. Carga (`loading`)** | `AuthSkeleton` preserva **exactamente la nueva geometría** (`CLS = 0`): en `P03`, bloque superior `48%` + skeleton de titular y 2 pills abajo; en `P03A–P04B`, título skeleton sobre lienzo + hoja anclada *full-height* con skeletons `52px` de inputs y botón `54px`. | `Skeleton` con radios exactos de cada módulo (`RADII.card` / `RADII.hero` / `RADII.pill`), pulso suave de `opacity: 0.45 ↔ 0.85` en `1200ms` `easeInOutSine` (estático en `reduceMotion`). |
| **3. Error (`error`)** | `ErrorState` dentro de la zona inferior (`P03`) o de la hoja anclada (`P03A–P04B`), con mensaje humano claro (qué pasó + qué hacer, cero `"¡Oops!"`), botón primario `Reintentar` y secundario `Volver`. Errores de campo aparecen con `opacity 0→1` + `translateY -4→0` (`160ms`). | `ErrorState` en `SurfaceCard` con ícono `alert` (`statusDanger`), mensaje claro y botón `Reintentar`. Nunca pantalla en blanco ni alerta nativa bloqueante. |
| **4. Datos largos (`long-data` / `320px` / `200%`)** | Nombres comerciales largos, correos extensos y `fontScaleMultiplier` hasta `2.0x`: todo contenedor flex lleva `minWidth: 0`, `flexShrink: 1`; en `320px` los enlaces inferiores de `P03` pasan a `flexWrap: 'wrap'` sin tocarse; `SocialAuthRow` y `AuthOtpInput` (`3+3`) apilan limpiamente; `ScrollView` con `flexGrow: 1` absorbe altura extra con **`0px` de overflow horizontal**. | Nombres de productos/tiendas usan `numberOfLines={2}` en grillas y `ellipsizeMode="tail"` donde aplique; **los precios COP jamás se truncan** (`flexShrink: 0`, `TABULAR_NUMS_STYLE`); filas de menú de `P18` permiten 2 líneas en `fontScale >= 1.5` sin desbordar el chevron. |
| **Offline (`offline`)** | `OfflineBanner` discreto justo encima del bloque de acciones (`P03`) o en la cabeza de la hoja (`P03A–P04B`), conservando lo escrito por el usuario y deshabilitando envío sin romper la composición. | `OfflineBanner` sobre el contenido conservando lectura de datos en caché/sesión y botón `Reintentar`. |

### 5.2 Coreografía Motion GPU (`emil-design-eng` · `src/theme/motion.ts`)
- **Solo propiedades aceleradas por GPU:** `transform` (`translateY`, `translateX`, `scale`) y `opacity`. **Prohibido** animar `height`, `width`, `padding`, `borderWidth` o usar `transition: all`.
- **Entrada de `P03` (Full-Viewport):** fotografía visible de inmediato (`opacity: 1` sin parpadeo); bloque de titular + botones entra en un solo gesto (`translateY: 10 → 0`, `opacity: 0 → 1`, `240ms`, `MOTION_EASING.easeOutQuint`). Sin rebotes ni paralaje.
- **Entrada de hoja anclada (`P03A–P04B`):** `translateY: 18 → 0` + `opacity: 0 → 1` en `220ms` `MOTION_EASING.easeOutQuint` (resuelve a `0ms` instantáneo cuando `reduceMotion === true`).
- **Transición entre pasos de `P03B`:** `translateX: ±10 → 0` + `opacity: 0 → 1` en `200ms` `MOTION_EASING.easeOutQuint`.
- **Modales nuevos (`HelpAndPrivacyModal`, `PurchaseConditionsModal`):** heredan `AccessibleModal` (`useModalMotion`: `220ms` entrada `easeOutQuint`, `160ms` salida `easeInQuad`, `transformOrigin` coherente).
- **Feedback táctil en botones y filas de menú:** `scale(0.98)` en `100ms` `easeOutCubic` al presionar, retorno con `MOTION_SPRING.tactileReturn`; flecha de `Iniciar sesión →` desplaza `+2px` en hover desktop (`160ms`).
- **`prefers-reduced-motion: reduce` / `reduceMotion === true`:** toda duración resuelve a `0ms`, todo elemento nace en su estado final (`opacity: 1`, `translate: 0`).

---

## 6. Guía de Implementación Accionable para `sebastian-mobile` (3 Tandas Limpias + Tests)

### Tanda A — Unificación Cromática Total (`tokens.ts` + shells + `P01`)
1. **`src/theme/tokens.ts`:**
   - Añadir tokens semánticos faltantes (`bgSheet`, `bgSheetSolid`, `bgInput`, `bgInputFocused`, `bgModal`, `bgChipInactive`) derivados de `PRIMITIVE_COLORS` en los 4 modos visuales.
   - Calibrar `light.bgSurface` a `'rgba(255, 255, 255, 0.70)'`, `dark.bgSurface` a `'rgba(40, 41, 38, 0.78)'`, `light.bgDock` a `'rgba(246, 245, 241, 0.74)'`, `dark.bgDock` a `'rgba(34, 35, 32, 0.76)'` (verificando con `tokensContrast.test.ts` que todos sigan `>= 4.5:1` AA y `>= 7:1` AAA).
   - **Eliminar `getEditorialCanvasColor()`** (y sus 3 imports en `ScreenContainer`, `BuyerHeader`, `CompanyTopbar`).
2. **`src/screens/p01-home/P01HomeScreen.tsx`:** eliminar `backgroundColor={isHighContrast ? colors.bgCanvas : isDark ? '#262626' : '#D7CFCC'}` (líneas 156–158).
3. **Unificación de shells y eliminaciones de literales:**
   - `ScreenContainer.tsx`: `backgroundColor ?? colors.bgCanvas`.
   - `BuyerHeader.tsx` y `CompanyTopbar.tsx`: topbar desktop con `SurfaceCard variant="dock"`; corregir `marginEnd` y quitar badge `Demo` en `CompanyTopbar` móvil.
   - `CompanyBottomDock.tsx` y `BottomDock.tsx`: consumir el mismo token `colors.bgDock` + `blur(24)`.
   - `SurfaceCard.tsx`, `SwitchSettingRow.tsx` (fijar `activeThumbColor` y `trackColor` sin teal), `ProductArtwork.tsx` (`#9CC22A`) y los modales con `#30302F`/`#FFFFFF` literales.

### Tanda B — Rediseño Editorial Auth (`P03`, `P03A`, `P03B`, `P04`, `P04B`)
1. **`src/components/auth/AuthSplitShell.tsx` + `AuthMobileSheet.tsx` + `AuthEditorialPanel.tsx`:**
   - Implementar modo `mobileLayout="editorial-cover"` para **`P03`** (`48%` escenario `hero-tech.webp`/`hero-tech-dark.webp` + degradado a `colors.bgCanvas` + controles flotantes + `AuthBrandLockup` / `52%` titular izquierdo `32px` + acciones ancladas abajo).
   - Implementar modo `mobileLayout="anchored-sheet"` (nuevo default para **`P03A–P04B`**): header compacto transparente + franja de título `28px` directo sobre `colors.bgCanvas` + hoja inferior anclada `flex: 1`, `borderTopRadius: 32`, `bgSheet`, pie anclado con `marginTop: 'auto'`.
   - Limpiar `AuthEditorialPanel.tsx` desktop eliminando las 3 garantías burocráticas (`Ley 1581`, `Plan Escudo`, `Sin patrones oscuros`).
2. **`AuthTextField.tsx`:** altura `52px`, `borderRadius: 16`, tokens `colors.bgInput` / `colors.bgInputFocused`, borde `1px colors.divider` en reposo.
3. **`P03AuthLandingScreen.tsx`, `P03ALoginScreen.tsx` (`LoginCardHeader`, `SocialAuthRow`), `P03BRegisterScreen.tsx` (`RegisterStepPersonal`, `RegisterStepVerification`, `RegisterStepComplete`), `P04PasswordRecoveryScreen.tsx`, `P04BResetPasswordScreen.tsx`:**
   - Aplicar copy limpio, mover `p03a-demo-trigger` al pie discreto, cápsulas `9999` en `SocialAuthRow`, y simplificar consentimientos de `P03B` manteniendo intacto `Ley1581Modal` como modal aparte.

### Tanda C — Saneamiento Legal + Pulido Editorial de Pantallas Secundarias (`P02A`, `P10–P18A`, `P30–P31C`)
1. Crear 2 modales limpios reutilizables basados en `AccessibleModal`:
   - `src/components/buyer/HelpAndPrivacyModal.tsx` (soporte/PQRS, privacidad/Ley 1581 y garantías/Ley 1480 — disparado desde `P18` y `P18A`).
   - `src/components/catalog/PurchaseConditionsModal.tsx` (vendedor, plazo máximo, devoluciones/retracto o excepción de producto personalizado — disparado desde `P02A`, `P11A` y `P12B`).
2. Aplicar el saneamiento exacto de la sección 3 y el pulido por pantalla de la sección 4.2 (`P18` rediseñada con 3 KPIs + lista de cuenta limpia, `P02A`/`P11A` en 2 líneas + enlace modal, `P12B`/`P12C`/`P14A` sin jerga burocrática ni de prueba, `P13` con corazón en esquina, `P14` con barra de progreso, `P15` con cabecera unificada, `P16`/`P17` agrupadas con divisores `1px`, `P30` con tarjeta héroe `Ingresos del mes`).

### 6.1 Compatibilidad de `testID`s y actualización controlada de tests
- **Preservar 100% de `testID`s funcionales** (`p03-heading`, `p03-login-cta`, `p03-register-cta`, `p03-recovery-cta`, `p03-guest-cta`, `p03-terms-trigger`, `p03a-demo-trigger`, `p03a-email-input`, `p03a-password-input`, `p03a-submit-button`, `p03b-consent-terms`, `p03b-consent-data`, `p03b-consent-marketing`, `p04-neutral-notice`, `p18-sign-out`, `p18-signout-dialog`, etc.).
- **Tests que se actualizan para reflejar la nueva arquitectura limpia (detalle legal dentro del modal aparte, no bloqueando la vista principal):**
  - `__tests__/screens/BuyerAfterSalesScreens.test.tsx:168-179` (`P18`): verificar que la pantalla principal NO renderiza `Ley 1581` ni `Radicado PQRS-2026-0042` en primer plano, y que al pulsar `p18-help-privacy-trigger` se abre `HelpAndPrivacyModal` con esa información completa.
  - `__tests__/screens/BuyerScreens.test.tsx:207` (`P11A`) y `__tests__/screens/P02AProductDetailScreen.test.tsx:100-154` (`P02A`): verificar la línea limpia de vendedor/entrega en vista principal y abrir `product-conditions-trigger` para validar el detalle de devoluciones/retracto y producto personalizado en `PurchaseConditionsModal`.
  - `__tests__/unit/tokensContrast.test.ts`: **sigue pasando 100% en verde** (porque `SEMANTIC_TOKENS.light.bgCanvas === '#E5E2DC'`, `dark.bgCanvas === '#191917'`, `accentBg === '#9CC22A'` y todos los valores sólidos de `reducedTransparency` permanecen intactos!) + añadir assertions de contraste para los nuevos tokens (`bgSheet`, `bgInput`, `bgModal`).
