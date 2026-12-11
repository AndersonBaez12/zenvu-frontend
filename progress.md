# Registro de Progreso

## Sesión: 2026-12-06

### Estado Actual
- **Fases cerradas y bloqueadas en disco:**
  - Fase 1 — Requisitos, Descubrimiento y Definición de Alcance (`complete`)
  - Fase 2 — Arquitectura, Sistema de Diseño (`DESIGN.md`) y Base Compartida (`complete`, `gabriel-reviewer`: `APROBADO`)
  - Fase 3 — Tanda 1: `P01`, `P02`, `P02A`, `BottomDock.tsx`, `AccessibleModal.tsx`, `SurfaceCard.tsx`, `src/theme/tokens.ts` (`complete`, **29/29 archivos verificados por SHA-256 con 0 diffs**)
  - Fase 4 — Tanda 2: Autenticación y Recuperación `P03`, `P03A`, `P03B`, `P04`, `P04B` (`complete`, `elena-seguridad`: `APROBADO CON OBSERVACIONES MENORES`, `gabriel-reviewer`: `APROBADO CON OBSERVACIONES MENORES`, `tomas-qa`: `APROBADO`)
- **Fases cerradas:** Fases 5, 6 y 7, con sus gates, revisiones y QA cerrados.
- **Estado de continuidad:** fases 5–8 y **Phase 11 (Unificación Visual Móvil)** cerradas y aprobadas. **Fase 9 (`P32`, `P32A`, `P33`, `P33A`, `P34`) sigue pendiente y lista para iniciar en hilo limpio.**
- **Cierre de Phase 11 — Rediseño y Unificación Visual Móvil (2026-12-06):**
  - **Auditoría (`valentina-diseno`):** `docs/AUDIT-VISUAL-MOVIL-UNIFICACION.md` auditó las 28 carpetas móviles frente a `P01` (intacta como referencia).
  - **Tanda 1 — Base cristal + Auth (`sebastian-mobile`):** `getEditorialCanvasColor` en `ScreenContainer` (`#D7CFCC`/`#262626` sin mutar `SEMANTIC_TOKENS`), `Button secondary` cristal, `SwitchSettingRow` sin teal web, tarjetas cristalinas flotantes e inputs `>= 48px` con íconos izquierdos en `P03` (1 sola vista sin scroll), `P03A` (pill compacto demo -> `AccessibleModal` sólido), `P03B` (tarjeta agrupada Ley 1581 con 3 casillas desmarcadas), `P04` y `P04B`.
  - **Tanda 2 — Secundarias Comprador (`P10–P18A`) + Empresa B2B (`P30–P31C`):** nuevo `GlassTextField.tsx` (`>= 48px`, `useId()` fallback `aria-describedby`), `BuyerHeader` sin línea rígida, fotos `.webp` flotantes sin cajas blancas en `BuyerProductCard`/`P11A`/`P12`/`P14`, fix crítico de grilla 2 columnas en `P13`, `P15` con SVG, `P16` KPIs en 2 cols, `P17` sin doble borde, `P18A`/`P12A–C`/`P31A–C` con `GlassTextField`, `CompanyTopbar` con tema + `AccessibilityPopover` sólido y sin título duplicado, `CompanyBottomDock` con blur `24px saturate(180%)` legible y `role="tablist"` directo en `capsule`.
  - **Gates finales:** `npx tsc --noEmit` (0), `npm run lint` (0 errores, 0 warnings), `npm run test -- --maxWorkers=2` (`28/28 suites · 161/161 tests`, exit code 0), `npx expo export --platform web` (0, `578` módulos), `npm run check:budgets` (0). `P01`, `AccessibleModal`, `BottomDock` y `SEMANTIC_TOKENS` intactos por SHA-256.
  - **Verificaciones independientes:** `tomas-qa`: **`APROBADO`** (7 capturas oficiales en `phase11-mobile-redesign-validation.md`, `0` overflow en `390×844` y `320×568`, `0` errores/warnings de consola, `0` HTTP 4xx/5xx); `gabriel-reviewer`: **`APROBADO`** (`0` bloqueantes).

### Cierre de Fase 5 — Comprador Núcleo (2026-12-06)
- **Implementación:** tipos, datos mock, servicio, componentes compartidos, reglas de aislamiento y pantallas aisladas P10, P11, P11A y P12 integradas en el preview/router. Las correcciones de revisión de código y seguridad quedaron aplicadas; las 54 rutas protegidas de Fase 3/4 conservaron sus hashes iniciales.
- **Gates locales:** `npx tsc --noEmit` OK; `npm run lint` OK; `npm test -- --runInBand` OK (21 suites / 107 tests); `npx expo export --platform web` OK (518 módulos); `npm run check:budgets` OK (activos 368.29 KiB / 1228.8 KiB; export 2970.03 KiB).
- **QA runtime móvil de Tomas:** Chromium validó las 8 combinaciones de P10, P11, P11A y P12 en Claro/Oscuro a 390×844. Cada una midió `scrollWidth = clientWidth = 390`, documento `390×844`, 0 errores y 0 warnings de consola. No se realizó QA de escritorio en esta pasada.
- **Interacciones comprobadas:** P11 filtró Laptops a 2 productos y abrió filtros; P11A funcionó sin BottomDock, con el bloque legal antes de las acciones, y la cantidad cambió de 1 a 2; P12 cambió correctamente entre Historial/Reservas y el carrito mostró 2 unidades. En P10 las acciones renderizaron en ambos temas.
- **Capturas:** `qa-captures/phase5-p10-{light,dark}-390x844.png`, `phase5-p11-{light,dark}-390x844.png`, `phase5-p11a-{light,dark}-390x844.png`, `phase5-p12-{light,dark}-390x844.png`.
- **Observación visual móvil:** el dock flotante cubre parcialmente el contenido inferior visible en P10/P11/P12; en P11A el selector de preview muestra el chip `P11A`. Registrar como observación de la composición actual; no se cambió código en esta revisión.
- **Alcance de esta pasada:** solo móvil, como pidió el usuario. Sin cambios de código durante QA.

