# docs/MOTION.md — Sistema Oficial de Animaciones y Microinteracciones · ZENVU

> **Dirección de Motion:** `emil-design-eng` (Tactilidad editorial rápida, sobria y físicamente honesta)  
> **Alineación:** [DESIGN.md](../DESIGN.md) · *ZENVU — Estándar Maestro de Ingeniería de Interfaces v1.2* · WCAG 2.2 AA+  
> **Ámbito:** Base compartida (`src/theme/motion.ts` + primitivos UI) aplicada a **P01**, **P02**, **P02A** y escalable a las **33 pantallas** de ZENVU  
> **Plataforma:** React Native + TypeScript (`strict: true`, `0 any`) con `Animated` (`useNativeDriver: true` en iOS/Android) y transiciones CSS GPU en `react-native-web`

---

## 1. Filosofía y Principios Innegociables (`emil-design-eng`)

El movimiento en ZENVU sigue la misma disciplina que su estética piedra/carbón y verde lima oliva: **físico, veloz, silencioso y sin teatralidad**.

1. **Respuesta táctil antes que decoración**: toda animación confirma una intención humana (toque, cambio de foco, transición de vista, cambio de estado). Prohibido animar elementos de forma perpetua o gratuita (cero flotaciones infinitas, cero brillos barridos tipo IA, cero auto-rotación en carruseles).
2. **Rápido e interrumpible (`<= 280ms`)**: las microinteracciones de presión responden en **`100ms`** y las transiciones de estado concluyen entre **`160ms` y `280ms`**. Toda instancia de `Animated` llama a `.stop()` antes de arrancar una nueva transición y en el `cleanup` de `useEffect`, evitando colas, rebotes acumulados o retrasos en `INP` (meta `<= 100ms`).
3. **Física sobria (cero rebote infantil)**: preferimos curvas **`easeOutQuint`** y **`easeOutCubic`** que arrancan con inmediatez y aterrizan con precisión quirúrgica. Cuando se usa spring (botón central `Z`, micro-pop del corazón o badge de bolsa), se calibra cerca del amortiguamiento crítico (`damping` alto / `friction` alto) para dar peso táctil sin oscilaciones juguetonas.
4. **Solo propiedades GPU (`transform` y `opacity`) — `CLS = 0`**:
   - **Permitido en `Animated`:** `opacity`, `scale`, `scaleX`, `scaleY`, `translateX`, `translateY`, `rotate`.
   - **Permitido solo en CSS `transition` discreto en web (cambios de estado, no keyframes):** `background-color`, `border-color`, `box-shadow` (nunca en bucles).
   - **Estrictamente prohibido animar:** `width`, `height`, `top`, `right`, `bottom`, `left`, `padding`, `margin`, `fontSize` o `borderWidth`.
5. **Regla de oro `reducedMotion` (`accessibility.reducedMotion || systemReducedMotion`)**:
   - El sistema lee **`reduceMotion`** desde `useTheme()` (`ThemeContext.tsx`, que ya combina la preferencia del usuario en `AccessibilityPopover` y el SO).
   - Cuando **`reduceMotion === true`**:
     - **Toda duración pasa a `0ms`** (`getDuration(ms, true) === 0`) con asignación directa (`value.setValue(target)`).
     - **Cero traslaciones (`translateX`/`translateY = 0`), cero rotaciones (`0deg`) y cero escalados bruscos (`scale = 1`)** en entradas, salidas, hovers, cambios de slide y cambios de tema.
     - El feedback de presión conserva únicamente un cambio instantáneo y sereno de opacidad (`opacity: 0.88`), y los `Skeleton` permanecen estáticos en `opacity: 0.65`.
6. **Cero warnings en `react-native-web` (Gate QA: 0 errores/warnings de consola)**:
   - En React Native nativo (`Platform.OS !== 'web'`): **`useNativeDriver: true`** obligatorio en toda animación de `transform`/`opacity`.
   - En Web (`Platform.OS === 'web'`): usar `NATIVE_DRIVER = Platform.OS !== 'web'` para evitar el warning nativo de `react-native-web` y delegar hover/press/color a CSS `transition` GPU (`will-change` solo puntual, nunca masivo) y `Animated` ligero para secuencias controladas.

---

## 2. Arquitectura de Tokens de Motion (`src/theme/motion.ts`)

Este módulo es la **única fuente de verdad** para tiempos, curvas, física de springs, escalas de toque y helpers multiplataforma en las 33 pantallas.

### 2.1 Duraciones oficiales (`MOTION_DURATION`)

