# Hallazgos y Decisiones

## Requisitos
- **Plataforma confirmada por el usuario (Opción C)**: **React Native + TypeScript** (`strict: true`, `0 any`), con diseño **responsive** para adaptación posterior a tablet y escritorio (usando Expo SDK 55 + `useWindowDimensions` + soporte web `react-native-web` para previsualización y verificación E2E).
- **Regla visual estricta (confirmada dos veces por el usuario)**: las capturas de pantallas tipo wireframe son **únicamente referencia funcional** de qué trata cada pantalla; **todas las pantallas (33 en total)** deben construirse con la identidad editorial oficial de `p01 zenvu y todas.jpg` (piedra cálida `#DDD9D6` / carbón mate `#161615`, cristal sutil con degradación sólida, verde lima oliva `#9CC722` con tinta `#141510`, 4 modos visuales, formato oración 100%) y cumplimiento estricto de `Estandares zenvu/ZENVU — Estándar Maestro de Ingeniería de Interfaces v1.2.pdf`.
- **Aislamiento obligatorio**: cada pantalla vive en su propia carpeta/componente dentro de `src/screens/` antes de conectar flujos completos (`no-restricted-imports` en ESLint impide acoplamientos cruzados). `App.tsx` aloja un selector/shell ligero de previsualización.

## Inventario Completo de Pantallas Registradas (33 pantallas)

### Tanda 1 — Público (Fase 3)
1. **P01 · Página de inicio** (`src/screens/p01-home/`): header 3 zonas móvil / cabecera única `64px` desktop, buscador cápsula, hero asimétrico 3 slides manuales, 5 categorías (`Wearables`, `Laptops`, `Gaming`, `Audio`, `Accesorios`), ofertas destacadas (`ProductCard`), Bottom Dock 5 posiciones `< 768px`, `100dvh` sin scroll en escritorio `1280×800`/`1440×900`.
2. **P02 · Catálogo público** (`src/screens/p02-catalog/`): título `Catálogo público`, buscador único, chips (`Todos`, `Laptops`, `Smartphones`, `Accesorios`, `Uso cotidiano`), conteo `X productos encontrados`, control `Ordenar`, filtros avanzados, grilla `2 -> 3 -> 4`, 5 estados UI.
3. **P02A · Detalle de producto · Vista pública** (`src/screens/p02a-product-detail/`): sin Bottom Dock; retorno, imagen protagonista, badge `Disponible`, categoría/vista pública, precio COP (`tabular-nums`), descripción, stock, bloque legal Ley 1480/2439 (vendedor verificado + ciudad, plazo entrega `<= 30` días, retracto 5 días hábiles o excepción personalizado Art. 47), aviso invitado y CTA `Iniciar sesión para comprar`. Desktop 2 columnas asimétricas con resumen sticky.

### Tanda 2 — Autenticación y Recuperación (Fase 4 — registradas de imágenes 1 y 2)
4. **P03 · Autenticación** (`src/screens/p03-auth-landing/`): volver, isotipo ZENVU + `Crafted for few`, `Accede a ZENVU`, subtítulo, 3 acciones en formato oración (`Iniciar sesión`, `Crear cuenta`, `Recuperar contraseña`), frase editorial `"Tu próxima gran elección empieza aquí"`, nota condiciones de uso. Desktop: split layout 2 columnas sin scroll `100dvh`, tarjeta `max-w-md`.
5. **P03A · Iniciar sesión · Identificar rol** (`src/screens/p03a-login/`): volver, logo ZENVU, `Iniciar sesión`, `Correo electrónico`, `Contraseña` (ver/ocultar), `Recordarme` (desmarcada por defecto), `¿Olvidaste tu contraseña?`, CTA `Ingresar`, `O continuar con` (Google, Apple, Facebook). **Regla v1.2 §3.1**: accesos demo (`Comprador`, `Empresa`, `Admin`, `Error`) **NO** como lista desplegada que empuje el contenido, sino mediante botón compacto discreto que abre popover/sheet flotante en 1 clic.
6. **P03B · Formulario de registro** (`src/screens/p03b-register/`): volver + `Crear cuenta`, stepper 3 pasos (`Datos personales`, `Verificación`, `Finalizar`), selector `Cliente` | `Empresa`, campos `Nombre completo`, `Correo electrónico`, `Contraseña`. **Regla Ley 1581/2012 (v1.2 §1.3)**: casillas separadas y desmarcadas por defecto (Términos/Mandato, Tratamiento de Datos Personales, Marketing opcional); vendedores con alta inicial 0 PDFs (Borrador, Plan Escudo §5). CTA `Registrarse`.
7. **P04 · Recuperación de contraseña** (`src/screens/p04-password-recovery/`): volver + `Recuperar contraseña`, isotipo Z, bloque `Modo recuperación` / `Volvamos a entrar`, campo `Correo electrónico`, aviso envío de código, CTA `Enviar código`. Desktop split layout sin scroll `100dvh`.
8. **P04B · Validación de código + cambio de clave** (`src/screens/p04b-reset-password/`): volver + `Validar código`, isotipo Z, bloque `Paso 2` / `Comprueba que eres tú`, input OTP 6 dígitos (`tabular-nums`), `Nueva contraseña`, `Confirmar contraseña`, CTA `Guardar nueva clave`, enlace `Volver al inicio de sesión`. Desktop split layout sin scroll `100dvh`.