### Cierre de Fase 6 — Carrito, Checkout y Pagos (2026-12-06)
- **Gates locales:** `npx tsc --noEmit`, `npm run lint`, `npm test` (24 suites / 126 tests), `npx expo export --platform web` y `npm run check:budgets` en verde.
- **Revisiones:** Gabriel no dejó hallazgos pendientes. Elena aprobó la implementación en modo mock y documentó límites preproducción.
- **QA móvil de Tomas:** flujo P12 → P12A → P12B → P12C en Claro/Oscuro, `320×568` y `390×844`; 8/8 casos reportados, sin overflow ni errores. Se guardaron 44 capturas en `qa-captures/phase6-final/`.
- **Límites registrados:** la previsualización de riesgo es fija en nivel bajo; Step-Up KYC solo está cubierto por pruebas unitarias. No hay inyección runtime de pago fallido/reintento; la idempotencia sí está cubierta por tests.

### Cierre de Fase 7 — Comprador Postventa y Perfil (2026-12-06)
- **Gates locales:** los cinco gates (`npx tsc --noEmit`, `npm run lint`, `npm test`, `npx expo export --platform web`, `npm run check:budgets`) quedaron en verde; Jest reportó 26 suites / 142 tests.
- **Revisiones:** Gabriel aprobó las correcciones de idempotencia, estado y dock, sin hallazgos pendientes. Elena aprobó el alcance mock y dejó documentados los límites de pago real, RBAC y tratamiento de PII.
- **QA móvil de Tomas:** matriz P13–P18A en `320×568` y `390×844`, Claro/Oscuro: 32/32 casos, cero overflow y cero errores de consola. Se guardaron 46 capturas con prefijo `fase7-final-*`.
- **Flujos verificados:** favoritos persistentes; reserva desde P11A hasta P14; pago P14A sin doble abono; acceso y recorrido de perfil mediante P18.

### Cierre de Fase 8 — Panel e Inventario B2B, alcance móvil (2026-12-06)
- **Pantallas:** P30, P31, P31A, P31B y P31C; `B2BWorkspaceShell` móvil, mock en RAM, badge `Demo`, CTA de muestra y aislamiento por tenant.
- **Correcciones funcionales:** producto 25, colisión de ID, disponibilidad/stock y selector móvil con scroll alcanzable.
- **Gates finales:** `npx tsc --noEmit`, `npm run lint`, `npm test` (28 suites / 161 tests), `npx expo export --platform web` (567 módulos) y `npm run check:budgets` en verde; activos 368.29 KiB y export 3133.70 KiB. Metro reparó una caché inválida con full crawl y el export terminó con exit 0.
- **Revisiones:** Gabriel aprobó tras los fixes. Elena aprobó el preview mock y dejó claro que el aislamiento es cliente-side y no equivale a producción.
- **QA móvil de Tomas:** 20/20 estados en `320×568` y `390×844`, Claro/Oscuro, cero overflow y cero errores de consola. El selector de P31 es alcanzable con scroll y los chips no se superponen. Capturas con prefijo `fase8-mobile-final-*`.
- **Alcance:** se cierra la validación móvil conforme al steering del usuario; no se amplía esta pasada a desktop.

### Cierre del rediseño móvil posterior de Auth (2026-12-06)
- **Diseño (`valentina-diseno`):** agrupó P03/P04/P04B en el flujo editorial móvil; P03A y P03B se conservaron porque ya cumplían el diseño requerido.
- **QA runtime (`tomas-qa`):** 20/20 combinaciones validadas en Chromium: cinco pantallas Auth, Claro/Oscuro, `320×568` y `390×844`; cero overflow horizontal y cero errores de consola.
- **Gates:** `npx tsc --noEmit`, `npm run lint`, `npm test`, `npx expo export --platform web` y `npm run check:budgets` en verde.
- **Sin cambios de arquitectura/tokens ni de Fase 3:** el ajuste se limitó al rediseño móvil autorizado y respetó las pantallas Auth existentes.

### Cierre del ajuste móvil posterior — P10, P18 y P03A (2026-12-06)
- **Alcance de código:** cambios funcionales limitados a los cinco archivos autorizados, incluida la reparación de P10 en dos archivos.
- **Gates del ajuste:** lint, tests seriales (26 suites / 142 tests), Expo export y budgets quedaron en verde en su pasada; el `npx tsc --noEmit` estaba entonces bloqueado por el scaffold `B2BWorkspaceShell.tsx`. El scaffold se corrigió después y el typecheck general quedó verde en el cierre móvil de Fase 8.
- **QA móvil de Tomas:** los estados iniciales de P10/P18/P03A pasaron 12/12 combinaciones de pantalla/tema/tamaño (`320×568`, `390×844`, Claro/Oscuro); luego P10 se volvió a validar en sus 4 estados finales. Cero overflow y consola limpia.
- **Revisión de Gabriel:** sin regresiones; quedó una observación menor no bloqueante sobre foco de teclado.
- **Estado:** re-polish móvil cerrado y revalidado con los gates finales de Fase 8; P10 quedó comprobado en sus cuatro estados finales. Solo se revisó móvil por steering del usuario.

