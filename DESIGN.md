# DESIGN.md — Especificación Oficial de Diseño, Tokens y Motion · ZENVU

> **Versión:** 1.2 (Sincronizada con *ZENVU — Estándar Maestro de Ingeniería de Interfaces v1.2* y prototipo oficial Light & Dark `p01 zenvu y todas.jpg`)  
> **Plataforma objetivo:** React Native + TypeScript (`strict: true`, `0 any`) con Expo y soporte web responsive (`react-native-web`)  
> **Alcance de esta fase:** 3 pantallas públicas aisladas — **P01 · Página de inicio**, **P02 · Catálogo público** y **P02A · Detalle de producto · Vista pública**  
> **Viewports oficiales verificables:** `320px`, `390px`, `768px`, `1280px`, `1440px`  
> **Accesibilidad obligatoria:** W3C WCAG 2.2 Nivel AA en los 4 modos visuales (`light`, `dark`, `light+high-contrast`, `dark+high-contrast`), con contraste `>= 7:1` en modos de alto contraste.

---

## 1. Identidad Editorial, Dirección de Arte y Lista Negra

### 1.1 Personalidad visual de ZENVU
ZENVU proyecta una **estética editorial minimalista de estudio humano**: táctil, arquitectónica y serena.
- **Modo claro (`light`)**: lienzo base **piedra cálida / greige mineral** (`#DDD9D6`), deliberadamente un punto más profundo que las superficies elevadas (`#EFECE9` / cristal claro translúcido), logrando relieve por luz superior y filete limpio en lugar de sombras sucias.
- **Modo oscuro (`dark`)**: lienzo base **carbón neutro mate** (`#161615`), sin tintes azulados ni violáceos, sobre el que flotan superficies grafito (`#242522` / cristal oscuro translúcido) delimitadas por un filete estructural `1px` `rgba(255, 255, 255, 0.12)`.
- **Acento calibrado**: **verde lima oliva** (`#9CC722`) usado con disciplina quirúrgica para acciones primarias, badges de descuento, el botón central `Z` y señales activas. Nunca inunda fondos grandes ni se usa con texto blanco encima: **el texto o icono sobre `#9CC722` es obligatoriamente `#141510`**.
- **Sistema de marca**:
  - **Isotipo**: letra **Z** estilizada en `#9CC722` (en header) o en `#141510` dentro de círculo `#9CC722` (en el botón central del Bottom Dock).
  - **Wordmark**: `Z E N V U` en `Plus Jakarta Sans` Bold con tracking amplio (`+0.20em`), en `--text-primary`.
  - **Tagline**: `Crafted for few` debajo del wordmark, `Inter` Regular, mínimo `12px`, en `--text-secondary`.

### 1.2 Lista negra de diseño (estrictamente prohibido)
1. **Cero clichés visuales de IA**: prohibidos gradientes morados/cian, halos neón o `shadowColor` fosforescentes, glassmorphism estridente, manchas decorativas de fondo, fondos con malla arcoíris o tarjetas con doble borde. El único acabado translúcido permitido es el cristal esmerilado sobrio definido en la sección 2.
2. **Cero encabezados duplicados (`>= 768px`)**: en tablet y escritorio existe **exactamente 1 cabecera en una sola fila (`64px`)** y **1 solo buscador visible**. Jamás renderizar simultáneamente el topbar de escritorio y el header/buscador móvil ni duplicar el buscador dentro de P02 en `>= 768px`.
3. **Cero bloques de relleno**: prohibidos banners genéricos con métricas infladas ("+50.000 clientes felices"), párrafos de relleno redundantes o listas desplegadas de accesos rápidos/roles que empujen el contenido. Cualquier selector de demostración o cambio de vista vive en un control discreto que abre un popover/sheet en 1 clic.
4. **Cero mayúsculas sostenidas**: prohibido `textTransform: 'uppercase'` y textos escritos en MAYÚSCULAS SOSTENIDAS en títulos, botones, chips, badges, columnas, placeholders y tooltips. **Formato oración obligatorio en el 100% de la interfaz** (salvo las excepciones listadas en 3.4).
5. **Cero Dark Patterns (GDPR / DSA Art. 25)**: prohibidas urgencias falsas ("¡Última unidad!" inventada), contadores regresivos falsos, precios tachados ficticios, casillas premarcadas o jerarquías asimétricas engañosas en diálogos de confirmación o filtros.
6. **Cero botones muertos**: toda acción visible navega, abre un drawer/popover/sheet o actualiza estado real.

---

## 2. Sistema de Tokens W3C en 3 Capas y 4 Modos Visuales

Los tokens viven en TypeScript estricto (`src/theme/tokens.ts`), organizados en **3 capas** (`Primitivos -> Semánticos -> Componente`), sin archivos CSS sueltos. El tema responde a `useColorScheme()`, al toggle manual del header y al panel de accesibilidad (con persistencia local solo de preferencias no sensibles).

### 2.1 Capa 1 — Primitivos

#### Paleta cromática base
| Grupo | Token primitivo | Valor | Notas |
| :--- | :--- | :--- | :--- |
| **Piedra (Light)** | `stone.0` | `#FFFFFF` | Superficie pura en `light+high-contrast` |
| | `stone.50` | `#F4F2EF` | Controles sutiles sólidos |
| | `stone.75` | `#F2F0EC` | Canvas `light+high-contrast` |
| | `stone.100` | `#F0EDE9` | Dock sólido claro |
| | `stone.150` | `#EFECE9` | Superficie sólida clara |
| | `stone.300` | `#DDD9D6` | Canvas oficial claro |
| | `stone.500` | `#757370` | Borde interactivo claro |
| | `stone.600` | `#575551` | Texto secundario claro |
| | `stone.800` | `#2B2A27` | Texto secundario `light+high-contrast` |
| | `stone.900` | `#1B1B19` | Texto primario claro |
| **Carbón (Dark)** | `charcoal.950` | `#0B0B0A` | Canvas `dark+high-contrast` |
| | `charcoal.925` | `#111210` | Dock `dark+high-contrast` |
| | `charcoal.900` | `#141510` | Tinta sobre acento `#9CC722` / superficie `dark+high` |
| | `charcoal.875` | `#161615` | Canvas oficial oscuro |
| | `charcoal.850` | `#1C1E1B` | Sutil `dark+high-contrast` |
| | `charcoal.800` | `#222320` | Dock sólido oscuro |
| | `charcoal.775` | `#242522` | Superficie sólida oscura |
| | `charcoal.700` | `#2E302C` | Controles sutiles sólidos oscuros |
| | `charcoal.500` | `#666862` | Borde interactivo oscuro |
| | `charcoal.300` | `#A6A7A2` | Texto secundario oscuro |
| | `charcoal.200` | `#D4D6CE` | Borde `dark+high-contrast` |
| | `charcoal.150` | `#E2E3DE` | Texto secundario `dark+high-contrast` |
| | `charcoal.50` | `#F4F4F2` | Texto primario oscuro |
| **Lima oliva (Brand)** | `lime.900` | `#252E0D` | Soft accent `dark+high-contrast` |
| | `lime.850` | `#333C1D` | Soft accent sólido oscuro |
| | `lime.800` | `#344A00` | Texto acento `light+high-contrast` (`>= 8.7:1`) |
| | `lime.750` | `#3B5400` | Icono acento `light+high-contrast` (`>= 7.5:1`) |
| | `lime.700` | `#5C7B0E` | Texto acento oficial claro |
| | `lime.600` | `#84AC16` | Icono acento oficial claro |
| | `lime.500` | `#9CC722` | Acento primario ZENVU (CTA, badges, botón Z) |
| | `lime.450` | `#A4CF27` | Icono acento oficial oscuro |
| | `lime.400` | `#B1DD2C` | Texto acento oficial oscuro |
| | `lime.350` | `#B9E82E` | Acento primario `dark+high-contrast` |
| | `lime.300` | `#C9F73E` | Texto e icono acento `dark+high-contrast` |
| | `lime.150` | `#E3EAC8` | Soft accent sólido claro |
| | `lime.100` | `#E4F0B8` | Soft accent `light+high-contrast` |