| Token | Valor (`reduceMotion: false`) | Valor (`reduceMotion: true`) | Uso exacto |
| :--- | :---: | :---: | :--- |
| `press` | **`100ms`** | `0ms` | Compresión inmediata al presionar botones, tarjetas, chips, controles del header y dock |
| `fast` | **`160ms`** | `0ms` | Retorno tras soltar press, hover web, cambios de color/borde, micro-transiciones de iconos y flechas |
| `pill` | **`180ms`** | `0ms` | Píldora activa del `BottomDock`, micro-pop de favorito/bolsa, giro Sol/Luna, backdrop de modales |
| `media` | **`200ms`** | `0ms` | Crossfade de galería en `ProductMediaStage` (P02A) |
| `normal` | **`220ms`** | `0ms` | Entrada escalonada de `ProductCard`, entrada de contenido de UI, cambios de estado |
| `modal` | **`220ms`** | `0ms` | Entrada de `AccessibleModal` / `AccessibilityPopover` / sheets (salida más rápida: `160ms`) |
| `modalExit` | **`160ms`** | `0ms` | Salida de diálogos y popovers (salir siempre es más ágil que entrar) |
| `hero` | **`260ms`** (`max 280ms`) | `0ms` | Cambio manual de diapositiva en `HeroCarousel` (imagen `260ms`, copy con desfase `20ms` -> concluye en `280ms`) |
| `staggerStep` | **`35ms`** | `0ms` | Paso entre tarjetas en entrada inicial (`staggerMaxItems = 4`, retraso máx. `105ms`) |

### 2.2 Curvas de aceleración (`MOTION_EASING`)

| Token | Bezier CSS (Web) | `Easing` React Native | Carácter y uso |
| :--- | :--- | :--- | :--- |
| `easeOutQuint` | `cubic-bezier(0.22, 1, 0.36, 1)` | `Easing.bezier(0.22, 1, 0.36, 1)` | **Curva firma de ZENVU** para entradas de UI, tarjetas, modales y cambio de slide del Hero. Arranque ágil, frenado sedoso sin rebote |
| `easeOutCubic` | `cubic-bezier(0.33, 1, 0.68, 1)` | `Easing.bezier(0.33, 1, 0.68, 1)` | Microinteracciones cortas (`100–200ms`): press, hover, píldora del dock, crossfade de galería, icono Sol/Luna |
| `easeInQuad` | `cubic-bezier(0.4, 0, 1, 1)` | `Easing.bezier(0.4, 0, 1, 1)` | Exclusivamente para **salidas** (`modalExit`, cierre de popovers/drawers): despeja la vista sin arrastrar cola |
| `easeInOutSine` | `cubic-bezier(0.37, 0, 0.63, 1)` | `Easing.inOut(Easing.sin)` | Únicamente pulso suave de opacidad en `Skeleton` (`1200ms` ciclo, congelado con `reduceMotion`) |

### 2.3 Micro-springs táctiles sobrios (`MOTION_SPRING`)

Calibrados para `Animated.spring` sin rebote caricaturesco (relación de amortiguamiento `ζ ≈ 0.85–0.92`):

| Token | Parámetros `Animated.spring` (RN) | Equivalente físico | Uso exacto |
| :--- | :--- | :--- | :--- |
| `tactileReturn` | `{ stiffness: 380, damping: 28, mass: 0.75, overshootClamping: false }` | Retorno firme, casi sin sobreimpulso | Retorno del botón central `Z` del dock y botones circulares |
| `microPop` | `{ stiffness: 420, damping: 24, mass: 0.7, overshootClamping: false }` | Micro-pulso nítido de 1 solo pico | Asentamiento final del corazón favorito (`1.18 -> 1`) y contador de bolsa (`1.22 -> 1`) |
| `crispSettle` | `{ stiffness: 340, damping: 30, mass: 0.8, overshootClamping: true }` | Asentamiento seco (`0%` overshoot) | Aterrizaje de diálogos o sheets si se usa spring en nativo |

### 2.4 Constantes de escala táctil (`MOTION_SCALE`) y desplazamientos (`MOTION_OFFSET`)