### Validación estructural previa de Auth (2026-12-06)
- **Código Auth:** revisión encontró que `AuthBrandLockup` ya renderiza el emblema SVG oficial (`Z`, wordmark `Z ≡ N V U`, `Crafted for few`) sin disco circular, y que `AuthMobileLayout`/`AuthMobileSheet` ya componen hero sobre canvas con hoja inferior anclada. No hizo falta modificar código de Auth ni pantallas; solo se actualizó este registro.
- **Móvil Chromium:** P03, P03A, P03B, P04 y P04B revisadas en Claro/Oscuro a `320×568` y `390×844`; gap hero-hoja medido `0px` en P03/P03B, scroll vertical interno cuando el formulario lo requiere y `0px` overflow horizontal en los casos revisados.
- **Desktop Chromium:** las cinco pantallas verificadas en Claro/Oscuro a `1280×800`; split `1160×684` con panel editorial de `684px` y columna de formulario de `448px`, documento dentro del viewport y sin overflow. P03B también se midió en Claro/Oscuro a `1440×900`: split `1220×748` en `(110,100)`, formulario `448×666`, sin scroll interno ni overflow.
- **Modal de accesibilidad Auth:** panel Claro/Oscuro sólido, opacidad `1`, sin `backdrop-filter`, sobre `MODAL_SCRIM` (`rgba(0,0,0,0.55)`). Textos en formato oración.
- **Puertas de calidad de esta pasada:** `npx tsc --noEmit` OK; `npm run lint` OK (0 warnings); `npm test` OK (19 suites / 92 tests); `npx expo export --platform web` OK (481 módulos); `npm run check:budgets` OK (WebP `348.16 KiB`, activos `368.29 KiB`, export `2851.47 KiB`).
- **Integridad Fase 3:** SHA-256 inicial/final idéntico en los 29 archivos bloqueados. El `git diff --stat` global ya contenía diferencias Fase 3 previas al retomar; su lista/hash no cambió por esta pasada. No se tocó código de Fase 3.
- **Limitación QA:** Chromium reportó un único `404` de `/favicon.ico` del servidor estático, sin errores de interfaz ni warnings. Capturas Auth en `qa-captures/auth-*`.
- **Rama:** `feat/fase-4-auth`, creada desde el checkpoint local porque no existía rama local/remota con ese nombre; se conservaron intactos los cambios previos del workspace.

### Cierre Definitivo de Fase 4 (P03, P03A, P03B, P04, P04B)
- **Documentos de fase:** `docs/DESIGN-FASE4-AUTH.md` (`valentina-diseno`) y `docs/ARCHITECTURE-FASE4-AUTH.md` (`andres-arquitecto`).
- **Base compartida Auth (`sebastian-mobile`):** `src/types/auth.ts`, `src/utils/authValidation.ts`, `src/services/authService.ts` (`MockAuthService` con TTL 10 min, revocación al reenviar, máx. 5 intentos `RATE_LIMITED`, consumo único, anti-enumeración y CSPRNG), `src/services/authPresets.ts`, `src/components/auth/` (`AuthSplitShell`, `AuthEditorialPanel`, `AuthShellHeader`, `AuthTextField`, `AuthCheckbox`, `AuthOtpInput`, `AuthStepper`, `PasswordStrengthMeter`, `AuthSkeleton`, `AuthNoticeBanner`, `AuthIcons`) y matriz ESLint de aislamiento de 8 pantallas + bloqueo anti-storage (`AsyncStorage`, `localStorage`, `sessionStorage`, `indexedDB`, `cookie`).
- **5 pantallas aisladas (100% `< 350` LOC, `strict: true`, `0 any`, formato oración):**
  - `src/screens/p03-auth-landing/` (`P03AuthLandingScreen`, `TermsSummaryModal`)
  - `src/screens/p03a-login/` (`P03ALoginScreen`, `LoginFormFields`, `DemoRolePopover` en `AccessibleModal` sólido, `SocialAuthRow`)
  - `src/screens/p03b-register/` (`P03BRegisterScreen`, `RegistrationRoleSelector` `buyer` XOR `seller`, `RegisterStepPersonal` con aviso borrador `0 PDFs`, `RegisterStepVerification` con 3 casillas Ley 1581 desmarcadas por defecto, `RegisterStepComplete`, `Ley1581Modal` con responsable `ZENVU S.A.S.` y `privacidad@zenvu.co`)
  - `src/screens/p04-password-recovery/` (`P04PasswordRecoveryScreen`, respuesta neutra anti-enumeración)
  - `src/screens/p04b-reset-password/` (`P04BResetPasswordScreen`, `OtpVerificationBlock`, `ResetPasswordFields`, `emptyState` sin solicitud previa y limpieza estricta de secretos/PII en RAM)
- **Integración desacoplada:** `src/preview/previewConfig.ts`, `src/preview/AuthPreviewRouter.tsx`, `src/preview/PreviewSwitcher.tsx` (agrupado en Fase 3 y Fase 4, oculto en `p01-home`, esquina inferior derecha en Auth móvil sin solapar headers) y `App.tsx` (conectando `onLoginToBuy` de P02A -> `p03-auth-landing` sin tocar `P02A`).
- **Validación visual entregada:** 5 capturas oficiales en el artefacto `fase4-auth-visual-validation.md`.