### Tanda 3 — Comprador Núcleo (Fase 5 — registradas de imágenes 2 y 3)
9. **P10 · Comprador · Dashboard / Mi cuenta** (`src/screens/p10-buyer-dashboard/`): bienvenida (`Comprador` / `Hola, Carlos`), scoring transparente `0.00–5.00` (RF-86), 4 KPIs (`2 En tránsito`, `12 Favoritos`, `1 Reserva pendiente`, `3 Notificaciones`), 4 accesos rápidos (`Catálogo`, `Carrito`, `Seguimiento`, `Mi perfil`), `100dvh` sin scroll en escritorio `1280×800`/`1440×900`, Bottom Dock móvil.
10. **P11 · Catálogo y búsqueda · Autenticado** (`src/screens/p11-buyer-catalog/`): volver + `Catálogo`, buscador único con filtros, chips `Recomendados`, `Más vendidos`, `Ofertas`, sección `Para ti` + `Filtrar`, grilla `2 -> 3 -> 4` con acción carrito y favorito, Bottom Dock móvil.
11. **P11A · Detalle de producto · Autenticado** (`src/screens/p11a-buyer-product-detail/`): sin Bottom Dock; imagen protagonista, título, favorito, estrellas + `4.8`, precio COP, badge `Stock disponible`, descripción, bloque legal Ley 1480/2439, selector `Cantidad` (`-` `1` `+`, `>= 44×44`), botones `Reservar` y `Añadir al carrito`. Desktop 2 columnas asimétricas con resumen sticky.
12. **P12 · Pedidos y compras · Gestión** (`src/screens/p12-buyer-orders/`): tabs `Activos`, `Historial`, `Reservas`, tarjeta destacada `Compra actual` (`Carrito listo` + `Ir al carrito`), `Pedidos recientes` (`ORD-0091 En preparación`, `ORD-0005 En camino`, `ORD-0100 Entregado`), Bottom Dock móvil.

### Tanda 4 — Comprador Carrito, Checkout y Pagos (Fase 6 — registrada de imagen 4)
13. **P12A · Carrito de compras** (`src/screens/p12a-cart/`): ítems con `SafeImage`, stepper cantidad, subtotal por línea, vaciar carrito con `ConfirmDialog`, `Cupón de descuento` (`ZENVU-PROMO-26` + `Aplicar`), resumen desglosado transparente Ley 1480/2439 (`Subtotal`, `Descuento`, `IVA`, `Envío`, `Total` COP), CTA `Ir a pagar`. Desktop 2 columnas con resumen sticky.
14. **P12B · Generar pedido · Checkout** (`src/screens/p12b-checkout/`): stepper 3 pasos (`Carrito`, `Checkout`, `Pago`), `Productos y empresas` (vendedor verificado visible, plazo máximo entrega, aviso retracto/personalizado), `Datos de facturación` (`Nombre`, `Dirección de envío`, `Correo`, `autocomplete`), CTA `Continuar a pagos` (`isSubmitting`). Desktop 2 columnas sticky.
15. **P12C · Pagos** (`src/screens/p12c-payments/`): `Pago seguro`, selector `Tarjeta` | `PSE` | pasarelas certificadas (`Wompi`, `Mercado Pago`, `ePayco`) con indicador **3DS**. **Regla PCI-DSS (v1.2 §1.3)**: el frontend jamás almacena ni procesa PAN/CVV crudos; flujo tokenizado/delegado a pasarela, aviso de PIN de entrega (`> $ 300.000 COP`), Step-Up KYC solo en alertas de riesgo (`> $ 1.500.000` cuenta nueva o scoring `< 3.0`), estado de pago fallido con `Reintentar`/volver al checkout, CTA `Confirmar pago` (`isSubmitting`).