| Token | Valor | Componente / Contexto |
| :--- | :---: | :--- |
| `MOTION_SCALE.cardPress` | **`0.98`** | `ProductCard` |
| `MOTION_SCALE.buttonPress` | **`0.97`** | `Button` (`primary`, `secondary`, `ghost`), CTA Hero `Ver →`, CTA P02A, `CategoryFilterChips` |
| `MOTION_SCALE.tilePress` | **`0.96`** | `CategoryRow` tiles, ítems estándar de `BottomDock`, miniaturas de `ProductMediaStage` |
| `MOTION_SCALE.iconPress` | **`0.95`** | Botones circulares `44×44` de `AppHeader` (`menu`, `back`, `theme`, `a11y`) |
| `MOTION_SCALE.dockCenterPress` | **`0.93`** | Botón central circular `Z` del `BottomDock` |
| `MOTION_SCALE.heartPress` | **`0.92`** | Compresión inicial al presionar botón de favorito |
| `MOTION_SCALE.heartPop` | **`1.18`** | Pico único al marcar favorito (`false -> true`) |
| `MOTION_SCALE.badgePop` | **`1.22`** | Pico único al cambiar `bagCount` en `BottomDock` |
| `MOTION_SCALE.modalEnter` | **`0.96`** | Escala inicial de `AccessibleModal` (`center` y `topRight`) |
| `MOTION_OFFSET.cardEnterY` | **`8`** (`px`) | Entrada escalonada de `ProductCard` (`8 -> 0`) |
| `MOTION_OFFSET.cardHoverY` | **`-2`** (`px`) | Elevación sutil de imagen flotante en hover desktop (`ProductCard`) |
| `MOTION_OFFSET.heroSlideX` | **`10`** (`px`) | Micro-desplazamiento direccional en cambio de slide (`±10 -> 0`) |
| `MOTION_OFFSET.ctaArrowHoverX` | **`2`** (`px`) | Desplazamiento horizontal de la flecha `→` en hover del CTA `Ver →` |
| `MOTION_OFFSET.modalEnterY` | **`8`** (`px`) | Desplazamiento vertical en entrada `center` (`+8 -> 0`), `-6 -> 0` en `topRight`, `+24 -> 0` en `sheet` |

### 2.5 Contrato de utilidades exportadas por `src/theme/motion.ts`

```ts
export const NATIVE_DRIVER: boolean = Platform.OS !== 'web';

export function resolveDuration(durationMs: number, reduceMotion: boolean): number {
  return reduceMotion ? 0 : durationMs;
}

export function resolveStaggerDelay(index: number, reduceMotion: boolean): number {
  if (reduceMotion || index <= 0) return 0;
  return Math.min(index, 3) * MOTION_DURATION.staggerStep; // máx. 4 ítems (0, 35, 70, 105ms)
}

/**
 * Genera transiciones CSS GPU limpias únicamente en `Platform.OS === 'web'`.
 * Cuando `reduceMotion === true`, devuelve `{ transitionDuration: '0ms' }` para anular toda transición CSS.
 */
export function getWebTransitionStyle(
  properties: readonly ('transform' | 'opacity' | 'background-color' | 'border-color' | 'box-shadow')[],
  durationMs: number,
  easingCss: string,
  reduceMotion: boolean,
): ViewStyle | undefined;

/**
 * `transformOrigin` coherente con el disparador en web (`top right`, `center center`, `bottom center`).
 */
export function getWebTransformOriginStyle(
  origin: 'top right' | 'center center' | 'bottom center',
): ViewStyle | undefined;
```

> **Regla de hover en Web (punteros táctiles vs ratón):** los efectos de hover (`translateY(-2px)`, `translateX(2px)`, `scale(1.04)`) deben aplicarse únicamente en `Platform.OS === 'web'` usando el estado `hovered` de `Pressable` (en RN Web 0.19+, `style={({ pressed, hovered }) => ...}`) o `onHoverIn`/`onHoverOut`, y jamás dispararse si `reduceMotion === true`. Así en pantallas táctiles móviles no existen estados hover pegados.

---

## 3. Coreografía Exacta por Componente Compartido y Pantalla

### 3.1 `ProductCard` (`src/components/catalog/ProductCard.tsx`)
Usado en **P01 (`FeaturedOffersSection`)** y **P02 (`P02CatalogScreen`)**.

| Interacción / Estado | Propiedades animadas (GPU) | Timing / Física | Comportamiento `reduceMotion: true` |
| :--- | :--- | :--- | :--- |
| **Entrada** (prop `entranceIndex?: number`, sin efecto) | Retirada: el contenido nunca espera a una animación | — | — |
| **Press táctil en tarjeta** | `scale: 1 -> 0.98`<br>`opacity: 1 -> 0.94` | Entrada: `100ms` (`easeOutCubic`)<br>Salida: `160ms` (`easeOutCubic`) | Sin `scale`; solo `opacity: 0.88` instantáneo |
| **Hover desktop (web)** | Sobre la imagen del producto flotante (`isFloatingCutout`): `translateY: 0 -> -2px`<br>Sobre `contactShadow`: `scaleX: 1 -> 1.06` + `opacity: 1 -> 0.72`<br>Sobre el borde de `SurfaceCard`: transición sutil hacia `--border-interactive` al 55% | `160ms` (`easeOutCubic`) vía CSS transition en web | Sin `translateY` ni `scaleX`; solo cambio inmediato de color de borde |
| **Botón favorito — Press** | `scale: 1 -> 0.92`<br>`opacity: 1 -> 0.82` | `100ms` (`easeOutCubic`) | Sin `scale`; `opacity: 0.80` instantáneo |
| **Botón favorito — Toggle ON (`false -> true`)** | **Micro-pop táctil** en el wrapper del icono corazón:<br>Fase 1: `scale: 1 -> 1.18` (`90ms`, `easeOutCubic`)<br>Fase 2: `scale: 1.18 -> 1` (`90ms`, `easeOutQuint` o `microPop` spring) | **`180ms` total** (`Animated.sequence`, interrumpible con `.stop()`) | Cambio instantáneo a icono `heart-filled` en `--accent-icon`, `scale: 1` |
| **Botón favorito — Toggle OFF (`true -> false`)** | Micro-descarga contenida: `scale: 1 -> 0.92 -> 1` | `140ms` total (`easeOutCubic`) | Cambio instantáneo a icono `heart` outline |