### Resultados de Pruebas y Auditorías (Fase 4 Final)
| Prueba / Auditoría | Resultado esperado | Resultado real | Estado |
|------|---------|---------|------|
| Integridad SHA-256 Fase 3 (29 archivos) | `0` diffs | `checked=29 diffs=0` | OK |
| `npx tsc --noEmit` | Exit code 0, 0 errores, 0 `any` | Exit code 0, 0 errores | OK |
| `npm run lint` | Exit code 0, 0 errores, 0 warnings | Exit code 0, 0 errores, 0 warnings | OK |
| `npm test` | Exit code 0, todas las suites en verde | 19 suites / 92 tests en verde | OK |
| `npx expo export --platform web` | Exit code 0, `dist/` actualizado | Exit code 0 (`481 modules`) | OK |
| `npm run check:budgets` | Exit code 0 (`<= 1.20 MB` activos) | Exit code 0 (`348.16 KiB` WebP / `368.29 KiB` activos; `2851.47 KiB` export) | OK |
| Auditoría Red Team (`elena-seguridad`) | `APROBADO` (0 Críticos/Altos/Medios) | `APROBADO CON OBSERVACIONES MENORES` (0/0/0) | OK |
| Revisión de código (`gabriel-reviewer`) | `APROBADO` + 0 cambios Fase 3 | `APROBADO CON OBSERVACIONES MENORES` (0/0/0) | OK |
| QA Visual y E2E Chromium (`tomas-qa`) | `APROBADO` en Claro/Oscuro móvil y desktop | `APROBADO` (`0` console/HTTP errors, `<= 100dvh`) | OK |

### Observaciones Menores Diferidas (no bloqueantes, pre-producción)
- `H-07` (`P03ALoginScreenProps` / `AuthService`): antes de conectar producción NestJS real, hacer `onSelectDemoPreset` opcional y separar `loginWithDemoPreset` en `DemoAuthService extends AuthService`.
- `AuthPreviewRouter.tsx`: restringir `hasActiveRecovery` eliminando `Boolean(prefillEmail)` para aún mayor estrictez UX en saltos manuales desde `PreviewSwitcher`.
- `LoginFormFields.tsx` / `ResetPasswordFields.tsx`: enlazar `onSubmitEditing` con `inputRef` para avanzar foco en teclados nativos.

### Punto de Retoma — Fase 9 pendiente
1. Mantener **bloqueo estricto** sobre Fase 3 (`P01`, `P02`, `P02A`, `BottomDock`, `AccessibleModal`, `SurfaceCard`, `tokens.ts`) y no modificar su layout, arquitectura ni tokens.
2. El alcance móvil de Fase 8 quedó cerrado con el typecheck general y los demás gates en verde. Fase 9 permanece pendiente y no se ha iniciado.
3. No existen documentos dedicados `DESIGN-FASE6/7/8` ni `ARCHITECTURE-FASE6/7/8` en `docs/`. El alcance disponible está en `task_plan.md`, `DESIGN.md` y `docs/ARCHITECTURE.md` generales.
4. Próxima tanda, solo cuando se autorice: **Fase 9**, ventas/reservas/marketing B2B (`P32`, `P32A`, `P33`, `P33A`, `P34`).

### Revisión estructural Auth (2026-12-06)
- La revisión previa encontró que `AuthBrandLockup`, `AuthMobileLayout`/`AuthMobileSheet`, `AuthSplitShell` y `AuthEditorialPanel` ya contaban con el emblema SVG sin fondo circular y la hoja móvil anclada.
- **Estado:** esta nota queda supersedida por el cierre posterior del rediseño móvil de Auth registrado arriba (20/20 combinaciones); Fases 6–8 están cerradas en el alcance móvil y Fase 9 sigue pendiente.

### Rediseño creativo móvil Phase 12 — Revisión y cierre parcial (2026-12-07)
- Auth `P03–P04B`: composición móvil mejor distribuida; se conserva `AuthBrandLockup`, rutas, validaciones y estructura funcional.
- Tanda C autorizada: se pulieron `P10`, `P12B–P12C`, `P14`, `P14A`, `P16`, `P18`, `P18A`, `P30` y `P31A`; se corrigieron el espacio superior de `P04B`, el desbordamiento del correo a 320 px y la superposición del selector de preview en P30/P31A. `P31B/P31C` se revisaron y no requirieron cambios.
- Funcionalidad comprobada: el checkout normal lleva destinatario, dirección y correo desde P12B a P12C y al pedido; P16 calcula compras desde pedidos no cancelados; el modal de ayuda no confirma envíos sin callback exitoso; P10 solo indica correo verificado cuando existe esa verificación.
- QA Tomas en Chromium: 16 pantallas en `390×844` Claro/Oscuro y 9 formularios densos en `320×568` Claro/Oscuro; cero overflow horizontal, sin errores de consola ni avisos de accesibilidad en las 15 rutas de comprador inspeccionadas. Flujo P12A→P12B→P12C→pedido completado y visible en historial.
- Revisión Gabriel: aprobada para el flujo normal; queda la observación de que P12C abierto directamente permite continuar sin dirección porque la entrega es opcional en esa ruta. El checkout habitual desde P12B sí lleva los datos.
- Gates: `npx tsc --noEmit` OK; `npm run lint` OK; `npx expo export --platform web` OK (586 módulos); `npm run check:budgets` OK (370.57 KiB activos / 1228.80 KiB; export 3171.45 KiB). `npm test` **no está verde**: 158/161 tests, 26/28 suites; dos aserciones de P02A protegida y una expectativa fija de P16 (`$ 5.098.000`) que no coincide con la suma actual de pedidos no cancelados (`$ 4.817.900`). No se editaron tests aprobados.
- Capturas: `qa-captures/phase12-mobile-final-*` y `qa-captures/phase12-mobile-qa-p03-*`. Preview local responde HTTP 200 en `http://127.0.0.1:4173/`.
- Fase 3 quedó fuera de esta tanda. El árbol de trabajo contiene otros cambios acumulados de fases anteriores; este registro no afirma que el diff global esté limpio de esas rutas.
- **Estado:** rediseño visual solicitado completado en el alcance permitido; Phase 12 sigue `in_progress` hasta resolver la puerta completa de tests y el ítem P02A bajo bloqueo. No iniciar Phase 9 sin confirmación visual del usuario.

