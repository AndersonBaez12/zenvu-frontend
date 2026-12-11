# Plan de Tareas: Frontend ZENVU — 33 Pantallas (React Native + TypeScript Responsive)

Esta es la hoja de ruta visible de toda la tarea y la memoria de trabajo persistente en disco. Actualízala al completar cada fase.

## Objetivo
Construir en `Frontend Zenvu/` una aplicación **React Native + TypeScript (Expo)** responsive con las **33 pantallas** solicitadas (Público P01–P02A, Autenticación P03–P04B, Comprador P10–P18A y Empresa B2B P30–P34), cada una aislada en su propia carpeta bajo `src/screens/` antes de conectarlas, siguiendo estrictamente el Estándar Maestro ZENVU v1.2 y la estética oficial Light & Dark (`p01 zenvu y todas.jpg`), con puerta local en verde y revisión independiente al cierre de cada fase.

## Fase Actual
Phase 12 en curso: rediseño editorial móvil aplicado a Auth y a las pantallas secundarias dentro del alcance permitido. La revisión visual está lista; el gate de tests está en verde. Fase 9 (`P32–P34`) permanece pendiente y no debe iniciar antes de la confirmación visual del usuario.

## Fases

### Phase 1: Requisitos, Descubrimiento y Definición de Alcance
- [x] Inspeccionar workspace `Frontend Zenvu/` y leer `ZENVU — Estándar Maestro de Ingeniería de Interfaces v1.2.pdf`
- [x] Analizar capturas oficiales (alcance funcional P01/P02/P02A y sistema visual Light/Dark)
- [x] Documentar hallazgos y tokens exactos en `findings.md`
- [x] Confirmar con el usuario la plataforma (Opción C: React Native + TypeScript con soporte responsive) y registrar backlog completo de 30 pantallas adicionales (P03–P34)
- **Estado:** complete

### Phase 2: Arquitectura, Sistema de Diseño (`DESIGN.md`) y Base Compartida
- [x] Delegar a `andres-arquitecto` el diseño arquitectónico (`docs/ARCHITECTURE.md`): estructura de carpetas aisladas, contratos TypeScript, breakpoints responsive y estrategia de gate QA
- [x] Delegar a `valentina-diseno` el sistema de diseño (`DESIGN.md`) alineado al Estándar v1.2 y prototipos Light & Dark para React Native responsive
- [x] Delegar a `sebastian-mobile` el scaffold Expo React Native + TypeScript (`strict: true`, `0 any`), tokens 4 modos, hook responsive, datos/tipos compartidos, activos limpios y primitivos compartidos (`src/components/ui/`) con gate local en verde (`tsc`, `lint`, `test`)
- [x] Delegar a `gabriel-reviewer` revisión independiente en solo lectura de la base compartida de Fase 2 (veredicto inicial: `REQUIERE CAMBIOS`)
- [x] Delegar a `sebastian-mobile` corrección integral de hallazgos de `gabriel-reviewer` + revalidación de gates locales en verde (`37/37` tests)
- [x] Re-verificación en solo lectura de `gabriel-reviewer` hasta `APROBADO` para cerrar Fase 2
- **Estado:** complete