#### Escala espacial, radios, blur y bordes
| Categoría | Tokens |
| :--- | :--- |
| **Espaciado (base `4`)** | `space.1 = 4`, `space.2 = 8`, `space.2_5 = 10`, `space.3 = 12`, `space.4 = 16`, `space.5 = 20`, `space.6 = 24`, `space.8 = 32`, `space.10 = 40` |
| **Radios oficiales** | `radius.sm = 10`, `radius.md = 12`, `radius.category = 16` (`rounded-2xl`), `radius.card = 20` (`rounded-[20px]`), `radius.hero = 22` (`rounded-[22px]`), `radius.pill = 9999` (`rounded-full`) |
| **Blur esmerilado** | `blur.surface = 12`, `blur.dock = 16`, `blur.none = 0` (obligatorio en transparencia reducida y alto contraste) |
| **Grosor de borde** | `border.standard = 1`, `border.highContrast = 2`, `border.focus = 2` |
| **Áreas táctiles** | `touch.min = 44`, `touch.inlineMin = 24` (solo enlaces secundarios inline con `hitSlop`) |

---

### 2.2 Capa 2 — Tokens Semánticos para los 4 Modos Visuales

> **Regla de degradación sólida (`reduceTransparency`):** cuando `AccessibilityInfo.isReduceTransparencyEnabled()` es `true` o el usuario activa *Transparencia reducida* en el panel rápido (o `prefers-reduced-transparency: reduce` en web), **todos los tokens translúcidos degradan automáticamente a su valor `Sólido` exacto y el blur pasa a `0`**.  
> **Regla de Alto Contraste (`light+high-contrast` y `dark+high-contrast`):** cero transparencias, cero `blur`, bordes estructurales elevados a **`2px` sólidos** y relación de contraste **`>= 7:1`** en todos los textos principales, secundarios, precios y estados.

| Token semántico | `dark` (Oficial v1.2) | `light` (Oficial v1.2) | `dark+high-contrast` (`>= 7:1`, borde `2px`) | `light+high-contrast` (`>= 7:1`, borde `2px`) | Uso y regla de contraste |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#161615` | `#DDD9D6` | `#0B0B0A` | `#F2F0EC` | Fondo base de pantalla |
| `--bg-surface` | `rgba(36, 37, 34, 0.80)`<br>Sólido: `#242522`<br>`blur(12)` | `rgba(247, 245, 243, 0.82)`<br>Sólido: `#EFECE9`<br>`blur(12)` | `#141513`<br>(sin blur) | `#FFFFFF`<br>(sin blur) | Tarjetas producto, categorías, hero, buscador, detalle |
| `--bg-dock` | `rgba(34, 35, 32, 0.78)`<br>Sólido: `#222320`<br>`blur(16)` | `rgba(246, 244, 241, 0.80)`<br>Sólido: `#F0EDE9`<br>`blur(16)` | `#111210`<br>(sin blur) | `#FFFFFF`<br>(sin blur) | Bottom Dock flotante y popovers/sheets flotantes |
| `--bg-subtle` | `rgba(46, 48, 44, 0.82)`<br>Sólido: `#2E302C` | `rgba(255, 255, 255, 0.72)`<br>Sólido: `#F4F2EF` | `#1C1E1B` | `#FFFFFF` | Botones circulares del header, bloque stock/legal, skeleton |
| `--bg-accent-soft` | `rgba(156, 199, 34, 0.22)`<br>Sólido: `#333C1D` | `rgba(156, 199, 34, 0.22)`<br>Sólido: `#E3EAC8` | `#252E0D` | `#E4F0B8` | Pill activo en dock, pill `Selección ZENVU`, chip activo |
| `--border-subtle` | `rgba(255, 255, 255, 0.12)` (`1px`) | `rgba(255, 255, 255, 0.75)` (`1px`)<br>Divisor: `rgba(27, 27, 25, 0.10)` | `#D4D6CE` (`2px`)<br>Divisor: `#D4D6CE` | `#1B1B19` (`2px`)<br>Divisor: `#1B1B19` | Borde estructural en tarjetas, buscador, dock y divisores |
| `--border-interactive` | `#666862` | `#757370` | `#FFFFFF` (`2px`) | `#000000` (`2px`) | Inputs enfocados, botones secundarios, controles (`>= 3:1`) |
| `--text-primary` | `#F4F4F2` | `#1B1B19` | `#FFFFFF` | `#000000` | Títulos, wordmark, nombres de producto (`>= 12:1`, HC `>= 18:1`) |
| `--text-secondary` | `#A6A7A2` | `#575551` | `#E2E3DE` | `#2B2A27` | Subtítulos, placeholders, conteos, precio tachado (`>= 4.5:1`, HC `>= 12:1`) |
| `--accent-bg` | `#9CC722` | `#9CC722` | `#B9E82E` | `#9CC722` | CTA primario, badge `-14%`, botón central `Z` e isotipo |
| `--accent-on-bg` | `#141510` | `#141510` | `#000000` | `#000000` | Texto e icono obligatorio encima de `--accent-bg` (`>= 9.3:1`, HC `>= 10.6:1`) |
| `--accent-text` | `#B1DD2C` | `#5C7B0E` | `#C9F73E` | `#344A00` | Precios destacados COP y enlaces `Ver todas` (`>= 4.5:1` sobre superficie, HC `>= 8.7:1`) |
| `--accent-icon` | `#A4CF27` | `#84AC16` | `#C9F73E` | `#3B5400` | Iconos categorías, estrellas, accesibilidad y dot activo |
| `--focus-ring` | `#B1DD2C` | `#5C7B0E` | `#FFFFFF` | `#000000` | Anillo de foco `2px solid` con `outlineOffset: 2` |
| `--status-success` | `#4ADE80`<br>bg: `#052E16` | `#166534`<br>bg: `#DCFCE7` | `#86EFAC`<br>bg: `#052E16`<br>borde: `2px #86EFAC` | `#0B4620`<br>bg: `#DCFCE7`<br>borde: `2px #0B4620` | `Disponible`, `Verificado`, estados aprobados |
| `--status-warning` | `#FACC15`<br>bg: `#422006` | `#854D0E`<br>bg: `#FEF9C3` | `#FDE047`<br>bg: `#2E1603`<br>borde: `2px #FDE047` | `#5C3400`<br>bg: `#FEF3C7`<br>borde: `2px #5C3400` | `OfflineBanner`, advertencias y plazos pendientes |
| `--status-danger` | `#F87171`<br>bg: `#450A0A` | `#991B1B`<br>bg: `#FEE2E2` | `#FCA5A5`<br>bg: `#3B0707`<br>borde: `2px #FCA5A5` | `#7F1D1D`<br>bg: `#FEE2E2`<br>borde: `2px #7F1D1D` | `ErrorState`, `Agotado`, errores de validación |

> **Nota de contraste crítica en `light` sobre `--bg-canvas` (`#DDD9D6`):** `--accent-text` (`#5C7B0E`) cumple `4.50:1` exacto sobre la superficie clara `#F7F5F3` de las tarjetas de producto. Cuando un enlace en `--accent-text` (como `Ver todas`) se apoya directamente sobre el lienzo `#DDD9D6`, usar peso `600` (SemiBold) o garantizar un tono de enlace sobre canvas `#496309` (`5.1:1` sobre `#DDD9D6`) si se ejecuta auditoría estricta `axe-core` AA sobre texto `14px` normal. **Recomendación de ingeniería:** definir el sub-token de componente `linkOnCanvas`: en `light` `#496309` (mismo matiz lima oliva oscuro, `5.1:1` sobre `#DDD9D6`), manteniendo `#5C7B0E` intacto para precios destacados sobre tarjeta (`--bg-surface`).

### 2.3 Capa 3 — Tokens de Componente y Elevación React Native

| Componente | Superficie | Borde | Radio | Elevación / Sombra (RN) |
| :--- | :--- | :--- | :--- | :--- |
| **Header Circular Button** | `--bg-subtle` | `1px --border-subtle` (`2px` HC) | `9999` | Light: `rgba(27,27,25,0.06)`, offset `(0,2)`, radius `6`, `elevation: 2`. Dark/HC: `elevation: 0` |
| **SearchBar Capsule** | `--bg-surface` (`blur 12`) | `1px --border-subtle` (`2px` HC); foco: `--border-interactive` | `9999` | Light: `rgba(27,27,25,0.05)`, offset `(0,4)`, radius `12`, `elevation: 2`. Dark/HC: `0` |
| **HeroBanner** | `--bg-surface` (`blur 12`) | `1px --border-subtle` (`2px` HC) | `22` | Light: `rgba(27,27,25,0.07)`, offset `(0,8)`, radius `20`, `elevation: 3`. Dark/HC: `0` |
| **CategoryTile** | `--bg-surface` (`blur 12`) | `1px --border-subtle` (`2px` HC) | `16` | Light: `rgba(27,27,25,0.04)`, offset `(0,3)`, radius `8`, `elevation: 1`. Dark/HC: `0` |
| **ProductCard** | `--bg-surface` (`blur 12`) | `1px --border-subtle` (`2px` HC) | `20` | Light: `rgba(27,27,25,0.06)`, offset `(0,6)`, radius `16`, `elevation: 2`. Dark/HC: `0` |
| **BottomDock** | `--bg-dock` (`blur 16`) | `1px --border-subtle` (`2px` HC) | `9999` | Light: `rgba(27,27,25,0.12)`, offset `(0,10)`, radius `24`, `elevation: 6`. Dark: `rgba(0,0,0,0.45)`, offset `(0,10)`, radius `24`, `elevation: 8`. HC: `0` |
| **LegalNoticeCard (P02A)** | `--bg-subtle` | `1px --border-subtle` (`2px` HC) | `16` | Sin sombra (separación por tono y filete) |
| **Popover / FilterSheet** | `--bg-dock` (`blur 16`) | `1px --border-subtle` (`2px` HC) | `20` (`24` sheet top) | Sombra media neutra en claro/oscuro; `0` en HC |