### Tanda 5 — Comprador Postventa y Perfil (Fase 7 — registradas de imágenes 5, 6 y 7)
16. **P13 · Favoritos** (`src/screens/p13-favorites/`): `Mis favoritos`, contador `12 guardados` + `Gestionar`, tarjetas guardadas con toggle favorito y opción deshacer, 5 estados UI, Bottom Dock móvil.
17. **P14 · Reservas** (`src/screens/p14-reservations/`): `Mis reservas`, tarjetas (`RES-0042` `Pendiente`, abonado/restante + `Pagar restante`; `RES-0067` `Pago completo` `Confirmada`), nota sobre condiciones por empresa, Bottom Dock móvil.
18. **P14A · Realizar abonos** (`src/screens/p14a-reservation-payment/`): `Realizar abono`, resumen reserva (`RES-0042`, `Monto restante $ 350.000`), campo `Monto a pagar`, selector método (`Tarjeta`, `Wompi`, `PSE` con 3DS y cero PAN/CVV crudo), CTA `Procesar abono` (`isSubmitting`).
19. **P15 · Seguimiento** (`src/screens/p15-order-tracking/`): `Seguimiento`, tarjeta `ORD-0091`, timeline `Estado del envío` (`Pedido confirmado`, `En camino`, `Entregado` con fechas `America/Bogota`), tarjeta `Transportadora / guía`, PIN de entrega si total `> $ 300.000 COP`, Bottom Dock móvil.
20. **P16 · Historial** (`src/screens/p16-history/`): `Historial`, tabs `Compras` | `Operaciones`, agrupación mensual + `Filtrar`, lista paginada de órdenes, resumen (`$ 5.098.000 Total compras`, `3 Operaciones`), Bottom Dock móvil.
21. **P17 · Notificaciones** (`src/screens/p17-notifications/`): `Notificaciones`, tabs `Todas` | `No leídas`, lista semántica con estado lectura, 5 estados UI, Bottom Dock móvil.
22. **P18 · Mi perfil** (`src/screens/p18-profile/`): avatar iniciales `CM`, `Carlos Martínez`, `Comprador verificado`, scoring visible `0.00–5.00`, 4 KPIs, acceso `Editar datos personales`, **derechos ARCO visibles (Ley 1581)**, **canal PQRS con número de radicado (Ley 1480)**, `Cerrar sesión` (sin dark patterns, con `ConfirmDialog`), Bottom Dock móvil.
23. **P18A · Editar datos personales** (`src/screens/p18a-edit-profile/`): formulario accesible (`Nombre completo`, `Correo electrónico`, `Teléfono`, `Dirección principal`, `autocomplete`, validación `aria-describedby`/`aria-invalid`, `isSubmitting`), CTA `Guardar cambios`.

### Tanda 6 — Empresa B2B Panel e Inventario (Fase 8 — registradas de imágenes 7, 8 y 9)
- **Regla arquitectónica B2B (`>= 768px`)**: Workspace real con Sidebar colapsable + Topbar contextual + `max-w-7xl`, tablas semánticas, paginación controlada, Drawers laterales maestro-detalle y **aislamiento RBAC/Multi-Tenant estricto** (RF-74, RF-79, BR-05, BR-06). En `< 768px`: Bottom Dock de rol Empresa (`Panel`, `Inventario`/`Pedidos`, `Envíos`, `Perfil`).
24. **P30 · Empresa · Panel comercial** (`src/screens/p30-company-dashboard/`): `TechStore · Tienda verificada`, 6 KPIs (`$ 12.5M Ingresos del mes`, `15 Pedidos pendientes`, `3 Stock bajo`, `8 Envíos`, `4 Promociones`, `23 Reservas`), `Órdenes recientes` (máx. 3–5 ítems prioritarios + `Ver todas`), `100dvh` sin scroll innecesario en escritorio `1280×800`/`1440×900`.
25. **P31 · Catálogo e inventario** (`src/screens/p31-company-inventory/`): bloque `Controla tu catálogo`, 3 accesos (`Registrar / modificar`, `Multimedia`, `Control de stock`), resumen (`24 Productos`, `3 Stock bajo`).
26. **P31A · Registrar / modificar producto** (`src/screens/p31a-product-form/`): carga de imagen con alternativa 1-clic (WCAG 2.5.7), `Nombre del producto`, `Precio`, `Stock`, `Categoría`, `Descripción`, switch `Habilitar reserva`, soporte producto personalizado + `tiempoPreparacion` (Art. 47 num. 3), CTA `Publicar producto` (`isSubmitting`).
27. **P31B · Gestionar multimedia** (`src/screens/p31b-product-media/`): `Producto seleccionado`, galería con etiquetas `Principal`/`Secundaria`, acciones accesibles de orden/eliminación (`ConfirmDialog`), botón `Subir imagen` 1-clic, CTA `Guardar galería`.
28. **P31C · Control de stock** (`src/screens/p31c-stock-control/`): buscador diferido, tabla/lista paginada `Inventario` (`Disponible` / `Bajo` / `Agotado` con semáforo accesible texto + icono + color), formulario `Actualizar existencias`, CTA `Actualizar stock`.