### Phase 3: Tanda 1 — Pantallas Públicas Aisladas (P01, P02, P02A)
- [x] Delegar a `sebastian-mobile` la pantalla P01 (`src/screens/p01-home/`) fiel al prototipo oficial Light/Dark, `100dvh` en escritorio, 4 modos, interactividad real y tests
- [x] Delegar a `sebastian-mobile` la pantalla P02 (`src/screens/p02-catalog/`) con buscador único, chips, ordenamiento, filtros avanzados, 5 estados UI y tests
- [x] Delegar a `sebastian-mobile` la pantalla P02A (`src/screens/p02a-product-detail/`) con cumplimiento Ley 1480/2439, flujo invitado, 2 columnas desktop y tests
- [x] Conectar previsualización desacoplada P01/P02/P02A en `App.tsx`, ejecutar gates locales en verde y obtener aprobación de `gabriel-reviewer` + `tomas-qa`
- [x] Aplicar 4 ajustes visuales de usuario en P01/P02/P02A (fotos reales `.webp` en lugar de dibujos vectoriales planos, Header desktop `w-full` + `max-w-7xl` y corte diagonal exacto de `Z`, altura uniforme en títulos de `ProductCard` + descuentos variados, y confirmación visual real en `390×844`/`320×568` Light & Dark) + revalidar gates y QA
- [x] Aplicar 6 ajustes de fidelidad 1:1 (`GlassBottomDock` sobre scroll con blur 24px/saturate 180%, tokens `#E2DFDA`/`#1B1B19`/`#9CC22A` y tarjetas cristal, fotos recortadas transparentes `.webp`, Hero integrado sin corte 50/50 + variante oscura y solo 3 puntos en móvil, categorías sin truncado e iconos distintos, SEO `lang="es"` + `<meta name="description">` en `dist/index.html`) + entregar capturas reales `390×844` y `1280×800` (Claro/Oscuro)
- [x] Aplicar calibración fina 1:1 en `440×956` y `390×844` (compactar altura para 2.ª fila visible detrás del dock sin scroll, translucidez `#E4E1DC`/`#191917` + bordes especulares + divisor `|` en SearchBar, 5 categorías en 1 fila sin truncado en `>= 360px`, Hero nítido con transición estrecha 15–20% y CTA `Ver →` alineado a la derecha, dock 0.52 + botón `Z` 52–54px + badge bolsa `top:-4/right:-6` + nitidez `.webp`) + sistema de animaciones `docs/MOTION.md` (`valentina-diseno` + `sebastian-mobile`) + revalidar gates y capturas
- [x] Aplicar calibración final píxel a píxel + corrección de modales sólidos (`AccessibleModal` + `MODAL_SCRIM`) verificada en Chromium por `tomas-qa` (Fase 3 bloqueada en disco)
- **Estado:** complete

### Phase 4: Tanda 2 — Autenticación y Recuperación (P03, P03A, P03B, P04, P04B)
- [x] Delegar a `valentina-diseno` (`docs/DESIGN-FASE4-AUTH.md`) y `andres-arquitecto` (`docs/ARCHITECTURE-FASE4-AUTH.md`) sin tocar archivos bloqueados de Fase 3
- [x] Delegar a `sebastian-mobile` base compartida Auth (`src/types/auth.ts`, `src/services/authService.ts`, `src/components/auth/`, reglas ESLint de aislamiento)
- [x] Delegar a `sebastian-mobile` pantallas aisladas `P03`, `P03A` (popover demo 1-clic) y `P03B` (rol exclusivo + Ley 1581 + Borrador 0 PDFs) con tests
- [x] Delegar a `sebastian-mobile` pantallas aisladas `P04` y `P04B` (OTP 6 dígitos, `aria-describedby`, `isSubmitting`, 5 estados UI) + registro en `PreviewSwitcher`/`App.tsx` y 5 gates en verde
- [x] Ejecutar verificaciones independientes: `gabriel-reviewer` (incluyendo 0 cambios en Fase 3), `elena-seguridad` (Auth/Ley 1581/RBAC) y `tomas-qa` (Chromium Claro/Oscuro móvil y escritorio `<= 100dvh`)
- [x] Cerrar el rediseño móvil posterior con `valentina-diseno`: P03/P04/P04B agrupados en el flujo editorial; P03A y P03B conservados porque ya cumplían
- [x] QA móvil Auth de `tomas-qa`: 20/20 combinaciones en `320×568` y `390×844`, Claro/Oscuro; cero overflow y cero errores de consola; `tsc`, `lint`, `tests`, `export` y `budgets` en verde
- **Estado:** complete