> **Nota crítica de implementación (`ProductCard`):**
> - **Regla global:** el contenido (pantallas, tarjetas, listas, filas) aparece de inmediato; solo se anima la respuesta a una acción (pulsación y hover ≤ 150 ms, pop de selección `1.05 -> 1`, barras de progreso `240 ms`, conteo de KPI de P10/P30 `400 ms`) y los avisos que aparecen por un evento (deslizan `14px` desde arriba, `180 ms`). Pulsación: botón `0.97`, tarjeta `0.98`, fila `0.99`. Hover web: elevación `2px` con sombra en botones/chips/tarjetas y resalte de fondo en filas y dock.
> - La animación del corazón vive exclusivamente en un `<Animated.View>` interno alrededor del `<Icon name={isFavorite ? 'heart-filled' : 'heart'} />`, sin tocar el área táctil `44×44` del `<Pressable>` ni provocar recorte del anillo de foco.

---

### 3.2 `HeroCarousel` y `HeroControls` (`src/screens/p01-home/components/HeroCarousel.tsx`, `HeroControls.tsx`)
Usado en **P01 · Página de inicio**. **Prohibida la auto-rotación** (WCAG 2.2.2).

| Interacción / Estado | Propiedades animadas (GPU) | Timing / Física | Comportamiento `reduceMotion: true` |
| :--- | :--- | :--- | :--- |
| **Cambio manual de slide** (dirección consciente `dir = next ? +1 : -1`) | **Capa imagen**: `opacity: 0.2 -> 1`, `translateX: (dir × 10) -> 0`<br>**Columna texto** (`eyebrow`, `title`, `subtitle`, `cta`): `opacity: 0 -> 1`, `translateX: (dir × 10) -> 0` | Imagen: `260ms` (`easeOutQuint`, delay `0ms`)<br>Texto: `260ms` (`easeOutQuint`, delay `20ms` -> concluye en `280ms`) | Cambio inmediato (`0ms`, `opacity: 1`, `translateX: 0`), manteniendo intacto el anuncio `aria-live="polite"` |
| **Indicadores de slide (3 puntos en `HeroControls`)** | **Sin animar `width` (`CLS = 0`)**: cada dot ocupa un slot fijo de `16×7` dentro de `dotHitbox`. Se anima la cápsula activa con `scaleX: 0.44 -> 1` + `opacity: 0.45 -> 1` (o capa píldora `16×7` con `scaleX` + `opacity` sobre círculo base `7×7` para preservar bordes perfectamente redondos sin deformación) | `180ms` (`easeOutCubic`) | Cambio directo de estado activo/inactivo (`0ms`) |
| **Flechas desktop `prev` / `next`** | Press: `scale: 1 -> 0.95` (`100ms`)<br>Hover web: `scale: 1.05` + `translateX(±1px)` en el chevron | `160ms` (`easeOutCubic`) | Sin `scale` ni `translateX`; cambio discreto de opacidad/borde |
| **CTA `Ver →` (`Button` primario)** | Press: `scale: 1 -> 0.97` (`100ms`)<br>Hover web: icono `arrow-right` (`trailingIcon`) desliza **`translateX: 0 -> 2px`** | `160ms` (`easeOutCubic`) | Sin `scale` ni `translateX`; `opacity: 0.88` en press |

> **Nota crítica de dirección en `HeroCarousel`:** calcular `direction` comparando `nextIndex` vs `prevIndex` (si viene de `goNext`, `dir = +1`; si viene de `goPrev`, `dir = -1`; si el usuario toca un dot, `dir = nextIndex > prevIndex ? 1 : -1`). En el primer montaje (`isFirstRenderRef.current === true`), **no animar** la diapositiva 1 para no penalizar **LCP** (`fetchpriority="high"`).