### Corrección visual Auth tras feedback del usuario (2026-12-07)
- Se reconoció que la pasada previa había priorizado arreglos funcionales/responsive y no había eliminado los huecos visibles que motivaron el pedido.
- Cambios perceptibles: P03 compacta el escenario editorial para mostrar CTA y enlaces en móvil compacto; P03A agrupa proveedor social y enlaces del pie, con scroll comprobado a 320 px; P04 coloca “Volver a iniciar sesión” 8 px después de “Enviar código”; P04B compacta la tarjeta y deja el CTA 20 px después de los pasos. P03B se revisó y quedó intacta por tener una composición compacta.
- Archivos de pantalla ajustados: `src/components/auth/AuthEditorialCover.tsx`, `src/screens/p03a-login/P03ALoginScreen.tsx`, `src/screens/p04-password-recovery/P04PasswordRecoveryScreen.tsx` y `src/screens/p04b-reset-password/P04BResetPasswordScreen.tsx`.
- Tomas comparó antes/después y aprobó las 20 combinaciones de P03, P03A, P03B, P04 y P04B a `320×568`/`390×844`, Claro/Oscuro; cero overflow horizontal y cero errores de consola. En P03A a 320×568, el CTA principal está visible al inicio y los enlaces del pie se alcanzan con scroll.
- Verificación local focal: `npx tsc --noEmit`, `npm run lint` y 5 suites Auth (13 tests) en verde. El resultado global previo de `npm test` permanece en 158/161; no se modificaron tests.
- Capturas antes/después y estados desplazados: `qa-captures/phase12-before-*`, `qa-captures/phase12-after-*` y `qa-captures/auth-verify-*`.

### Retoma — reparación de P03 (2026-12-09)
- P03 tenía una edición a medias (`actionsBlock` usado antes de declararse; sin CTAs en móvil). Corregido reordenando declaraciones (`sebastian-mobile`).
- Gates: `tsc`, `lint`, `expo export` y `check:budgets` en verde; Jest 158/161. Fallan 2 tests de P02A (esperan la tarjeta anterior) y 1 de P16 (total esperado erróneo; correcto `$ 4.817.900`).
- Gabriel: P03 aprobada con observaciones; **requiere cambios** en `ProductLegalNoticeCard.tsx` y `BuyerLegalCard.tsx` (plazo de preparación inventado por defecto; aviso de retracto puede contradecir la tarjeta).
- Tomas (P03, `320×568`/`390×844`, Claro/Oscuro): botones funcionan, 0 errores y 0 overflow horizontal; en `320×568` "Crear cuenta" queda cortado 9 px y los enlaces requieren scroll.
- **Pendiente de decisión del usuario:** actualizar tests de P02A/P16 y corregir los defectos legales (P02A está bajo bloqueo de Fase 3). Fase 9 no iniciada.

### Cierre de los defectos legales y del gate de tests (2026-12-09)
- Autorizado por el usuario: P02A (bajo bloqueo de Fase 3), P11A y tests de P02A/P16.
- Corregidos el plazo de preparación inventado y los avisos contradictorios; fuente única en `src/components/catalog/resolvePurchaseConditions.ts`.
- Gates en verde: `tsc`, `lint`, Jest 29 suites / 177 tests, `expo export`, `check:budgets`. Gabriel: `APROBADO`. Sin QA en navegador de P02A/P11A.
- Pendientes: (alta, latente) checkout y detalle de pedido usan el aviso del vendedor y no el del producto; (media) decidir si la excepción de retracto depende solo del producto o también de la política; (baja) `deliveryPromiseText` del vendedor puede contradecir `tiempoPreparacion`.

### Checkout y detalle de pedido — misma regla legal (2026-12-09)
- Regla movida a `src/utils/resolvePurchaseConditions.ts`; condiciones por producto en resumen, modal, pedido y huella de pago.
- Gates en verde: `tsc`, `lint`, Jest 30 suites / 185 tests, `expo export`, `check:budgets`. Gabriel: `APROBADO`.
- Tomas (móvil): **NO APROBADO**. Los modales largos no hacen scroll (`AccessibleModal.tsx`, bajo bloqueo de Fase 3) y cortan texto legal en P02A/P11A (320×568), P12B mixto y detalle de pedido (también 390×844).
- Pendientes: título "Plazo máximo de entrega" de `CheckoutParts.tsx` muestra la promesa estimada; detalle sin retracto en pedidos sin productos a pedido; regla `producto || política` sin decidir; "Subtotal" de `OrderDetailModal.tsx` usa el total (visto en código).

### Scroll de modales y título del checkout (2026-12-09)
- Autorizado por el usuario: `AccessibleModal.tsx` (bloqueo de Fase 3). `flexShrink` en las dos capas de la tarjeta; checkout titula "Entrega estimada".
- Gates en verde (Jest 30 suites / 185 tests). Gabriel: `APROBADO`. Tomas: `APROBADO` en los casos bloqueados, `320×568`/`390×844`, Claro/Oscuro (sobre un export propio; una regla de permisos le impidió leer `dist/`). Sin prueba en teléfono real.
- Menores abiertos: X y "Entendido" comparten testID; modal "a pedido" titulado "Garantía y devoluciones"; cualquier vendedor de P12B abre el modal con todos los productos; `OrderDetailModal` usa el total como subtotal; detalle sin retracto en pedidos estándar; regla `producto || política` sin decidir.

### Rediseño móvil V2, tanda 1: acceso y registro (2026-12-09)
- El usuario calificó P03/P03A como mal distribuidas y poco creativas. Dirección en `docs/REDISENO-MOVIL-V2.md`; implementadas P03, P03A, P03B, P04, P04B (`AuthStage` + mostrador).
- Gates en verde (31 suites / 188 tests). Gabriel: `APROBADO`. Sin prueba en dispositivo ni lector de pantalla.
- Pendiente de visto bueno del usuario antes de la tanda 2: P14A, P16, P18A, P31B.
- Menores: fallo de reenvío no anunciado si hay errores de campo (P04B/P03B); `.webp` originales de audífonos y control conservan halo fuera de Auth; código muerto en `components/auth`.