### Phase 5: Tanda 3 — Comprador Núcleo (P10, P11, P11A, P12)
- [x] Delegar a `valentina-diseno` (`docs/DESIGN-FASE5-BUYER-CORE.md`) y `andres-arquitecto` (`docs/ARCHITECTURE-FASE5-BUYER-CORE.md`) sin tocar archivos bloqueados de Fase 3
- [x] Implementar base compartida Comprador (`src/types/buyer.ts`, `src/data/buyerMock.ts`, `src/services/buyerService.ts`, `src/components/buyer/`) y reglas de aislamiento
- [x] Implementar P10, P11, P11A y P12 aisladas, con tests e integración desacoplada en `PreviewSwitcher`/`App.tsx`
- [x] Corregir hallazgos de revisión de código y seguridad; comprobar que las 54 rutas bloqueadas de Fases 3/4 conservan sus hashes
- [x] Pasar los cinco gates: `tsc`, `lint`, `test` (21 suites / 107 tests), `expo export --platform web` (518 módulos) y `check:budgets` (368.29 KiB activos / 1228.8 KiB; export 2970.03 KiB)
- [x] QA Chromium **solo móvil** en 390×844, Claro/Oscuro para P10/P11/P11A/P12 (8/8 estados; `scrollWidth=390`, sin errores ni warnings de consola)
- [x] Guardar capturas en `qa-captures/phase5-<pantalla>-<tema>-390x844.png`
- **Estado:** complete
### Phase 6: Tanda 4 — Comprador Carrito, Checkout y Pagos (P12A, P12B, P12C)
- [x] Confirmar fuente de alcance: no existen documentos dedicados `DESIGN-FASE6/7/8` ni `ARCHITECTURE-FASE6/7/8` en `docs/`; usar `task_plan.md`, `DESIGN.md` y `docs/ARCHITECTURE.md` generales
- [x] Implementar aisladas `p12a-cart/` (cupones, desglose COP/IVA/envío, `ConfirmDialog`), `p12b-checkout/` (vendedor visible, plazo entrega, retracto) y `p12c-payments/` (PCI-DSS pasarela 3DS sin PAN/CVV crudos, PIN entrega `> $300.000`, Step-Up KYC, `isSubmitting`)
- [x] Pasar gates: TypeScript, lint, export y budgets en verde; `npm test` con 24 suites / 126 tests
- [x] Revisión independiente: Gabriel sin hallazgos pendientes; Elena aprueba el flujo mock y registra sus límites preproducción
- [x] QA Tomas: P12 → P12C en móvil, Claro/Oscuro y `320×568`/`390×844`; 8/8 casos, cero overflow/errores; 44 capturas en `qa-captures/phase6-final/`
- [x] Registrar límites del mock: riesgo fijo bajo y Step-Up KYC cubierto solo por unit tests; no hay inyección runtime de fallo/reintento, idempotencia cubierta por tests
- **Estado:** complete

### Phase 7: Tanda 5 — Comprador Postventa y Perfil (P13, P14, P14A, P15, P16, P17, P18, P18A)
- [x] Implementar aisladas `p13-favorites/`, `p14-reservations/`, `p14a-reservation-payment/` y `p15-order-tracking/` (timeline `America/Bogota` + PIN entrega)
- [x] Implementar aisladas `p16-history/`, `p17-notifications/`, `p18-profile/` (scoring, derechos ARCO Ley 1581, canal PQRS con radicado, cierre de sesión sin dark patterns) y `p18a-edit-profile/`
- [x] Verificar favoritos persistentes, reserva P11A → P14, pago P14A sin doble abono y acceso al perfil en P18
- [x] Pasar los cinco gates: TypeScript, lint, export y budgets en verde; `npm test` con 26 suites / 142 tests
- [x] Revisión de Gabriel: aprobó correcciones de idempotencia/estado/dock, sin hallazgos pendientes; Elena aprobó como mock con límites preproducción documentados (pago real/RBAC/PII)
- [x] QA Tomas en móvil `320×568` y `390×844`, Claro/Oscuro: 32/32 casos sin overflow ni errores de consola; 46 capturas con prefijo `fase7-final-*`
- **Estado:** complete