---

### 3.3 `CategoryRow` (P01) y `CategoryFilterChips` (P02)
Archivos: `src/screens/p01-home/components/CategoryRow.tsx` y `src/screens/p02-catalog/components/CategoryFilterChips.tsx`.

| Componente | Interacción / Estado | Propiedades animadas (GPU) | Timing / Física | `reduceMotion: true` |
| :--- | :--- | :--- | :--- | :--- |
| **`CategoryRow`** (5 tarjetas en P01) | Press táctil | `scale: 1 -> 0.96`, `opacity: 1 -> 0.90` | `100ms` in / `160ms` out (`easeOutCubic`) | `scale: 1`, `opacity: 0.88` |
| **`CategoryRow`** | Selección / cambio de categoría activa | Transición suave de `background-color` y `border-color` (web CSS `160ms easeOutCubic`) + pulso mínimo de confirmación en icono (`scale: 0.94 -> 1`, `160ms`) | `160ms` (`easeOutCubic`) | Cambio inmediato de color/borde |
| **`CategoryRow`** | Hover desktop (web) | Tile: `translateY: 0 -> -2px`<br>Icono interno: `scale: 1 -> 1.05` (sin mover el texto) | `160ms` (`easeOutCubic`) | Solo cambio de borde; sin `translateY`/`scale` |
| **`CategoryRow`** | Enlace `Ver todas` | Press: `opacity: 0.72` (`100ms`); Hover web: `opacity: 0.82` | `160ms` (`easeOutCubic`) | Instantáneo |
| **`CategoryFilterChips`** (P02) | Press táctil y selección | Press: `scale: 1 -> 0.97` (`100ms`)<br>Chip activo: transición `background-color`/`border-color` (`160ms`) + icono `check` entrando con `opacity: 0 -> 1` y `scale: 0.82 -> 1` (`160ms easeOutCubic`) | `100ms` press / `160ms` selección | Sin `scale`; cambio directo |

---

### 3.4 `BottomDock` / `GlassBottomDock` (`src/components/navigation/BottomDock.tsx`)
Visible únicamente en `< 768px` en P01 y P02 (oculto en P02A y en `>= 768px`).

| Interacción / Estado | Propiedades animadas (GPU) | Timing / Física | `reduceMotion: true` |
| :--- | :--- | :--- | :--- |
| **Cambio de pestaña activa (píldora `Inicio` / `Categorías` / `Bolsa` / `Perfil`)** | Al activarse una pestaña, su píldora entra con **`opacity: 0.72 -> 1`** y **`scale: 0.94 -> 1`** (sin animar `width` en nativo para preservar `CLS = 0`). La etiqueta activa entra sincronizada con `opacity: 0 -> 1` y `translateX: -4 -> 0` | **`180ms`** (`MOTION_DURATION.pill`, `easeOutCubic`) | Estado activo inmediato (`opacity: 1`, `scale: 1`, `translateX: 0`) |
| **Press en pestañas estándar (`home`, `categories`, `bag`, `profile`)** | `scale: 1 -> 0.96`, `opacity: 1 -> 0.86` | `100ms` in / `160ms` out (`easeOutCubic`) | `scale: 1`, `opacity: 0.85` instantáneo |
| **Botón central circular `Z` — Press** | `scale: 1 -> 0.93`, `opacity: 1 -> 0.92` | Compresión: `100ms` (`easeOutCubic`)<br>Retorno al soltar: `MOTION_SPRING.tactileReturn` (`stiffness: 380, damping: 28`) | `scale: 1`, `opacity: 0.88` instantáneo |
| **Botón central circular `Z` — Hover web** | `scale: 1 -> 1.04` + elevación sutil de `box-shadow` neutra (jamás halo neón) | `160ms` (`easeOutCubic`) | Sin `scale`; solo foco/borde |
| **Contador numérico de bolsa (`bagBadge`)** | Cuando `bagCount` cambia (`prev !== next` y `next > 0`): **micro-pop** `scale: 1 -> 1.22` (`80ms easeOutCubic`) `-> 1` (`100ms` `microPop` spring / `easeOutQuint`) | **`180ms` total** (`Animated.sequence`) | Actualización numérica inmediata sin escalado |

---

### 3.5 `AccessibleModal` y `AccessibilityPopover` (`src/components/ui/AccessibleModal.tsx`, `AccessibilityPopover.tsx`)
Compartido por `AccessibilityPopover`, `HomeQuickFiltersModal`, `CatalogFiltersModal`, `CatalogSortModal`, menús laterales y futuros diálogos en las 33 pantallas.