### Acceso con "la rueda" y logo oficial (2026-12-09)
- Aprobado por el usuario el prototipo `docs/propuestas-acceso/e.html` (descartadas A-D). Preferencia: minimalista, de diseñador industrial, interactivo, con tokens existentes.
- P03 (rueda de categorías) y P03A (medidor al escribir) implementadas. `ZenvuLogo` redibujado según `Estandares zenvu/p01 zenvu y todas.jpg` (afecta a toda la app, incluido el dock).
- Pendiente: llevar el mismo lenguaje a P03B, P04, P04B y luego P14A, P16, P18A, P31B; probar en dispositivo; Z antigua en `AuthBrandLockup.tsx` (escritorio); skeleton de carga con el diseño anterior; actualizar `DESIGN.md`.

### Acceso móvil aprobado (2026-12-10)
- P03, P03A, P03B (pasos 1 y 2), P04 y P04B con `AuthGreeting` según `docs/propuestas-acceso/` (`x`, `q`, `p`); la rueda se eliminó. Escritorio sin cambios.
- P03: el espacio sobrante ya no queda entre el saludo y los botones. El usuario aprobó.
- Verificado: `expo export` web y `check:budgets` en verde. Sin prueba en dispositivo ni lector de pantalla.
- Abierto: P03 se desplaza 18 px a 375×812; `accessWheelAndGauge.test.tsx` conserva el nombre viejo (tiene pruebas del login).
- Sigue: Fase 9, empezando por el boceto de P32.

### Fase 9: P32 pedidos (2026-12-10)
- Programada `p32-company-orders` (pestañas por estado, tarjetas como las del comprador, datos de muestra). Cabecera y barra de empresa en móvil quedan iguales a las de la app (logo centrado, cristal con botón Z).
- Verificado: tsc, lint, Jest 33 suites / 194 tests, expo export, check:budgets; P32 vista a 375x812 en oscuro.
- Pendiente: visto bueno del usuario; P32A; entrada en el menú de escritorio; P30 dice 15 por preparar y P32 muestra 4 (dato de muestra).

### Fase 9: P32A estado del pedido (2026-12-10)
- P32 aprobada. Programada `p32a-order-status` con boceto aprobado (`docs/propuestas-pedidos/p32a.html`). Regla aprobada: el pedido solo avanza, no salta de Por preparar a Entregado, y Enviado/Entregado piden confirmacion (`src/utils/companyOrderStatus.ts`).
- Tarjeta compartida `CompanyOrderCard`. Verificado: tsc, lint, Jest 197, export, budgets y flujo en navegador a 375x812.
- Pendiente: visto bueno del usuario; luego P33.

### Fase 9: P33 reservas (2026-12-10)
- P32A aprobada. Programada `p33-company-reservations` con boceto aprobado; se entra desde la casilla Reservas de P30. Abonos de muestra en `MOCK_COMPANY_RESERVATION_RULES`.
- Verificado: tsc, lint, Jest 198, export, budgets y navegador a 375x812.
- Pendiente: visto bueno del usuario; P33A (boceto) y P34.

### Fase 9: P33A condiciones y abonos (2026-12-10)
- P33 aprobada. Programada `p33a-reservation-rules` con boceto aprobado. Reglas aprobadas: abono > 0 y menor que el precio si la reserva esta activa; los cambios solo aplican a reservas nuevas (aun no hay modelo de reservas que lo exija).
- Verificado: tsc, lint, Jest 200, export, budgets y navegador a 375x812.
- Pendiente: visto bueno del usuario; boceto de P34.

### Fase 9: P34 promociones y cupones (2026-12-10)
- P33A aprobada. Programada `p34-promotions-coupons` (solo ver, boceto aprobado); se entra desde la casilla Promociones de P30. Ofertas de muestra con fecha fija en la vista previa.
- Verificado: tsc, lint, Jest 37 suites / 201 tests, export, budgets y navegador a 375x812 (oscuro).
- Pendiente: visto bueno de P34; revision independiente de Fase 9; escritorio sin entradas de menu para P32-P34; sin crear/editar ofertas.

### Fase 9: revision independiente (2026-12-10)
- `gabriel-reviewer`: NO APROBADO. Corregidos: casillas de P30 (area tactil y foco), scroll heredado entre pantallas, pestana de P32 al volver, texto de la hoja de P32A; pruebas nuevas. Jest 38 suites / 203, tsc, lint, export, budgets en verde. Sin segunda revision.
- Abierto (requiere decision): precio que baja por debajo del abono; `product.reservationEnabled` (P31A) y regla de P33A son independientes. Menor: KPI de P30 fijos (15 por preparar / 8 envios).

### Fase 9: reserva con una sola fuente (2026-12-10)
- Aprobado por el usuario: la reserva solo se enciende en P33A; P31A muestra el estado y enlaza; si el precio baja hasta el abono o menos, se desactiva con aviso.
- Verificado: tsc, lint, Jest 39 suites / 206, export, budgets. Sin segunda revision independiente.
- Menor abierto: KPI fijos de P30 (15 por preparar / 8 envios); menu de escritorio sin P32-P34.

### Fase 9 cerrada (2026-12-10)
- El usuario la dio por cerrada. Alcance: movil. Cambios sin commit.
- Pasa a Fase 10: KPI fijos de P30, menu de escritorio sin P32-P34, sin prueba en dispositivo ni lector de pantalla, sin segunda revision tras las correcciones.