### Tanda 7 — Empresa B2B Ventas, Reservas y Marketing (Fase 9 — registradas de imágenes 9 y 10)
29. **P32 · Ventas y pedidos** (`src/screens/p32-company-orders/`): tabs `Entrantes` | `En preparación` | `Enviados`, `Pedidos de tu empresa` + `Filtrar`, lista/tabla paginada con Drawer maestro-detalle en desktop y nota explícita de aislamiento multi-tenant.
30. **P32A · Actualizar estado del pedido** (`src/screens/p32a-order-status/`): resumen orden (`ORD-0091`), radio group accesible (`En preparación`, `Enviado`, `Entregado`), CTA `Guardar estado` (con `ConfirmDialog` en transiciones críticas).
31. **P33 · Gestión de reservas** (`src/screens/p33-company-reservations/`): bloque `Define tus condiciones`, lista `Productos con reserva` (`Activa`/`Inactiva`), CTA `Configurar condiciones`.
32. **P33A · Configurar condiciones y abonos** (`src/screens/p33a-reservation-rules/`): switch `Habilitar modalidad de reserva`, selector `Producto`, `Monto de abono exigido` (COP), textarea `Condiciones`, CTA `Guardar configuración`.
33. **P34 · Promociones y cupones** (`src/screens/p34-promotions-coupons/`): bloque `Activa tus ofertas`, accesos `Promociones` y `Cupones`, lista `Activas` (`Promoción general 15%`, `ZENVU-PROMO-26` con vigencia y estado `Activa`).

## Hallazgos de Investigación
- **Entorno local verificado**: Node `v26.13.1`, npm `11.20.0`, Expo SDK 55 (`~55.0.32`), React 19.2, RN 0.83.10, Jest 29.7 + RNTL, ESLint 9 flat TS.
- **Tokens oficiales v1.2 calibrados y verificados en Fase 2** (`src/theme/tokens.ts`):
  - `light`: canvas `#DDD9D6`, surface `rgba(247,245,243,0.82)` sólido `#EFECE9`, dock `rgba(246,244,241,0.80)` sólido `#F0EDE9`, accentBg `#9CC722` (tinta `#141510`), `accentText`/`linkOnCanvas`/`priceTextOnSurface`/`focusRing` calibrados a `#496309` (`>= 4.87:1`), `accentIcon` `#607E0D` (`>= 3.33:1` WCAG 1.4.11).
  - `dark`: canvas `#161615`, surface `rgba(36,37,34,0.80)` sólido `#242522`, dock `rgba(34,35,32,0.78)` sólido `#222320`, `borderInteractive` calibrado a `#7A7C76` (`>= 3.15:1` WCAG 1.4.11), `accentText` `#B1DD2C`, `accentIcon` `#A4CF27`.
  - `light+high-contrast` y `dark+high-contrast`: 0 blur, 0 transparencias, bordes sólidos `2px`, contraste `>= 7:1`.

## Decisiones Técnicas
| Decisión | Justificación |
|------|------|
| React Native + Expo SDK 55 + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) con `react-native-web` | Cumple Opción C (Móvil React Native + TS), garantiza arquitectura responsive real para adaptación posterior y permite verificación visual automatizada en los 5 viewports oficiales. |
| Tokens y estilos en TypeScript puro (`src/theme/tokens.ts`) sin CSS plano ni JS suelto | Cumple prohibición de JS suelto / HTML-CSS planos y prepara reutilización exacta entre móvil nativo y web. |
| Aislamiento estricto por carpeta de pantalla (`src/screens/<id>-<slug>/`) con regla ESLint `no-restricted-imports` | Cumple requisito del usuario de mantener cada pantalla separada antes de conectarlas. |
| Dividir las 33 pantallas en fases atómicas por dominio/rol (Fases 3 a 9) + QA global (Fase 10) | Evita degradación de contexto y garantiza puertas locales en verde + revisión independiente (`gabriel-reviewer` / `elena-seguridad` / `tomas-qa`) en cada tanda. |

## Problemas Encontrados
| Problema | Solución |
|------|---------|
| Wireframes adjuntos tienen diseño genérico blanco, textos en MAYÚSCULAS (`INICIAR SESIÓN`, `PAGAR RESTANTE`), lista demo desplegada en P03A y campos de tarjeta crudos en P12C | Aplicar estrictamente el sistema visual oficial `p01 zenvu y todas.jpg` + Estándar Maestro ZENVU v1.2 (formato oración 100%, popover demo compacto, pasarela PCI-DSS 3DS sin PAN/CVV crudos, consentimientos granulares Ley 1581, ARCO/PQRS, Workspace B2B desktop). |

## Recursos
- `Estandares zenvu/ZENVU — Estándar Maestro de Ingeniería de Interfaces v1.2.pdf`
- `Estandares zenvu/p01 zenvu y todas.jpg`
- `docs/ARCHITECTURE.md` y `DESIGN.md`
- 10 láminas de referencia funcional aportadas por el usuario (P03–P34)