| Capa / Ubicación (`placement`) | Entrada (`visible: false -> true`) | Salida (`visible: true -> false`) | `transformOrigin` (Web) | `reduceMotion: true` |
| :--- | :--- | :--- | :--- | :--- |
| **Backdrop (`backdropScrim`)** | `opacity: 0 -> 1`<br>`180ms` (`easeOutCubic`) | `opacity: 1 -> 0`<br>`140ms` (`easeInQuad`) | N/A | `opacity: 0 -> 1` / `1 -> 0` en `0ms` |
| **Diálogo `placement="center"`** | `opacity: 0 -> 1`<br>`scale: 0.96 -> 1`<br>`translateY: 8 -> 0`<br>**`220ms`** (`easeOutQuint`) | `opacity: 1 -> 0`<br>`scale: 1 -> 0.97`<br>`translateY: 0 -> 6`<br>**`160ms`** (`easeInQuad`) | `'center center'` | Montaje/desmontaje inmediato (`0ms`, `scale: 1`, `translateY: 0`) |
| **Popover `placement="topRight"`** (`AccessibilityPopover` desktop) | `opacity: 0 -> 1`<br>`scale: 0.96 -> 1`<br>`translateY: -6 -> 0` *(emerge hacia abajo desde el disparador ♿)*<br>**`220ms`** (`easeOutQuint`) | `opacity: 1 -> 0`<br>`scale: 1 -> 0.97`<br>`translateY: 0 -> -4`<br>**`160ms`** (`easeInQuad`) | **`'top right'`** | Inmediato (`0ms`, sin `scale`/`translateY`) |
| **Bottom Sheet `placement="sheet"`** (`AccessibilityPopover` móvil, filtros y ordenamiento) | `opacity: 0.4 -> 1`<br>`translateY: 24 -> 0`<br>**`220ms`** (`easeOutQuint`) | `opacity: 1 -> 0`<br>`translateY: 0 -> 20`<br>**`160ms`** (`easeInQuad`) | `'bottom center'` | Inmediato (`0ms`, `translateY: 0`) |

> **Regla de ingeniería vital para la animación de salida en `<Modal>` (`AccessibleModal.tsx`):**
> - Mantener `animationType="none"` en el `<Modal>` nativo (nunca mezclar `animationType="fade"` con `Animated.parallel`, para evitar doble desvanecimiento).
> - Usar un estado interno `isMounted`:
>   - Cuando `visible === true`: `setIsMounted(true)` y ejecutar `Animated.parallel([backdropIn, dialogIn])`.
>   - Cuando `visible === false`: si `reduceMotion === true`, `setIsMounted(false)` inmediatamente; si `reduceMotion === false`, ejecutar `Animated.parallel([backdropOut, dialogOut])` y en el callback `({ finished }) => { if (finished) setIsMounted(false); }` desmontar el `<Modal>`.
>   - Deshabilitar toques en el diálogo durante la salida (`pointerEvents={visible ? 'auto' : 'none'}`) para impedir doble envío accidental durante esos `160ms`, y ejecutar `restoreFocus()` al iniciar el cierre (`!visible`) para que el foco vuelva sin latencia al botón disparador.

---

### 3.6 `Button` y Controles Circulares de `AppHeader` (`Button.tsx`, `AppHeader.tsx`, `DesktopHeaderBar.tsx`)

| Componente / Control | Interacción / Estado | Propiedades animadas (GPU) | Timing / Física | `reduceMotion: true` |
| :--- | :--- | :--- | :--- | :--- |
| **`Button`** (`primary`, `secondary`, `ghost`) | Press táctil | **`scale: 1 -> 0.97`**, `opacity: 1 -> 0.92` | `100ms` in (`easeOutCubic`) / `160ms` out (`easeOutCubic`) | `scale: 1`, `opacity: 0.85` instantáneo |
| **`Button`** (`primary`, `secondary`, `ghost`) | Hover web (`!disabled`) | Transición suave de `background-color` / `border-color` + `opacity: 0.94` (sin neón ni brillos difuminados). Si recibe prop opcional `animateTrailingArrowOnHover` (usada en `Ver →`), el `trailingIcon` desliza `translateX(2px)` | `160ms` (`easeOutCubic`) | Solo cambio inmediato de color/borde |
| **`Button` (`variant="icon"`) en `AppHeader`** (`menu`, `back`, `a11y`) | Press táctil / Hover web | Press: **`scale: 1 -> 0.95`** (`100ms`)<br>Hover web: `scale: 1 -> 1.04` + color de borde sutil | `100ms` press / `160ms` hover (`easeOutCubic`) | `scale: 1`, `opacity: 0.85` en press |
| **Toggle de tema Sol / Luna (`AppHeader`)** | Al cambiar `isDark` (`light <-> dark`) | En el wrapper del `<Icon name={isDark ? 'moon' : 'sun'} />`:<br>**`rotate: -18deg -> 0deg`** (o `+18deg -> 0deg` al volver)<br>**`opacity: 0.35 -> 1`**<br>`scale: 0.90 -> 1` | **`180ms`** (`MOTION_DURATION.pill`, `easeOutCubic`) | Intercambio instantáneo (`0ms`, `rotate: 0deg`, `opacity: 1`) |
| **Tabs de `DesktopHeaderBar`** (`Inicio`, `Catálogo`) | Press / Hover web / Activo | Press: `scale: 0.97` (`100ms`); cambio de fondo/borde activo: `160ms easeOutCubic` | `100ms` / `160ms` | Sin `scale`; cambio directo |