### Ajuste móvil posterior — P10, P18 y P03A (transversal, cerrado)
- [x] Limitar cambios a los cinco archivos autorizados, incluida la reparación de P10 en dos archivos
- [x] Pasar `npm run lint`, `npm test -- --runInBand` (26 suites / 142 tests), `npx expo export --platform web` y `npm run check:budgets`
- [x] QA Tomas: 12/12 combinaciones iniciales pantalla/tema/tamaño en `320×568` y `390×844`, Claro/Oscuro; volver a revisar P10 en sus cuatro estados finales; cero overflow y consola limpia
- [x] Revisión de Gabriel: sin regresiones, con una observación menor no bloqueante sobre foco de teclado
- [x] Revalidar el re-polish dentro de los gates móviles finales de Fase 8, con TypeScript ya verde y P10 comprobado en sus cuatro estados finales
- **Estado:** complete; P10 final se validó en cuatro estados móviles. Solo móvil, conforme al steering del usuario.

### Phase 8: Tanda 6 — Empresa B2B Panel e Inventario (P30, P31, P31A, P31B, P31C)
- [x] Construir el modo móvil de `B2BWorkspaceShell` con navegación Empresa y aislamiento tenant de preview
- [x] Implementar las vistas móviles aisladas P30, P31, P31A, P31B y P31C con mock en RAM, badge `Demo` y CTA de muestra
- [x] Corregir producto 25, colisión de ID y stock; hacer alcanzable con scroll el selector móvil de P31 y evitar solapamiento de chips
- [x] Pasar gates finales: TypeScript, lint, `npm test` (28 suites / 161 tests), Expo export (567 módulos) y budgets (activos 368.29 KiB; dist 3133.70 KiB). Metro reparó la caché inválida mediante full crawl y exportó con exit 0
- [x] Revisión de Gabriel aprobada tras fixes; Elena aprueba como preview mock y documenta límite cliente-side/no producción
- [x] QA Tomas solo móvil: 20/20 estados en `320×568` y `390×844`, Claro/Oscuro; cero overflow y errores de consola; 46 capturas `fase8-mobile-final-*`
- **Estado:** complete — cierre del alcance móvil solicitado; esta pasada no valida escritorio

### Phase 9: Tanda 7 — Empresa B2B Ventas, Reservas y Marketing (P32, P32A, P33, P33A, P34)
- [x] Implementar aisladas `p32-company-orders/` (tabla paginada + Drawer maestro-detalle + aislamiento multi-tenant), `p32a-order-status/` (`ConfirmDialog`), `p33-company-reservations/`, `p33a-reservation-rules/` y `p34-promotions-coupons/`
- [x] Pasar gates locales en verde + revisión independiente (`gabriel-reviewer`)
- **Estado:** complete — cerrada por el usuario el 2026-12-10 (solo móvil).

### Phase 10: Puerta Global Final, Auditoría de Seguridad, QA Runtime E2E y Entrega
- [x] Sincronizar documentación (`DESIGN.md`, `docs/ARCHITECTURE.md`) y verificar gates globales (`tsc`, `lint`, `test`, `expo export --platform web`, `check:budgets`)
- [x] Delegar auditoría integral de seguridad y aislamiento RBAC/PCI-DSS/Ley 1581 a `elena-seguridad`
- [x] Delegar QA E2E en Chromium real con Playwright (`320`, `390`, `768`, `1280`, `1440 px`, Light & Dark, `@axe-core/playwright`, 0 scroll vertical en P01/Auth/P10/P30 escritorio, 0 overflow, 0 botones muertos) a `tomas-qa`
- [x] Cerrar hallazgos si existen, actualizar `progress.md` y entregar proyecto completo al usuario
- **Estado:** complete — como demo web con datos de muestra. Sin dispositivo real, lector de pantalla, dist ni dependencias auditadas.

### Phase 11: Rediseño y Unificación Visual Móvil (Auth y Pantallas Secundarias vs Inicio Aprobado P01)
- [x] Auditoría visual rápida de las 28 carpetas de pantallas móviles actuales y especificación en `docs/AUDIT-VISUAL-MOVIL-UNIFICACION.md` (`valentina-diseno`)
- [x] Tanda 1 de rediseño móvil: `P03`, `P03A`, `P03B`, `P04`, `P04B` y `src/components/auth/` (`sebastian-mobile`) con gates en verde
- [x] Tanda 2 de rediseño móvil: pantallas secundarias desalineadas (`P10–P18A`, `P30–P31C`) y shells `src/components/buyer/` y `src/components/company/` (`sebastian-mobile`) con gates en verde
- [x] Verificación obligatoria en verde (`npx tsc --noEmit`, `npm run lint`, `npm run test`), revisión independiente (`gabriel-reviewer`) y QA visual móvil (`tomas-qa`)
- **Estado:** complete