**Implementación del cristal esmerilado en React Native + Web:**
- En iOS/Android: usar `expo-blur` (`BlurView` con `intensity={24}` para `blur 12` y `intensity={36}` para `blur 16`, `tint={isDark ? 'dark' : 'light'}`) superpuesto con el `backgroundColor` translúcido correspondiente y `overflow: 'hidden'`.
- En Web (`Platform.OS === 'web'`): aplicar `backdropFilter: 'blur(12px)'` (superficies) o `'blur(16px)'` (dock) junto al `rgba(...)`.
- Si `reduceTransparency === true` o `highContrast === true`: **no montar `BlurView` ni `backdropFilter`** y renderizar `View` puro con el color **Sólido** exacto.

---

## 3. Tipografía, Escala Accesible y Reglas de Copy

### 3.1 Familias tipográficas
- **Títulos y cifras destacadas**: `Plus Jakarta Sans` (`SemiBold 600`, `Bold 700`).
  - Tracking negativo proporcional en títulos: **`letterSpacing = -0.025 * fontSize`** (ej. en `24px` -> `-0.6`).
  - `lineHeight`: `1.15x – 1.20x` del tamaño escalado.
- **UI, cuerpo, navegación y metadatos**: `Inter` (`Regular 400`, `Medium 500`, `SemiBold 600`).
  - `lineHeight`: `1.45x – 1.55x`.
- **Carga**: `@expo-google-fonts/plus-jakarta-sans` y `@expo-google-fonts/inter` (subconjunto `latin`, `font-display: swap` en web).

### 3.2 Números tabulares (`tabular-nums`) y localización Colombia (`es-CO`)
Aplicar `fontVariant: ['tabular-nums']` obligatoriamente en:
- Todos los precios en COP (`$ 4.199.000`, `$ 899.000`, `$ 189.900`) — formato: símbolo `$` + espacio duro `\u00A0` + separador de miles por punto, sin decimales `.00`.
- Badges de descuento (`-14%`, `-12%`).
- Calificaciones y conteos (`4.9`, `(227)`, `8 productos encontrados`).
- Stock (`12 unidades disponibles`), plazos legales (`5 días hábiles`, `15 días calendario`, `30 días calendario`) y rangos de filtro.

### 3.3 Escala tipográfica relativa (escalable hasta 200%)
En React Native, todo tamaño tipográfico se calcula mediante una función pura `scaleFont(baseSize, userFontScale)` donde `userFontScale ∈ [1.0, 1.25, 1.5, 1.75, 2.0]` (controlado desde el popover de accesibilidad y respetando `allowFontScaling` sin doble multiplicación descontrolada).

| Rol tipográfico | Familia y peso | Base (100%) | LineHeight | Tracking | Reglas de uso y truncado |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `wordmark` | Plus Jakarta Sans 700 | `16` (móvil) / `18` (desktop) | `1.15` | `+0.20em` | Siempre `Z E N V U`; tope de escala visual en header `1.25x` para proteger espacio del topbar |
| `tagline` | Inter 400 | `12` | `1.2` | `+0.06em` | `Crafted for few` (nunca `< 12`) |
| `heroTitle` | Plus Jakarta Sans 700 | `20` (320) / `22` (390) / `28` (1280) | `1.18` | `-0.025em` | 2 líneas ideales en hero (`<h1>` en P01) |
| `pageTitle` | Plus Jakarta Sans 700 | `22` (móvil) / `28` (desktop) | `1.18` | `-0.025em` | `<h1>` en P02 (`Catálogo público`) y P02A (nombre producto) |
| `sectionTitle` | Plus Jakarta Sans 700 | `17` (móvil) / `18` (desktop) | `1.22` | `-0.025em` | `<h2>` (`Categorías`, `Ofertas destacadas`) |
| `cardTitle` | Inter 600 | `14` (`0.875rem`) | `1.35` | `0` | Nombre de producto en tarjeta; máx. `2` líneas con `ellipsizeMode="tail"` |
| `body` | Inter 400 | `16` (`1rem`) | `1.50` | `0` | Descripción de producto, estados vacíos/error, textos legales |
| `bodyDense` | Inter 400 / 500 | `14` (`0.875rem`) | `1.45` | `0` | Subtítulo hero, avisos de invitado, controles de ordenamiento, enlaces |
| `input` | Inter 400 | **`>= 16`** (`1rem`) | `1.35` | `0` | Buscador y filtros (nunca `< 16` para impedir auto-zoom en iOS) |
| `priceHero` (P02A) | Plus Jakarta Sans 700 | `26` (móvil) / `30` (desktop) | `1.15` | `-0.025em` | `tabular-nums`, `--accent-text`, **jamás truncar** |
| `priceCard` | Plus Jakarta Sans 700 | `15` (320) / `16` (390+) | `1.20` | `-0.015em` | `tabular-nums`, `--accent-text`, **jamás truncar** |
| `priceStrike` | Inter 400 | `12` (`0.75rem`) | `1.30` | `0` | `tabular-nums`, `--text-secondary`, `line-through` |
| `micro` / `badge` / `category` | Inter 500 / 600 | **`>= 12`** (`0.75rem`) | `1.25` | `0` | Badges (`-14%`, `Disponible`), etiquetas de categoría, pills (`Selección ZENVU`) |

### 3.4 Regla estricta de formato oración (100% de la interfaz)
- Todo título, botón, chip, badge, pestaña, placeholder, enlace y tooltip se redacta en **formato oración**: solo la primera letra y nombres propios en mayúscula.
- **Únicas excepciones permitidas**: la marca `ZENVU` y siglas técnicas/legales estándar (`COP`, `IVA`, `NIT`, `RUT`, `RUES`, `SKU`, `INVIMA`, `PSE`, `OTP`, `PIN`, `PQRS`, `ARCO`, `KYC`, `3DS`, `PDF`, `JPG`, `PNG`, `WCAG`, `ID`).
- **Ejemplos obligatorios**:
  - Correcto: `Catálogo público`, `Ofertas destacadas`, `Ver todas`, `Selección ZENVU`, `Tecnología que va contigo`, `Detalle de producto`, `Disponible`, `Stock disponible`, `Iniciar sesión para comprar`, `Ordenar`, `Limpiar filtros`, `Reintentar`.
  - Prohibido: `CATÁLOGO PÚBLICO`, `INICIAR SESIÓN PARA COMPRAR`, `OFERTAS DESTACADAS`, `VER TODAS`, `DISPONIBLE`.

---

## 4. Arquitectura Responsive y Presupuesto de Viewport

### 4.1 Tabla maestra de breakpoints (`useWindowDimensions`)

| Breakpoint | Ancho (px) | Contenedor máx. | Padding lateral | Navegación | Columnas grilla productos | P01 Viewport / Scroll |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Compacto** | `320 – 359` | `100%` | `12` | Header móvil 3 zonas + Bottom Dock (P01/P02) | `2` cols (`1` col solo si `fontScale >= 1.5`) | Scroll vertical natural; `0px` scroll horizontal |
| **Móvil** | `360 – 767` (ref `390`) | `100%` | `16` | Header móvil 3 zonas + Bottom Dock (P01/P02) | `2` cols (`gap: 12`) | Scroll vertical natural con `paddingBottom: 104` para despejar dock |
| **Tablet** | `768 – 1023` (ref `768`) | `100%` | `24` | **Header único 1 fila (`64px`)**, sin Bottom Dock | `3` cols (`gap: 16`) | Scroll vertical limpio; P02A en 2 cols asimétricas |
| **Escritorio** | `1024 – 1439` (ref `1280`) | `1240` centrado | `28` | **Header único 1 fila (`64px`)**, sin Bottom Dock | `4` cols (`gap: 16`) | **P01 encaja en `100dvh` (`1280×800`) sin scroll innecesario** |
| **Escritorio amplio** | `>= 1440` (ref `1440`) | `1320` centrado | `32` | **Header único 1 fila (`64px`)**, sin Bottom Dock | `4` cols (`gap: 20`) | **P01 encaja en `100dvh` (`1440×900`) sin scroll innecesario** |