---

### 3.7 `P02A` — `ProductMediaStage` y `GuestPurchaseCard`
Archivos: `src/screens/p02a-product-detail/components/ProductMediaStage.tsx` y `GuestPurchaseCard.tsx`.

| Componente | Interacción / Estado | Propiedades animadas (GPU) | Timing / Física | `reduceMotion: true` |
| :--- | :--- | :--- | :--- | :--- |
| **`ProductMediaStage` — Imagen principal** | Al alternar miniatura (`activeMediaIndex` cambia) | **Crossfade suave**: `opacity: 0.25 -> 1` + micro-asentamiento `scale: 0.992 -> 1` (sin salto de layout ni destello blanco; el primer render no anima para proteger LCP) | **`200ms`** (`MOTION_DURATION.media`, `easeOutCubic`) | Cambio instantáneo (`0ms`, `opacity: 1`, `scale: 1`) |
| **`ProductMediaStage` — Miniaturas (`thumbButton`)** | Press táctil / Hover web / Selección | Press: `scale: 1 -> 0.96` (`100ms`)<br>Hover web (no seleccionada): `opacity: 0.88` + borde sutil<br>Activa: transición de `border-color` (`160ms`) | `100ms` press / `160ms` estado | Sin `scale`; cambio directo de borde |
| **`ProductMediaStage` — Botón favorito** | Press y toggle ON/OFF | Idéntica coreografía que `ProductCard`: press `scale(0.92)` (`100ms`); toggle ON **micro-pop `1 -> 1.18 -> 1`** (`180ms`); toggle OFF `1 -> 0.92 -> 1` (`140ms`) | `180ms` pop / `140ms` off | Cambio instantáneo de icono |
| **`GuestPurchaseCard` — CTA `Iniciar sesión para comprar`** | Press táctil y hover web | Hereda `Button` (`variant="primary"`, `fullWidth`): press **`scale(0.97)`** (`100ms`) + retorno `160ms` (`easeOutCubic`). Si `disabled` (`Agotado`), `scale: 1` inmóvil sin respuesta táctil engañosa | `100ms` in / `160ms` out | `scale: 1`, `opacity: 0.85` en press |

---

## 3.9 Catálogo de efectos de acción (`src/components/ui/Effects.tsx`)

Decoración paralela a una acción del usuario: la acción ocurre al instante y el efecto (300–900 ms) nunca la bloquea ni retrasa contenido. Con `reduceMotion` o bajo Jest no hay partículas, movimiento ni timers. Constantes en `MOTION_EFFECT` (`src/theme/motion.ts`).

| Efecto | Dónde se usa | Qué hace |
| :--- | :--- | :--- |
| `Burst` | `ProductFavoriteButton` (tarjeta, galería, detalle) | Al marcar favorito: pop con rebote (`MOTION_SPRING.bump`) y 7 mini corazones en abanico hacia arriba (650 ms). Al quitar: solo encogimiento suave |
| `SlideOnChange` (`bump`) | Contador de bolsa en `BuyerHeader` y `DockTabButton`, `QuantityStepper` | El número entra en vertical (sube = desde abajo) y la insignia rebota `1.3 -> 1` |
| `DrawCheck` | `Button` con `confirmOnPress` ("Añadido" ~900 ms), `CheckRow`, `RegisterStepComplete` | Check que se dibuja con `strokeDashoffset` (320 ms) |
| `Shake` | `GlassTextField` al aparecer un error nuevo | 3 oscilaciones horizontales, 320 ms |
| `FlashHighlight` / `FlashWhen` | `NotificationList` al marcar leída | Destello suave de acento (650 ms) |
| `BurstOnMount` | Confirmación final de P03B | Chispas (rombos y rayitas) una sola vez |
| `Pulse` | Paso actual de P15 | Pulso continuo `1 -> 1.12` (1400 ms), solo ese marcador |
| Indicador deslizante | `SegmentedTabs` | La píldora de selección se desplaza entre pestañas (220 ms, `translateX`) |
| `PopIn` (`burst`) | Avisos de éxito (comprador/auth), cupón aplicado (P12A), verificaciones de P12C/P14A, "Enlace copiado" | Check con pop y chispas pequeñas |
| `PopWhenActive` | `ReviewForm` (P12) | Estrellas que se encienden en cascada de 40 ms con pop |
| `ExitRow` + `useExitList` | Quitar del carrito (P12A) y favoritos (P13) | La fila se desliza 24 px y pliega su altura (220 ms); el borrado real corre al terminar (de inmediato con reduce-motion/Jest) |
| `FlashOnChange` | Filas de P31 y P31C | Destello verde suave al cambiar stock o visibilidad |
| `DrawLine` | Seguimiento P15 | La línea del paso completado se dibuja al avanzar el estado |
| `Shake` | `GlassTextField` (incluye cupón inválido de P12A) y `AuthTextField` | Temblor al aparecer un error nuevo |
| Hover web | `ProductCard`, `Button` (`hoverEffect="highlight"` en sidebars) | Tarjeta sube 3 px y la foto escala 1.03; ítems de sidebar solo resaltan el fondo |