### Phase 12: Rediseño Creativo Editorial, Saneamiento de Copy Legal y Unificación Total de Color
- [x] Dirección creativa editorial anti-plantilla (`valentina-diseno` con `hallmark` en `docs/REDISEÑO-CREATIVO-ZENVU.md`) y copy humano sin sermones legales (`paula-humana` con `humanizer` en `docs/COPY-HUMANO-ZENVU.md`)
- [x] Tanda A (`sebastian-mobile`): unificación cromática 100% en las 28 pantallas (`#E5E2DC` Claro / `#191917` Oscuro, nuevos tokens `bgSheet`/`bgInput`/`bgModal`, retiro de `getEditorialCanvasColor` y literales dispersos)
- [x] Tanda B (`sebastian-mobile`): rediseño creativo a pantalla completa de Auth (`P03` portada fotográfica `48%/52%`, `P03A–P04B` franja editorial + hoja arquitectónica anclada `flex: 1`) sin caja flotante ni vacío muerto y con copy humano
- [x] Corrección visual tras feedback: P03 compacta su escenario; P03A agrupa redes y pie; P04 acerca el enlace de regreso al CTA; P04B compacta instrucciones y CTA. P03B revisada, sin cambios. Tomas aprobó las 20 combinaciones móviles `320×568`/`390×844`, Claro/Oscuro, sin overflow horizontal ni errores de consola.
- [x] Tanda C móvil dentro del alcance permitido: pulido de `P10`, `P12B–P12C`, `P14`, `P14A`, `P16`, `P18`, `P18A`, `P30` y `P31A`; revisión de `P31B/P31C`; corrección de distribución Auth, P04B, P18A y chips de preview
- [x] Verificación independiente: Gabriel aprobó el flujo normal con observación de ruta directa a P12C; Tomas cubrió Claro/Oscuro en `320×568` y `390×844`, cero overflow horizontal y checkout completo
- [x] Gates de TypeScript, lint, Expo web y budgets en verde
- [x] Gate de tests totalmente verde: 29 suites / 177 tests (2026-12-09)
- [x] P02A: defectos legales corregidos y tests actualizados con autorización del usuario; Gabriel `APROBADO`
- **Estado:** complete — acceso móvil aprobado por el usuario (2026-12-10).

## Decisiones Tomadas
| Decisión | Justificación |
|------|------|
| Opción C confirmada: React Native + TypeScript (Expo SDK 55) con diseño responsive | Pedido explícito del usuario para adaptar luego a tablet/escritorio/web |
| Aplicar sistema oficial v1.2 (`p01 zenvu y todas.jpg`) a las 33 pantallas (jamás el diseño genérico blanco de los wireframes) | Instrucción explícita del usuario + Estándar Maestro v1.2 |
| Mantener todas las pantallas aisladas en `src/screens/<id>-<slug>/` y ejecutar en fases atómicas por dominio/rol (Fases 3–9) | Mantiene contexto limpio, aislamiento verificable por ESLint y calidad auditada fase por fase |

## Errores Encontrados
| Error | Solución |
|------|---------|
| Regresión `R1` en `SwitchSettingRow.tsx` (`nested-interactive`) durante Fase 2 | Resuelta y verificada con `APROBADO` por `gabriel-reviewer` |

## Notas
- Relee este plan antes de decisiones importantes para mantener presente el objetivo aprobado.
- Al cerrar cada fase, guarda el estado en `progress.md` e indica abrir hilo limpio.
- Los wireframes de P03–P34 contienen antipatrones (MAYÚSCULAS, lista demo desplegada en P03A, campos PAN/CVV en P12C) que deben ser transformados al Estándar Maestro v1.2 al implementarse.
