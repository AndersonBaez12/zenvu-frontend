# Plan de Tareas: Frontend ZENVU — 33 Pantallas (React Native + TypeScript Responsive)

Esta es la hoja de ruta visible de toda la tarea y la memoria de trabajo persistente en disco. Actualízala al completar cada fase.

## Objetivo
Construir en `Frontend Zenvu/` una aplicación **React Native + TypeScript (Expo)** responsive con las **33 pantallas** solicitadas (Público P01–P02A, Autenticación P03–P04B, Comprador P10–P18A y Empresa B2B P30–P34), cada una aislada en su propia carpeta bajo `src/screens/` antes de conectarlas, siguiendo estrictamente el Estándar Maestro ZENVU v1.2 y la estética oficial Light & Dark (`p01 zenvu y todas.jpg`), con puerta local en verde y revisión independiente al cierre de cada fase.

## Fase Actual
Fase 3 (calibración final píxel a píxel: glassmorphism real en dock, Hero sin truncado, proporción de fotos y FAB sin solapamiento)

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
- [ ] Aplicar calibración final píxel a píxel (GlassBottomDock con `backdropFilter: blur(24px) saturate(180%)` real y alfa `<= 0.55` en nodo DOM sin hijos opacos + botón `Z` 50×50 centrado + íconos rellenos `20px`, canvas `#E5E2DC`/`#191917`, Hero subtítulo completo sin `...` + CTA `36px` + 3 puntos circulares iguales, fotos más grandes en `ProductCard` con solo 2.ª fila detrás del dock, y `PreviewSwitcher` fuera del área de tarjetas) + verificación Playwright `getComputedStyle(dock)` y capturas finales
- **Estado:** in_progress

### Phase 4: Tanda 2 — Autenticación y Recuperación (P03, P03A, P03B, P04, P04B)
- [ ] Ampliar `DESIGN.md` / contratos TS para flujos de Auth (split layout `100dvh`, popover demo compacto v1.2 §3.1, consentimientos granulares Ley 1581 sin casillas premarcadas, alta vendedor 0 PDFs)
- [ ] Implementar aisladas `p03-auth-landing/`, `p03a-login/`, `p03b-register/`, `p04-password-recovery/`, `p04b-reset-password/` con validación accesible y tests
- [ ] Pasar gates locales en verde + revisión independiente (`gabriel-reviewer` y `elena-seguridad`)
- **Estado:** pending

### Phase 5: Tanda 3 — Comprador Núcleo (P10, P11, P11A, P12)
- [ ] Ampliar mocks/contratos de Comprador (scoring `0.00–5.00` RF-86, pedidos, detalle autenticado con cantidad/reservar/carrito)
- [ ] Implementar aisladas `p10-buyer-dashboard/` (`100dvh` desktop), `p11-buyer-catalog/`, `p11a-buyer-product-detail/`, `p12-buyer-orders/` con 5 estados UI y tests
- [ ] Pasar gates locales en verde + revisión independiente (`gabriel-reviewer`)
- **Estado:** pending

### Phase 6: Tanda 4 — Comprador Carrito, Checkout y Pagos (P12A, P12B, P12C)
- [ ] Implementar aisladas `p12a-cart/` (cupones, desglose COP/IVA/envío, `ConfirmDialog`), `p12b-checkout/` (vendedor visible, plazo entrega, retracto) y `p12c-payments/` (PCI-DSS pasarela 3DS sin PAN/CVV crudos, PIN entrega `> $300.000`, Step-Up KYC, `isSubmitting`)
- [ ] Pasar gates locales en verde + revisión independiente (`gabriel-reviewer` y `elena-seguridad` sobre pagos/PCI-DSS)
- **Estado:** pending

### Phase 7: Tanda 5 — Comprador Postventa y Perfil (P13, P14, P14A, P15, P16, P17, P18, P18A)
- [ ] Implementar aisladas `p13-favorites/`, `p14-reservations/`, `p14a-reservation-payment/` y `p15-order-tracking/` (timeline `America/Bogota` + PIN entrega)
- [ ] Implementar aisladas `p16-history/`, `p17-notifications/`, `p18-profile/` (scoring, derechos ARCO Ley 1581, canal PQRS con radicado, cierre de sesión sin dark patterns) y `p18a-edit-profile/`
- [ ] Pasar gates locales en verde + revisión independiente (`gabriel-reviewer`)
- **Estado:** pending

### Phase 8: Tanda 6 — Empresa B2B Panel e Inventario (P30, P31, P31A, P31B, P31C)
- [ ] Construir primitivo `B2BWorkspaceShell` (Sidebar colapsable + Topbar contextual + `max-w-7xl` en desktop, Bottom Dock Empresa en móvil, aislamiento RBAC multi-tenant)
- [ ] Implementar aisladas `p30-company-dashboard/` (`100dvh` desktop, máx. 3–5 ítems recientes), `p31-company-inventory/`, `p31a-product-form/` (producto personalizado + `tiempoPreparacion`), `p31b-product-media/` (subida 1-clic + `ConfirmDialog`) y `p31c-stock-control/` (tabla paginada + búsqueda diferida)
- [ ] Pasar gates locales en verde + revisión independiente (`gabriel-reviewer` y `elena-seguridad` RBAC/multi-tenant)
- **Estado:** pending

### Phase 9: Tanda 7 — Empresa B2B Ventas, Reservas y Marketing (P32, P32A, P33, P33A, P34)
- [ ] Implementar aisladas `p32-company-orders/` (tabla paginada + Drawer maestro-detalle + aislamiento multi-tenant), `p32a-order-status/` (`ConfirmDialog`), `p33-company-reservations/`, `p33a-reservation-rules/` y `p34-promotions-coupons/`
- [ ] Pasar gates locales en verde + revisión independiente (`gabriel-reviewer`)
- **Estado:** pending

### Phase 10: Puerta Global Final, Auditoría de Seguridad, QA Runtime E2E y Entrega
- [ ] Sincronizar documentación (`DESIGN.md`, `docs/ARCHITECTURE.md`) y verificar gates globales (`tsc`, `lint`, `test`, `expo export --platform web`, `check:budgets`)
- [ ] Delegar auditoría integral de seguridad y aislamiento RBAC/PCI-DSS/Ley 1581 a `elena-seguridad`
- [ ] Delegar QA E2E en Chromium real con Playwright (`320`, `390`, `768`, `1280`, `1440 px`, Light & Dark, `@axe-core/playwright`, 0 scroll vertical en P01/Auth/P10/P30 escritorio, 0 overflow, 0 botones muertos) a `tomas-qa`
- [ ] Cerrar hallazgos si existen, actualizar `progress.md` y entregar proyecto completo al usuario
- **Estado:** pending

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