### 4.2 Reglas inviolables de layout
- **Zero Overflow Horizontal**: `0px` de desplazamiento horizontal en `320`, `390`, `768`, `1280` y `1440px`. Todo contenedor flexible usa `minWidth: 0` y `flexShrink: 1`; los precios y botones usan `flexShrink: 0` para no cortarse jamás.
- **Presupuesto `100dvh` de P01 en escritorio (`1280×800` y `1440×900`)**:
  - Altura total disponible en `1280×800` = `800px`:
    - Header único: `64px`
    - Separación superior + inferior: `16px + 16px = 32px`
    - Hero compacto horizontal: `216px` (`244px` en `900px`)
    - Fila de 5 categorías (título + 5 tarjetas compactas en 1 fila): `124px`
    - Ofertas destacadas (título + 1 fila de 4 tarjetas con imagen `aspectRatio: 16/10`): `312px` (`340px` en `900px`)
    - Espaciado entre bloques (`2 × 18px`): `36px`
    - **Total: `784px <= 800px`** (`scrollHeight <= innerHeight + 4`). Solo degrada a scroll vertical natural si `userFontScale > 1.25` o la altura de ventana es `< 760px`.

---

## 5. Anatomía Pixel-Precisa de Componentes Oficiales

### 5.1 Header móvil (`< 768px`) vs Header único de escritorio (`>= 768px`)

#### A) Header móvil (P01 y P02 en `< 768px`)
```text
+-------------------------------------------------------------------+
|  ( ≡ )               [Z] Z E N V U               ( ☀/☾ )  ( ♿ )  |
|                      Crafted for few                              |
+-------------------------------------------------------------------+
```
- **Altura**: `60px` bajo `safe-area-inset-top`, padding horizontal `16px` (`12px` en `320px`).
- **Zona izquierda**: botón circular `44×44` (`rounded-full`, `--bg-subtle`, borde `1px --border-subtle`), icono hamburguesa `20px` en `--text-primary`. Abre Drawer lateral accesible con enlaces reales (`Inicio`, `Catálogo público`, categorías y acceso rápido).
- **Zona central**: marca centrada en bloque vertical (`alignItems: 'center'`), pulsable para volver a Inicio:
  - Fila superior: isotipo `Z` vectorial (`22×22`, `#9CC722`) + gap `8px` + wordmark `Z E N V U` (`16px` en `390px`, `14px` en `320px`, `tracking: +0.20em`, `--text-primary`).
  - Fila inferior: `Crafted for few` (`12px`, `--text-secondary`, `marginTop: 2`).
- **Zona derecha**: 2 botones circulares `44×44` con `gap: 8px` (`6px` en `320px`):
  1. Cambio de tema: icono Sol (en `light`) / Luna (en `dark`) en `--text-primary`, `accessibilityLabel="Cambiar a modo oscuro"` / `"Cambiar a modo claro"`.
  2. Panel rápido de accesibilidad: icono humano universal en **`--accent-icon`** (`#84AC16` claro / `#A4CF27` oscuro), `accessibilityLabel="Opciones de accesibilidad"`.
- **En `320px`**: reducir `gap` derecho a `6px` y tracking del wordmark a `+0.14em` para que los 3 bloques convivan con mínimo `8px` de aire libre y `0px` de colisión.

#### B) Header único de tablet y escritorio (`>= 768px`, todas las pantallas)
```text
+-----------------------------------------------------------------------------------+
| [Z] Z E N V U   |  Inicio  Catálogo  |  ( 🔍 Buscar productos...   | 🎛 )  | ☀  ♿ |
+-----------------------------------------------------------------------------------+
```
- **Altura fija**: `64px` (`h-16`), 1 sola fila, `position: 'sticky'` en web (`top: 0`, `zIndex: 40`), superficie `--bg-dock` con `blur(16)` y borde inferior `1px --border-subtle`.
- **Izquierda**: isotipo `Z` (`24×24`) + `Z E N V U` (en `>= 1024px` se acompaña de `Crafted for few` sutil en línea inferior de `12px`).
- **Navegación primaria directa**: `Inicio`, `Catálogo` (en `768–1023px` compacto; pestaña activa con fondo `--bg-accent-soft` y texto `--text-primary` / `--accent-text`, área táctil `>= 44px`).
- **Centro (único buscador visible en `>= 768px`)**: cápsula `height: 44px`, `flex: 1`, `maxWidth: 460px`, con lupa izquierda, input `>= 16px`, divisor vertical `1px` y botón de filtros integrado. Controla tanto la búsqueda desde P01 (redirigiendo a P02) como el filtrado en vivo en P02.
- **Derecha**: botones circulares `44×44` de tema y accesibilidad (más acceso discreto de navegación/perfil si aplica, nunca duplicando buscador ni creando segunda fila).

### 5.2 Buscador principal en cápsula (`< 768px`)
- **Forma**: cápsula completa (`borderRadius: 9999`), altura `48px`, superficie `--bg-surface` (`blur 12`), borde `1px --border-subtle` (`2px --border-interactive` al enfocar).
- **Anatomía horizontal**:
  - Padding izquierdo `16px`, icono lupa `20px` (`--text-secondary`), gap `10px`.
  - `TextInput` con `flex: 1`, `minWidth: 0`, `fontSize: 16` (nunca inferior), placeholder `Buscar productos...` en `--text-secondary`, texto en `--text-primary`, `returnKeyType="search"`. Si hay texto escrito, muestra botón circular discreto `Limpiar búsqueda` (`28×28` visual, `44×44` táctil).
  - Divisor vertical `width: 1`, `height: 22`, color divisor (`rgba(27,27,25,0.10)` claro / `rgba(255,255,255,0.12)` oscuro).
  - Botón de filtros a la derecha: área táctil `48×48`, icono sliders horizontales `20px` en `--text-primary`; si existen filtros activos, muestra un punto indicador `8×8` en `--accent-bg` con borde del color de superficie y `accessibilityHint` con el conteo activo.

### 5.3 Banner editorial (Hero) de P01
- **Contenedor**: tarjeta `borderRadius: 22`, superficie `--bg-surface`, borde `1px --border-subtle`, `overflow: 'hidden'`.
- **Composición asimétrica**:
  - **Móvil (`320–767px`)**: altura `~188–204px` (fluida si `fontScale > 1.25`), columna izquierda `58%` (padding `16px`), columna derecha `42%` con imagen editorial edge-to-edge.
  - **Escritorio (`1280×800` / `1440×900`)**: altura `216–244px`, columna izquierda `52%` (padding `24–28px`), columna derecha `48%` con composición de producto sobre pedestal mineral integrado sin cortes duros.
- **Columna izquierda (de arriba abajo)**:
  1. **Pill editorial**: fondo `--bg-accent-soft`, `borderRadius: 9999`, padding `4px 10px`, icono destello (`13px`, `--accent-icon`) + texto `Selección ZENVU` (`12px`, `Inter` 600, `--text-primary` en claro / `#F4F4F2` en oscuro).
  2. **Titular** (`<h1>` de P01): 2 líneas concisas en `Plus Jakarta Sans` 700, `-0.025em` tracking, `--text-primary` (Slide 1: `Tecnología que va contigo`; Slide 2: `Diseño esencial para trabajar`; Slide 3: `Audio preciso en cada detalle`).
  3. **Subtítulo**: máx. 2–3 líneas en `Inter` 400 (`13–14px`), `--text-secondary` (ej. `Hasta 14% de descuento en productos seleccionados con envío rápido.`).
  4. **CTA pill**: `Ver →`, fondo `--accent-bg` (`#9CC722`), texto e icono flecha en **`#141510`**, altura `40px` visual con área táctil `44px` (`paddingHorizontal: 18px`, `borderRadius: 9999`, `Inter` 600, `14px`).