---

## 4. Guía de Reutilización para las 33 Pantallas de ZENVU (P01–P99)

Para mantener una sola firma física en Comprador, Empresa B2B y Administrador sin reescribir tiempos ni curvas:

| Patrón futuro (P03–P99) | Primitivo / Tokens de `src/theme/motion.ts` | Regla clave |
| :--- | :--- | :--- |
| **Drawers laterales maestro-detalle (B2B / Admin)** | `backdrop` `180ms` + panel `translateX(32 -> 0)` `220ms` (`easeOutQuint`), salida `160ms` (`easeInQuad`) | Sin `width` animado; foco atrapado y retorno al cerrar |
| **Toasts y banners de confirmación (`aria-live`)** | `opacity: 0 -> 1` + `translateY: -8 -> 0`, `200ms` (`easeOutQuint`); salida `150ms` (`easeInQuad`) | Sin rebotes; nunca tapar el Bottom Dock |
| **Errores inline en formularios (Auth, Checkout, KYC)** | `opacity: 0 -> 1` + `translateY: -4 -> 0`, `160ms` (`easeOutCubic`) | **Prohibido efecto "shake" lateral agresivo** (riesgo vestibular) |
| **Listas largas / tablas paginadas (500+ empresas)** | **Sin stagger por fila** en tablas densas; solo fade sutil `140ms` al cambiar de página si aplica | Priorizar velocidad de escaneo e `INP <= 100ms` |
| **`SwitchSettingRow` / toggles de filtros** | Respuesta inmediata (`160ms` `easeOutCubic` en indicador); sin retraso en el estado lógico | Siempre sincronizado con `reduceMotion` |
| **`Skeleton` (todas las pantallas)** | Ciclo `opacity: 0.45 <-> 0.85`, `1200ms` (`easeInOutSine`) | Estático en `opacity: 0.65` cuando `reduceMotion === true` |

---

## 5. Checklist de Verificación QA y Rendimiento para `sebastian-mobile`

Antes de dar por cerrada la implementación de motion:
- [ ] **Única fuente de verdad**: todos los valores salen de `src/theme/motion.ts` (cero números mágicos de duración o bezier repartidos en pantallas).
- [ ] **Cero propiedades de layout animadas**: ninguna llamada a `Animated` ni CSS `transition` anima `width`, `height`, `top`, `left`, `margin` o `padding` -> **`CLS = 0`** garantizado.
- [ ] **Verificación `reduceMotion === true`**: al activar *Movimiento reducido* en `AccessibilityPopover` (o `prefers-reduced-motion: reduce` en Playwright `emulateMedia`), todas las duraciones resuelven a `0ms`, `HeroCarousel`, `ProductCard`, `BottomDock`, `AccessibleModal`, `AppHeader` y `ProductMediaStage` cambian de estado al instante sin `translate`, `rotate` ni `scale`.
- [ ] **Cero warnings de `useNativeDriver` en web**: `NATIVE_DRIVER = Platform.OS !== 'web'` aplicado de forma consistente; **0 errores y 0 warnings en consola** durante E2E Playwright.
- [ ] **LCP intacto**: ni `HeroCarousel` (slide 0) ni `ProductMediaStage` (imagen 0) ocultan su primer pintado con `opacity: 0` en el render inicial.
- [ ] **Tests limpios y deterministas**: todo `Animated` se detiene en el `cleanup` de `useEffect` (`animation.stop()`) para evitar warnings de timers abiertos en Jest/Testing Library y asegurar `npm run test` verde.