### Pendientes de Fase 9 (2026-12-10)
- Cifras de P30 ahora salen de pedidos, ofertas y reglas reales (casilla "Reservas" pasa a "Con reserva"; ventas del mes sigue de muestra). Menu de escritorio con Pedidos, Reservas y Promociones. Gates en verde (206 tests).
- Boceto de escritorio de P32 (tabla + panel lateral) en docs/propuestas-pedidos/p32-escritorio.html: pendiente de aprobacion; despues va la auditoria.

### Fase 10: tabla de pedidos y auditoria (2026-12-10)
- P32 escritorio: tabla paginada (10) y panel lateral desde 1200 px. Jest 40 suites / 207.
- `elena-seguridad`: APROBADO solo como demo con mocks. Abierto: preview `?screen`, selector y accesos demo sin control de entorno (bloquea produccion). No revisados por permisos: dist/ y package-lock (sin npm audit).
- .gitignore: excluidos artefactos locales.
- Para backend: password/OTP, limites de reintento, rol, tenant/RLS, transiciones y stock, importes, 3DS/KYC, idempotencia.

### Fase 10: vista previa solo en desarrollo (2026-12-10)
- `?screen=`, selector de pantallas y "Cuentas de prueba" solo con __DEV__. Jest 41 suites / 208; comprobado en el build que el acceso demo no queda.
- Sigue abierto: el login mock acepta cualquier contrasena de 8+ (requiere backend).

### Fase 10: QA en navegador y documentos (2026-12-10)
- `tomas-qa`: NO APROBADO. Corregidos: cambios de producto sin guardar (P31A), foco/Escape del panel de P32, Volver en escritorio, nombre del comprador en P18, texto de P12C. Verificados en navegador los dos primeros; tsc, lint, 208 tests, export y budgets en verde. Sin segunda pasada de QA.
- Sin probar: guardados de P31A/B/C y P33A en navegador, estados carga/error/offline, alto contraste, texto ampliado, lector de pantalla, dispositivo real.
- DESIGN.md seccion 10 y ARCHITECTURE.md seccion 9 anadidas.

### Fase 10: pruebas finales (2026-12-10)
- Recorrido de 33 pantallas en 320, 390, 768, 1280 y 1440, claro y oscuro; axe-core (WCAG 2.x A/AA) en 390 y 1440: 0 desbordes, 0 errores de consola, 0 violaciones tras corregir el radio de P14A.
- Sin scroll vertical en P01, acceso, P10 y P30 de escritorio (P30 a 3 columnas; la tarjeta de acceso de escritorio ya no se desliza al entrar, solo aparece).
- P04PasswordRecovery fallo una vez en la suite completa y paso al repetirlo: vigilar.

### Empresa: P34A, P34B, P35, P35A, P36 (2026-12-10)
- Boceto aprobado (docs/propuestas-pedidos/lote-empresa.html) y programadas. P34 gana crear promocion/cupon; "Enviado" pasa por el despacho (P35); guias desde Enviados; Perfil en barra y menu. Sin estado "En reparto".
- Verificado: tsc, lint, Jest 42 suites / 212, export, budgets y navegador 375x812 (oscuro); despacho probado. Sin axe ni escritorio en estas cinco; sin revision independiente.
- Pendiente: admin P50-P54B (12) y modos nuevos de P99.

### Administrador: P50, P51, P51A, P52, P52A (2026-12-10)
- Boceto aprobado (docs/propuestas-pedidos/lote-admin1.html) y programadas. Barra: Panel, Usuarios, Z (Empresas), Categorias, Auditoria. Usuarios y Auditoria aun avisan "siguiente etapa". Rechazar es definitivo; solo se eliminan categorias sin productos.
- Barra, cabecera y piezas de formulario ahora son compartidas (components/navigation, components/ui/FormParts). Se entra por ?screen= o el selector de vistas; el login demo no tiene rol administrador. Permisos solo en el mock: falta backend.
- Verificado: tsc, lint, Jest 43 suites / 216, export, budgets, navegador 375x812 oscuro y P50 a 1280. Sin axe ni revision independiente.
- Pendiente: P53-P54B (7) y modos nuevos de P99.

### Administrador: P53 a P54B (2026-12-10)
- Boceto aprobado (docs/propuestas-pedidos/lote-admin2.html) y programadas. La barra y las cifras del panel ya llevan a sus pantallas. Sin "variables tecnicas". Nadie cambia su propia cuenta; Administrador no pierde el permiso de usuarios; roles base no se eliminan; mantenimiento pide confirmacion.
- Permisos, mantenimiento y cierre por inactividad son solo demo: no se aplican en ninguna parte; falta backend.
- Verificado: tsc, lint, Jest 43 suites / 219, export, budgets y navegador 375x812 oscuro. Sin axe, claro, escritorio ni revision independiente en estas siete.
- Pendiente: modos nuevos de P99; revision final de accesibilidad y escritorio.

### Accesibilidad: modo lectura y texto grueso (2026-12-10)
- Boceto aprobado (docs/propuestas-pedidos/lote-accesibilidad.html), programado con muestra en el panel. Apagados por defecto; afectan toda la app, incluidas P01/P02/P02A (autorizado). Las preferencias guardadas antes se conservan.
- Texto grueso actua desde la tipografia base: donde un componente fija su propio peso el cambio es leve.
- Verificado: tsc, lint, Jest 44 suites / 222, export, budgets; navegador 375x812 con ambos modos en inicio (sin desborde horizontal) y P53C.
- Pendiente: revision de accesibilidad (axe), modo claro y escritorio de las 17 pantallas nuevas; sin commit.