- **Columna derecha + legibilidad**:
  - Imagen fotográfica o ilustración limpia de producto sobre pedestal mineral integrada edge-to-edge (`resizeMode="cover"` en contenedor `overflow: 'hidden'`).
  - Degradado neutro suave desde el borde izquierdo de la foto hacia transparente (usando el tono de `--bg-surface`) solo donde sea necesario para garantizar contraste `>= 4.5:1` bajo el texto.
- **3 slides manuales (SIN auto-rotación)**:
  - Prohibido `setInterval` o cambio automático (cumple WCAG 2.2.2 y criterio editorial anti-ruido).
  - Indicadores en la esquina inferior derecha (`bottom: 12, right: 14`): 3 puntos interactivos (activo `10px` o pill `18×7` en `--accent-icon`, inactivos `7×7` en `--text-secondary` al 40%).
  - En tablet/escritorio y accesibilidad por teclado: botones discretos `Slide anterior` / `Slide siguiente` (`36×36` visual con área `44×44`, visibles al hover/focus o junto a los puntos) con `accessibilityLabel="Diapositiva 1 de 3"`.

### 5.4 Fila de Categorías (P01)
- **Cabecera**: `Categorías` (`<h2>`, `17–18px`, `Plus Jakarta Sans` 700, `--text-primary`) a la izquierda; botón/enlace `Ver todas` (`14px`, `Inter` 600, `--accent-text` / `linkOnCanvas`, área táctil `>= 44px` en alto) a la derecha.
- **5 accesos oficiales de P01** (fieles al prototipo `p01 zenvu y todas.jpg`):
  1. `Wearables` (icono smartwatch/dispositivo móvil compacto) -> filtra en P02 hacia `Smartphones` / `Uso cotidiano`
  2. `Laptops` (icono portátil) -> filtra `Laptops`
  3. `Gaming` (icono mando) -> filtra `Laptops` / destacados gaming
  4. `Audio` (icono audífonos) -> filtra `Accesorios`
  5. `Accesorios` (icono reloj/accesorio) -> filtra `Accesorios`
  *(Nota de arquitectura: cada acceso emite su identificador limpio en `onSelectCategory(categoryId)` para que P01 siga siendo independiente y luego conecte sin fricción con los filtros de P02).*
- **Geometría de cada tarjeta**:
  - Radio `16px` (`rounded-2xl`), superficie `--bg-surface`, borde `1px --border-subtle`, padding vertical `12px`, horizontal `6px`, altura mínima `78px`.
  - Icono lineal limpio `22–24px` centrado arriba en **`--accent-icon`**.
  - Etiqueta debajo en formato oración (`12px`, `Inter` 500, `--text-primary`, centrado, `numberOfLines={1}`).
- **Comportamiento responsive**:
  - `390px+`: 5 columnas iguales (`flex: 1`, `gap: 8px` móvil / `12px` tablet / `16px` desktop).
  - `320px` (o cuando `fontScale >= 1.5`): `ScrollView horizontal` contenido con `showsHorizontalScrollIndicator={false}` y ancho mínimo `68px` por tarjeta para que ninguna palabra se recorte ni genere overflow del viewport.

### 5.5 Tarjeta de Producto (`ProductCard` — compartida entre P01 y P02)
```text
+-------------------------------+
| [-14%]                    (♡) |  <- top: 10, left/right: 10
|                               |
|       [ Foto limpia del       |  <- aspectRatio 4/3 (16/10 P01 desktop)
|         producto centrada ]   |     resizeMode="contain", sin caja gris
|                               |
+-------------------------------+
| Laptop Gaming Z15             |  <- Inter 600, 14px, máx 2 líneas
| ★ 4.9 (227)                   |  <- estrella --accent-icon, tabular-nums
| $ 4.899.000                   |  <- tachado 12px --text-secondary
| $ 4.199.000                   |  <- 16px Bold --accent-text, tabular-nums
+-------------------------------+
```
- **Contenedor**: radio `20px`, superficie `--bg-surface`, borde `1px --border-subtle` (`2px` HC), `overflow: 'hidden'`. Toda la tarjeta es pulsable (`accessibilityRole="button"`) hacia P02A, excepto el botón de favorito que detiene la propagación.
- **Zona superior de imagen**:
  - Relación consistente: `aspectRatio: 4 / 3` en móvil/tablet y P02; `aspectRatio: 16 / 10` en P01 escritorio para respetar `100dvh`.
  - Encuadre limpio con `SafeImage`: padding interno `12px` y `resizeMode="contain"` directamente sobre `--bg-surface` — **cero recuadros grises internos disonantes**. Si una foto es editorial/escenario completo, usar `resizeMode="cover"` edge-to-edge con `overflow: 'hidden'`.
  - **Badge descuento** (opcional si `discountPercent > 0`): `position: 'absolute', top: 10, left: 10`, pill `rounded-full`, padding `4px 9px`, fondo `--accent-bg`, texto **`#141510`**, `12px`, `Inter` 700, `tabular-nums` (ej. `-14%`).
  - **Botón favorito**: `position: 'absolute', top: 2, right: 2`, contenedor transparente `44×44` centrado (icono corazón outline `20px` posicionado visualmente a `10px` del borde). **Sin caja pesada ni círculo opaco detrás**. Color `--text-primary` inactivo; corazón relleno en `--accent-icon` cuando está activo (`accessibilityState={{ selected: isFavorite }}`).
- **Zona inferior de datos**:
  - Padding `12px` horizontal, `12px` inferior, `4px` superior, `gap: 4px`.
  - **Nombre**: `Inter` 600, `14px`, `--text-primary`, `numberOfLines={2}`, formato oración.
  - **Rating**: fila horizontal (`alignItems: 'center', gap: 4`), estrella sólida `13px` en `--accent-icon` + número `4.9` (`12px`, `Inter` 600, `--text-primary`, `tabular-nums`) + conteo `(227)` (`12px`, `--text-secondary`, `tabular-nums`).
  - **Precio anterior** (si hay descuento): `$ 4.899.000`, `12px`, `--text-secondary`, tachado, `tabular-nums`.
  - **Precio actual**: `$ 4.199.000`, `16px` (`15px` en `320px`), `Plus Jakarta Sans` 700, `--accent-text`, `tabular-nums`, `numberOfLines={1}` sin recortarse.

### 5.6 Bottom Dock Flotante (`< 768px`, solo P01 y P02)
```text
   ╭─────────────────────────────────────────────────────────╮
   │  ╭──────────────╮                                       │
   │  │ ⌂  Inicio    │    ⊞        ( Z )       🛍       👤   │
   │  ╰──────────────╯                                       │
   ╰─────────────────────────────────────────────────────────╯
```
- **Visibilidad estricta**: renderizar **únicamente** en `< 768px` en P01 y P02. **Oculto en `>= 768px`** y **oculto en P02A** (en cualquier ancho).
- **Posicionamiento**: `position: 'absolute'`, `left: 16, right: 16` (`12` en `320px`), `bottom: Math.max(12, insets.bottom)`. Las vistas P01 y P02 en `< 768px` añaden `paddingBottom: 96 + insets.bottom` (y `scroll-padding-bottom: 104px` en web) para que ningún producto ni elemento enfocado quede tapado.
- **Geometría**: altura `64px`, `borderRadius: 9999`, superficie `--bg-dock` (`blur 16`, sólido en HC/transparencia reducida), borde `1px --border-subtle` (`2px` HC), padding horizontal `8px`, `flexDirection: 'row'`, `alignItems: 'center'`, `justifyContent: 'space-between'`.
- **5 posiciones exactas**:
  1. **`Inicio`**: icono casa (`20px`). Cuando está activo (P01), envuelto en pill `rounded-full` con fondo `--bg-accent-soft`, altura `44px`, padding horizontal `14px`, mostrando icono + etiqueta `Inicio` (`13px`, `Inter` 600, `--text-primary` en claro / `--accent-text` en oscuro; en HC borde `2px`). Inactivo: botón `44×44` solo icono `--text-primary` con `accessibilityLabel="Inicio"`.
  2. **`Categorías`**: icono cuadrícula `2×2` (`20px`). Cuando está activo (P02), adopta el mismo pill `--bg-accent-soft` con etiqueta `Catálogo` o `Categorías` (`Categorías` en `390px`, `Catálogo` o compacto si `320px` para cero compresión).
  3. **Botón central `Z`**: círculo `48×48` (`50×50` en `390px+`), fondo `--accent-bg` (`#9CC722`), isotipo `Z` en **`#141510`** (`22×22`), mayor jerarquía visual central, `accessibilityLabel="Explorar catálogo ZENVU"`. En HC añade borde `2px solid --border-interactive`.
  4. **`Bolsa`**: icono bolsa de compras (`20px`), área táctil `44×44`. Si existe conteo `> 0`, mini badge circular `18×18` en `--accent-bg` + `#141510`.
  5. **`Perfil`**: icono usuario (`20px`), área táctil `44×44`.

---

## 6. Especificación por Pantalla (P01, P02, P02A)

### 6.1 P01 · Página de inicio (`src/screens/p01-home/`)
- **Objetivo editorial**: puerta de entrada sobria y aspiracional fiel al prototipo oficial Light & Dark, sin saturación ni scroll innecesario en escritorio.
- **Orden de bloques en `< 768px` (scroll vertical natural)**:
  1. Header móvil 3 zonas (`≡` · `Z ZENVU / Crafted for few` · `Tema` + `Accesibilidad`)
  2. `OfflineBanner` (solo cuando `isOffline === true`)
  3. Buscador principal en cápsula (`48px`) con filtro
  4. Hero banner editorial (`22px` radio, 3 slides manuales, sin auto-rotación)
  5. Fila de `Categorías` (`Ver todas` + 5 tarjetas `16px` radio)
  6. `Ofertas destacadas (N)` (`Ver todas` + grilla 2 columnas de `ProductCard`)
  7. Bottom Dock flotante de 5 posiciones (`Inicio` activo en pill)
- **Orden de bloques en `>= 768px` (encaje limpio en `100dvh` en `1280×800` y `1440×900`)**:
  1. Header único 1 fila (`64px`) con buscador integrado
  2. `OfflineBanner` (si aplica)
  3. Hero horizontal compacto (`216–244px`)
  4. Fila de `Categorías` (5 tarjetas en 1 fila de ancho completo, altura compacta `74px`)
  5. `Ofertas destacadas (N)` (grilla 3 cols en `768px`, **4 cols en 1 fila** en `1280/1440px` mostrando los 4 productos destacados más relevantes, con enlace `Ver todas` hacia P02 para ver los 8 completos sin romper `100dvh`).

### 6.2 P02 · Catálogo público (`src/screens/p02-catalog/`)
- **Objetivo funcional**: exploración rápida, filtrable y sin fricción del catálogo público con feedback inmediato y cero encabezados/buscadores duplicados.
- **Estructura responsive**:
  - **En `< 768px`**:
    1. Header móvil 3 zonas (idéntico al sistema).
    2. `OfflineBanner` (si aplica).
    3. Cabecera de vista: título `<h1>` en formato oración **`Catálogo público`** (`22px`, `Plus Jakarta Sans` 700).
    4. Buscador principal en cápsula (`48px`) con botón de filtros avanzados.
    5. Fila de chips de categoría (scroll horizontal interno con `paddingHorizontal` igual al contenedor y `gap: 8px`).
    6. Barra de resultados y ordenamiento: izquierda `X productos encontrados` (`14px`, `--text-secondary`, `tabular-nums`, `accessibilityLiveRegion="polite"`); derecha botón `Ordenar` (`height: 44px`, superficie `--bg-surface`, borde `1px --border-subtle`, radio `12px`, icono orden + etiqueta `Ordenar` + chevron).
    7. Grilla de productos (`2` columnas, `gap: 12px`; `1` columna en `320px` si `fontScale >= 1.5`).
    8. Bottom Dock flotante (`Categorías` activo en pill).
  - **En `>= 768px`**:
    1. **Header único de 1 fila (`64px`)** cuyo buscador integrado controla directamente la búsqueda de P02 (cero segundo buscador debajo del título).
    2. `OfflineBanner` (si aplica).
    3. Fila superior del catálogo: izquierda `<h1>` **`Catálogo público`** + subtítulo sutil o conteo `X productos encontrados`; derecha botón `Filtros` (con badge si hay filtros activos) + control `Ordenar`.
    4. Fila de chips de categoría en horizontal (`flexWrap: 'wrap'`, `gap: 10px`).
    5. Grilla adaptativa: `3` columnas (`768–1023px`), `4` columnas (`>= 1024px`). Sin Bottom Dock.
- **Chips de categoría obligatorios en P02** (en formato oración exacto):
  - `Todos` · `Laptops` · `Smartphones` · `Accesorios` · `Uso cotidiano`
  - Geometría del chip: `minHeight: 44` (visual `38px` centrado en hitbox `44px` o directamente `40–44px`), `paddingHorizontal: 16`, `borderRadius: 9999`.
  - Inactivo: `--bg-surface`, borde `1px --border-subtle`, texto `--text-primary` (`14px`, `Inter` 500).
  - Activo: `--bg-accent-soft`, borde `1.5px --accent-icon`, icono check sutil (`14px`, `--accent-icon`) + texto `--text-primary` (`Inter` 600). En alto contraste: fondo `--accent-bg`, texto `--accent-on-bg`, borde `2px --border-interactive`.
- **Control `Ordenar` (popover / bottom sheet)**:
  - Opciones en formato oración: `Destacados`, `Menor precio`, `Mayor precio`, `Mejor calificación`.
  - Opción activa con icono check + `accessibilityState={{ selected: true }}`.
- **Modal / Bottom Sheet de filtros avanzados**:
  - Se abre desde el botón de filtros del buscador (y botón `Filtros` en desktop).
  - Contiene: Categoría, Rango de precio en COP (`Todos`, `Hasta $ 500.000`, `$ 500.000 a $ 2.000.000`, `Más de $ 2.000.000`), interruptor `Solo ofertas con descuento`, interruptor `Solo productos disponibles`.
  - Pie con dos botones de igual accesibilidad (`44px+`): secundario `Limpiar filtros` (`--bg-subtle` + borde `--border-interactive`) y primario `Aplicar filtros` (`--accent-bg` + `#141510`).
  - Chips de filtros activos removibles encima de la grilla (si hay filtros distintos de `Todos`) con botón `Limpiar todo`.

### 6.3 P02A · Detalle de producto · Vista pública (`src/screens/p02a-product-detail/`)
- **Objetivo**: ficha transparente, confiable y 100% conforme a Ley 1480 de 2011 y Ley 2439 de 2024 para usuarios visitantes no autenticados.
- **Regla de navegación**: **NO renderizar Bottom Dock** en ningún breakpoint.
- **Barra superior**:
  - **`< 768px`**: barra contextual limpia de `60px` bajo `safe-area-inset-top`: izquierda botón circular `44×44` (`←`, `accessibilityLabel="Volver al catálogo"`) + título `Detalle de producto` (`17px`, `Plus Jakarta Sans` 600, `--text-primary`, truncado seguro); derecha botones circulares `44×44` de tema y accesibilidad.
  - **`>= 768px`**: Header único de 1 fila (`64px`) + barra de retorno discreta `← Volver al catálogo` (`minHeight: 44`, `Inter` 500, `--text-secondary`, hover `--text-primary`) + etiqueta contextual `Detalle de producto`.
- **Layout responsive**:
  - **`< 768px` (vertical en 1 columna)**:
    1. Contenedor de galería protagonista (`borderRadius: 22`, `--bg-surface`, borde `1px --border-subtle`, `aspectRatio: 4/3`, imagen limpia `contain` con padding `20px`, badge descuento `top: 14, left: 14` y botón favorito `44×44` `top: 6, right: 6`; si hay múltiples vistas, selector manual de miniaturas debajo, sin auto-rotación).
    2. Tarjeta de información completa (`borderRadius: 22`, `--bg-surface`, borde `1px --border-subtle`, padding `18–20px`, `gap: 16px`).
  - **`>= 768px` (2 columnas asimétricas, `gap: 28px`)**:
    - **Columna izquierda (`56%`)**: galería protagonista limpia (`aspectRatio: 4/3`, `borderRadius: 24`) + tira de miniaturas manuales si aplica + bloque de especificaciones clave si existe.
    - **Columna derecha (`44%`, `position: 'sticky'`, `top: 84` en web)**: tarjeta de información completa con precio, stock, cumplimiento legal Ley 1480/2439, aviso de invitado y CTA principal siempre a mano.