### Revision de las 17 pantallas nuevas (2026-12-10)
- Barrido con axe (WCAG 2.2 AA): 17 pantallas a 320/390/768/1280/1440 claro y oscuro, 10 hojas emergentes, letra 200% con modos y alto contraste: 241 cargas, 0 violaciones y 0 errores de consola.
- Corregido: etiquetas de barra que no cabian a 320 (Categorias, Auditoria e Inventario, esta previa), botones de P50 con letra 200%, y las cinco de empresa centradas a 720 en escritorio.
- Quedan a todo el ancho en escritorio las pantallas de empresa anteriores. Sin dispositivo real ni lector de pantalla. Sin commit.

### Auditoria con el Estandar Maestro v2.0 (2026-12-10)
- Barrido de 50 pantallas, 5 anchos, claro y oscuro, letra 200% y espaciado WCAG 1.4.12: 0 violaciones axe, 0 desbordes, 0 errores de consola, sin mayusculas sostenidas, justificado ni cursivas.
- Corregido: textos bajo 12 px (insignias de estado, contadores de bolsa y carrito, pasos de registro, categorias de P01); un solo h1 por vista (subtitulos de admin a nivel 2, titulo de barra superior solo es h1 si la pantalla no trae uno); pestaña Categorias a 320 px; cifras tabulares en toda la tipografia; tres textos reescritos.
- Pendiente de decision: H1 movil en 22 px (el estandar pide 28 a 36); nombres largos truncados con puntos suspensivos al forzar espaciado 1.4.12; paginacion numerada en tablas B2B/Admin; restauracion de scroll; ARCO, PQRS y Didit no existen aun como pantallas.
- Titulo de pantalla (h1) subido a 28 px tambien en movil; barrido de 50 pantallas sin desbordes ni cortes nuevos.

### Cumplimiento total del Estandar v2.0 (2026-12-10)
- Paginacion numerada (10/25/50, conteo, paginas) con filtros y pagina en la URL: P32, P51, P53A, P54A. Componente ui/Pagination y hook useUrlState.
- Cargar mas en P02 y P11 (24 movil / 48 escritorio, conteo anunciado) y retorno a la misma posicion del listado (useScrollMemory).
- Foco: scroll-padding en el scroll de comprador para que la barra inferior no tape el foco; enlace Saltar al contenido por encima de la cabecera.
- P36A Activar la tienda (Plan Escudo): RUES por NIT, identidad con Didit (consentimiento biometrico aparte), QR propio verificado con OpenCV, RUT PDF/JPG/PNG max 5 MB, cuenta bancaria al primer retiro. Pruebas en storeActivation.test.ts y qrCode.test.ts.
- Tagline del logo a 12 px; pestanas de P16 apiladas con letra grande.
- JS del export: 1.49 MB sin comprimir, 385 KiB gzip (el estandar pide 450 KiB de JS inicial; requiere partir el paquete si se mide sin comprimir).

### Core Web Vitals sobre dist (2026-12-10, mediana de 3)
- Escritorio: LCP 244 ms, CLS 0.006.
- Movil simulado (4G lento, CPU x4): LCP ~8.0 s, CLS 0.009, bloqueo ~0.6-0.8 s.
- Causa principal: App.tsx no pinta nada hasta cargar 6 TTF (1526 KiB). Sin esperar fuentes: LCP 3.9 s. Pendiente de decision.
- El foco "tapado" en P31 era la etiqueta Vista: Pxx, que solo existe en __DEV__.

- Fuentes sin bloqueo (web, display swap + respaldo del sistema): titulo visible 7.4 s -> 3.4 s, LCP 8.1 -> 6.2 s, CLS 0.010.
- Fuentes recortadas (scripts/subset-fonts.py -> assets/fonts/, 1525 -> 275 KiB): LCP 3.9 s, titulo visible 3.3 s, CLS 0.010. Sigue sobre 2.5 s; resta partir el JS (385 KiB gzip).
- Detalle previo sin tocar: la etiqueta activa del dock (DockTabButton) no define fontFamily y usa la letra del sistema.
- JS dividido (React.lazy + ScreenLoader): carga inicial 385 -> 261 KiB gzip; LCP movil 3.1 s, titulo visible 2.5 s, CLS 0.010. Para bajar de 2.5 s haria falta HTML prerenderizado (hoy web.output single, sin expo-router).

- Pantallas de prioridad alta (10 dic): P19 direcciones, P19A devolucion, P33 reservas recibidas, P37 devoluciones, P38 equipo. Gate completo en verde (237 pruebas) y flujos probados a 320 px.
- P12B ya elige entre las direcciones guardadas (principal preseleccionada) y permite agregar; al pagar, la usada queda bloqueada (BR-62).
- P18A ya no pide direccion: se maneja solo en P19.
- Pendiente: la devolucion de P19A se reinicia al salir de postventa (mock en memoria).
- Datos de ejemplo: ORD-0082 pasa a 3 productos ($ 289.700); se ajusto la cifra esperada en la prueba de P16.
- P55 devoluciones objetadas (admin) con motivo obligatorio; entra desde P50. Falta el campo en el diccionario de datos y mostrar el motivo en P19A y P37.
- Seis cambios de prioridad alta hechos: ocultar productos y variantes, personalización al comprar, cancelar antes del despacho, cuatro mecanismos de entrega, NIT y términos comerciales. Datos de prueba: cada rol tiene los suyos (ocultar o crear variantes en la tienda no cambia el catálogo del comprador).
- Primera tanda media hecha (RF-08, 36, 37, 53, 73): P39, P39A, P56, P56A, P57, pagos en P16 y editar/desactivar en P34. Quedan 80 Sí, 3 Parcial, 6 No.
- Segunda tanda hecha (RF-69 a 71, 81 a 83, 85, 86, 88) y arreglos pendientes. 87 Sí, 2 Parcial (RF-81 y RF-83 dependen del servidor). 258 pruebas.