- **Anatomía exacta de la Tarjeta de Información (de arriba abajo)**:
  1. **Fila de categoría y estado**:
     - Izquierda: subtítulo `{Categoría} · Vista pública` (`13px`, `Inter` 500, `--text-secondary`, ej. `Laptops · Vista pública`).
     - Derecha: badge **`Disponible`** (pill `rounded-full`, padding `4px 10px`, fondo `--status-success` bg, texto `--status-success` + icono check `14px`, nunca solo color; si `stock === 0`, badge `Agotado` en `--status-danger`).
  2. **Título del producto (`<h1>`)**: `Plus Jakarta Sans` 700, `22px` móvil / `26px` desktop, `-0.025em`, `--text-primary`, formato oración (sin límite agresivo de líneas para nunca cortar el nombre del equipo).
  3. **Calificación**: estrella `--accent-icon` + `4.9` (`tabular-nums`, `Inter` 600) + `(227 reseñas)` (`--text-secondary`, `tabular-nums`).
  4. **Bloque de precio en COP**:
     - Fila principal: precio actual (`$ 4.199.000`, `26–30px`, `Plus Jakarta Sans` 700, `--accent-text`, `tabular-nums`) + precio tachado (`$ 4.899.000`, `14px`, `--text-secondary`) + badge `-14%` si aplica.
     - Nota de transparencia (Ley 1480): `Precio total en COP · IVA incluido. El valor del envío se informa antes de pagar.` (`13px`, `--text-secondary`).
  5. **Descripción**: párrafo limpio en español natural (`15–16px`, `Inter` 400, `lineHeight: 1.55`, `--text-primary`).
  6. **Bloque `Stock disponible`**:
     - Contenedor horizontal (`--bg-subtle`, borde `1px --border-subtle`, radio `14px`, padding `12px 14px`).
     - Icono paquete (`18px`, `--accent-icon`) + etiqueta **`Stock disponible`** (`14px`, `Inter` 600, `--text-primary`) a la izquierda; cantidad exacta a la derecha (`12 unidades`, `14px`, `Inter` 600, `--text-primary`, `tabular-nums`). Cero textos de presión artificial.
  7. **Bloque legal obligatorio — Ley 1480 de 2011 y Ley 2439 de 2024**:
     - Contenedor estructurado (`--bg-subtle`, borde `1px --border-subtle`, radio `16px`, padding `14px`, `gap: 12px`).
     - Encabezado sutil del bloque: `Información comercial y garantías` (`13px`, `Inter` 600, `--text-secondary`).
     - **Fila 1 — Vendedor verificado**: icono tienda/escudo + nombre comercial y ciudad (ej. `TecnoAndes S.A.S. · Bogotá D. C.`) + pill compacto `Verificado` (icono check + `--status-success`).
     - **Fila 2 — Plazo máximo de entrega**: icono envío/reloj + etiqueta `Plazo máximo de entrega` + valor claro (ej. `Hasta 5 días hábiles · Máximo legal 30 días calendario`).
     - **Fila 3 — Derecho de retracto**: icono devolución + etiqueta `Derecho de retracto` + texto claro: `Tienes 5 días hábiles desde la entrega para ejercer el retracto, con reembolso en máximo 15 días calendario previa devolución física del producto.` *(Si `isCustomized === true`, mostrar etiqueta visible `Producto personalizado`, `tiempoPreparacion` y excepción Art. 47 numeral 3 antes de comprar).*
  8. **Aviso de invitado**:
     - Callout compacto (`borderRadius: 14`, fondo `--bg-accent-soft`, borde `1px --border-subtle` / `2px` HC, padding `12px 14px`, icono candado/info `18px` en `--accent-icon`).
     - Texto exacto: **`Para comprar o reservar este producto debes iniciar sesión.`** (`14px`, `Inter` 500, `--text-primary`).
  9. **Botón CTA principal**:
     - Ancho `100%`, altura `52px` (`>= 44px`), `borderRadius: 9999`, fondo `--accent-bg` (`#9CC722`), texto **`#141510`**, `Inter` 600, `16px`.
     - Etiqueta exacta en formato oración: **`Iniciar sesión para comprar`** (NUNCA mayúsculas sostenidas).
     - Si el producto está agotado (`stock === 0`): botón deshabilitado accesible con texto `Producto sin stock disponible` (contraste garantizado y explicación clara).

---

## 7. Microinteracciones, Motion y Accesibilidad (emil-design-eng + WCAG 2.2 AA+)

### 7.1 Filosofía y física del movimiento
El motion de ZENVU es **rápido, mecánicamente limpio y acelerado por GPU**: solo anima `transform` (`scale`, `translateY`, `translateX`) y `opacity`. Cero rebotes caricaturescos, cero parallax mareante, cero animaciones perpetuas decorativas.

| Interacción | Propiedad GPU | Duración / Física | Curva | Comportamiento con `reduceMotion` |
| :--- | :--- | :--- | :--- | :--- |
| **Press en botones / CTA / ProductCard** | `scale(1 -> 0.98)`, `opacity(1 -> 0.92)` | `120ms` in / `160ms` out | `ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`) | Sin `scale`; cambio discreto de opacidad (`0.88`, `0ms`) |
| **Press en botones circulares / botón Z** | `scale(1 -> 0.95)` | Spring (`damping: 22, stiffness: 360, mass: 0.8`) | Spring amortiguado | Sin `scale`; opacidad `0.85` instantánea |
| **Hover tarjeta / chip (web)** | `translateY(-2px)` + color borde | `160ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Sin `translateY`; solo cambio de borde/color |
| **Cambio de slide en Hero (manual)** | `opacity(0 -> 1)` + `translateX(10px -> 0)` | `200ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | Cambio directo sin desplazamiento (`<= 80ms` fade) |
| **Apertura Popover accesibilidad / Ordenar** | `opacity(0 -> 1)` + `scale(0.96 -> 1)` + `translateY(-4px -> 0)` | `180ms` entrada / `140ms` salida | `ease-out` / `ease-in` | Aparición directa (`opacity` `60ms`) |
| **Apertura Drawer / Bottom Sheet filtros** | `translateY` o `translateX` + backdrop `opacity` | `220ms` entrada / `170ms` salida | `cubic-bezier(0.16, 1, 0.3, 1)` | Aparición directa sin barrido |
| **Toggle favorito (corazón)** | `scale(1 -> 1.16 -> 1)` | `200ms` | Spring ligero | Cambio instantáneo de icono relleno |
| **Skeleton de carga** | `opacity(0.45 <-> 0.85)` | `1200ms` ciclo suave | `ease-in-out` | Estático en `opacity: 0.65` (sin pulso) |

### 7.2 Foco visible, teclado y áreas táctiles
- **Anillo de foco obligatorio (WCAG 2.4.7, 2.4.11, 2.4.13)**: todo elemento interactivo en foco de teclado muestra `outlineWidth: 2`, `outlineStyle: 'solid'`, `outlineColor: theme.colors.focusRing`, `outlineOffset: 2` (web) y borde/halo de foco equivalente en navegación por teclado nativo. Jamás suprimir el foco sin reemplazo AA.
- **Áreas táctiles (WCAG 2.5.8)**: todo control principal `>= 44×44px`; enlaces inline secundarios (`Ver todas`) `>= 24×24px` visual con `hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}` para alcanzar `>= 44px` de área efectiva.
- **Landmarks y semántica**: un único `<h1>` por vista, jerarquía `<h1> -> <h2> -> <h3>` sin saltos, enlace `Saltar al contenido principal` (visible al enfocar con `Tab` en web), landmarks `<header>`, `<nav>`, `<main id="main-content">` y `<title>` único por pantalla.

### 7.3 Popover de accesibilidad en 1 clic
Disparado por el botón circular derecho del header (`♿` en `--accent-icon`), con `role="dialog"`, `aria-modal="true"`, cierre con `Escape` y clic exterior, y retorno automático del foco al botón disparador.

| Control | Opciones | Efecto inmediato |
| :--- | :--- | :--- |
| **Alto contraste** | Switch (`Activado` / `Desactivado`) | Cambia a `light+high-contrast` o `dark+high-contrast`, bordes `2px`, `>= 7:1`, cero blur |
| **Tamaño de texto** | Selector segmentado (`100%`, `125%`, `150%`, `200%`) | Aplica `userFontScale` en toda la app sin cortar precios ni botones |
| **Transparencia reducida** | Switch (`Activado` / `Desactivado`) | Degrada todas las superficies translúcidas a sus hex sólidos y apaga `blur` |
| **Movimiento reducido** | Switch (`Activado` / `Desactivado`) | Sincroniza con `reduceMotion` del SO y apaga springs/traslaciones/pulsos |
| **Restablecer** | Botón secundario `Restablecer preferencias` | Devuelve los 4 ajustes a los valores predeterminados del sistema |

---

## 8. Especificación Visual de los 5 Estados UI + Datos Largos

Toda vista de datos (**P01**, **P02**, **P02A**) implementa explícitamente los **5 estados obligatorios** más la resiliencia ante **datos largos / texto al 200%**.

### 8.1 Matriz de estados por pantalla

| Estado | P01 · Página de inicio | P02 · Catálogo público | P02A · Detalle de producto |
| :--- | :--- | :--- | :--- |
| **1. Ideal** | Header + Buscador + Hero (3 slides manuales) + 5 Categorías + Ofertas destacadas + Bottom Dock (`< 768px`) | Header + `Catálogo público` + Buscador único + 5 Chips + `X productos encontrados` + `Ordenar` + Grilla `2→3→4` + Dock (`< 768px`) | Retorno + Imagen protagonista limpia + Tarjeta completa con precio COP, `Stock disponible`, bloque legal Ley 1480/2439, aviso invitado y CTA `Iniciar sesión para comprar` (sin Dock) |
| **2. Carga (`Skeleton`, `CLS = 0`)** | Bloques exactos en `--bg-subtle`: Hero (`22px`, misma altura), 5 tiles de categoría (`16px`), 4 tarjetas producto (`20px`, `aspectRatio` idéntico y 3 barras internas de texto). Sin saltos de layout | Chips skeleton (5 pills), barra conteo + ordenamiento skeleton, grilla `2→3→4` con 6–8 `ProductCardSkeleton` de altura idéntica | Galería skeleton (`aspectRatio 4/3`, `22px`) + tarjeta skeleton con barras para badge, título, precio, descripción, bloque stock, 3 filas legales y botón pill `52px` |
| **3. Vacío (`EmptyState`)** | Tarjeta serena sobre `--bg-surface` (bajo hero/categorías si no hay ofertas): icono `40px` en círculo `--bg-accent-soft`, título `No hay ofertas disponibles por ahora`, descripción de 1 línea y botón pill `Explorar catálogo` | Tarjeta centrada con icono lupa/caja en `--bg-accent-soft`, título `No encontramos productos que coincidan`, texto humano indicando filtros o término actual y botón primario **`Limpiar filtros`** (`--accent-bg` + `#141510`) | Tarjeta centrada con icono producto no encontrado, título `Este producto no está disponible`, descripción breve y botón primario **`Volver al catálogo`** |
| **4. Error (`ErrorState`)** | Tarjeta con icono alerta en `--status-danger` (nunca solo color), título `No pudimos cargar el inicio`, mensaje humano sin códigos HTTP (`Verifica tu conexión e inténtalo nuevamente.`) y botón primario **`Reintentar`** | Misma anatomía humana: `No pudimos cargar el catálogo público` + mensaje claro + botón primario **`Reintentar`** (conservando los filtros elegidos para no frustrar al usuario) | `No pudimos cargar el detalle del producto` + mensaje humano + botones **`Reintentar`** (primario) y `Volver al catálogo` (secundario) |
| **5. Offline (`OfflineBanner`)** | Banner compacto no bloqueante bajo el header (`--status-warning` bg + texto + icono Wi-Fi apagado, `role="status"`): `Sin conexión a internet. Mostrando la última versión disponible.` + botón compacto `Reintentar` | Mismo `OfflineBanner` persistente bajo el header permitiendo seguir filtrando el catálogo en caché local si existe, o mostrando `ErrorState` si no hay datos previos | Mismo `OfflineBanner` bajo la barra de retorno; si la ficha está cargada sigue legible en modo lectura; el CTA informa con claridad si requiere conexión |

### 8.2 Reglas de resiliencia ante datos largos y escala 200%
1. **Nombres de producto largos (`70+ caracteres`)**: en `ProductCard` truncan limpiamente en `2` líneas (`numberOfLines={2}`) con `accessibilityLabel` completo; en `P02A` hacen wrap natural sin truncar jamás.
2. **Precios de 8 cifras (`$ 18.999.000`)**: `flexShrink: 0`, sin corte ni salto a mitad del número (`\u00A0` entre `$` y dígitos). En `320px` con `fontScale >= 1.5`, la grilla pasa automáticamente de `2` a `1` columna para que precio actual, precio tachado y calificación respiren sin solaparse.
3. **Nombres comerciales largos de vendedor y ciudad (Ley 1480)**: en P02A el pill `Verificado` se acomoda con `flexWrap: 'wrap'` en la misma fila o debajo del nombre del vendedor sin provocar desborde horizontal.
4. **Texto al 200%**:
   - En P01 desktop, se permite degradación automática a scroll vertical natural cuando `userFontScale > 1.25`.
   - El Hero pasa de 2 columnas a apilado vertical (`imagen arriba, texto abajo`) si el ancho útil de la columna de texto cae por debajo de `170px` o `userFontScale >= 1.75`.
   - En los botones CTA (`Ver →`, `Iniciar sesión para comprar`), `minHeight: 44` con padding vertical flexible (`paddingVertical: 12`) para que el texto pueda pasar a 2 líneas centradas sin cortarse nunca.

---

## 9. Criterios Críticos de Verificación Visual y de Ingeniería (Gate QA)

Antes de aprobar cualquiera de las 3 pantallas (`P01`, `P02`, `P02A`), se debe verificar:
- [ ] **Fidelidad al prototipo oficial** (`p01 zenvu y todas.jpg`) en `light` y `dark`: tonos piedra `#DDD9D6` / carbón `#161615`, cristal sutil, isotipo `Z` + `Z E N V U` + `Crafted for few`, radios `22 / 16 / 20 / pill`, dock de 5 posiciones con `Z` central `#9CC722` + `#141510`.
- [ ] **4 modos visuales completos**: `light`, `dark`, `light+high-contrast` (`2px` sólido, `>= 7:1`, sin blur) y `dark+high-contrast` (`2px` sólido, `>= 7:1`, sin blur), más degradación sólida con transparencia reducida.
- [ ] **0 encabezados duplicados y 0 buscadores duplicados** en `768`, `1280` y `1440px` (especialmente en P02).
- [ ] **0 scroll horizontal** en `320`, `390`, `768`, `1280` y `1440px`, y **0 scroll vertical innecesario** en P01 escritorio (`1280×800`, `1440×900` al 100%).
- [ ] **0 mayúsculas sostenidas** en la UI (formato oración 100%, incluyendo `Catálogo público` y `Iniciar sesión para comprar`).
- [ ] **Cumplimiento legal Ley 1480/2011 y Ley 2439/2024 visible en P02A**: precio COP transparente, vendedor verificado y ciudad, plazo máximo de entrega, derecho de retracto 5 días hábiles y aviso de invitado honesto.
- [ ] **5 estados UI verificables** (Ideal, Carga/Skeleton, Vacío, Error con `Reintentar`, OfflineBanner) + prueba al **200%** de texto.
- [ ] **SafeImage obligatorio** con `width`/`height` explícitos, encuadre limpio sin cajas grises disonantes y presupuesto de activos `<= 1.20 MB`.

---

## 10. Acceso y empresa (lo construido hasta el 2026-12-10)

Estas pantallas reutilizan los tokens, la tipografía y las superficies de las secciones anteriores. No añaden colores ni fuentes.

### 10.1 Acceso móvil (P03, P03A, P03B, P04, P04B)
- Saludo con `AuthGreeting`. Sin rueda ni círculo central.
- Bocetos aprobados en `docs/propuestas-acceso/`.

### 10.2 Empresa, móvil (`< 768px`)
- Cabecera igual a la del comprador: logo centrado, tema y accesibilidad; flecha "Volver" en las pantallas de detalle.
- Barra inferior de cristal igual a la principal (`CompanyBottomDock`): Panel, Inventario, Z, Envíos, Perfil.
- Pedidos como tarjetas (`CompanyOrderCard`), ordenados del más antiguo al más nuevo.
- Bocetos en `docs/propuestas-pedidos/`.

### 10.3 Empresa, escritorio (`>= 768px`)
- Menú lateral con las secciones de la tienda; las pantallas de detalle marcan su sección y muestran "Volver".
- P32 usa `CompanyOrderTable`, 10 pedidos por página.
- Desde 1200 px el pedido elegido se abre en un panel lateral: recibe el foco, Escape lo cierra y el foco vuelve a la fila.

### 10.4 Reglas de negocio visibles
- Un pedido solo avanza. "Enviado" y "Entregado" piden confirmación.
- La reserva se enciende solo en las condiciones de reserva (P33A). Si el precio baja hasta el abono o menos, se desactiva con aviso.
- P34 es de solo lectura y no muestra ofertas vencidas.
