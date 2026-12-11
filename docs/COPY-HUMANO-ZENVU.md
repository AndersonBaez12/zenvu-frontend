# Copy humano para Zenvu

Guía de reescritura para las pantallas `P03`, `P03A`, `P03B`, `P04`, `P04B`, `P10`, `P11A`, `P12B`, `P12C`, `P18` y `P30`. El tono acompaña la identidad editorial de Zenvu (Crafted for few): español natural, frases cortas, formato oración estricto y cero párrafos jurídicos en las pantallas principales.

## Reglas editoriales aplicadas

- Formato oración en todos los títulos, botones, pestañas, insignias y ayudas. Nunca usar `uppercase` en texto de interfaz; el logotipo gráfico conserva su forma propia y en oraciones corridas se escribe `Zenvu`.
- Cero citas de leyes, artículos, siglas jurídicas o bancarias en pantallas principales (`Ley 1581`, `Ley 1480`, `Ley 2439`, `Art. 47`, `ARCO`, `PQRS`, `PCI-DSS`, `3DS`, `Step-Up KYC`, `OTP`, `Plan Escudo`, `0 PDFs`).
- Toda información legal o de soporte se concentra en tres enlaces cortos de una línea, que abren su hoja o vista dedicada:
  - `Términos y privacidad` en `P03` y `P03B`.
  - `Garantía y devoluciones` en `P11A` y `P12B`.
  - `Privacidad y ayuda` en `P10` y `P18`.
- Se mantienen intactos los comportamientos de producto y seguridad: casillas desmarcadas por defecto en `P03B`, respuesta neutra anti-enumeración en `P04`, aviso de código de entrega en pedidos altos, separación entre abono y saldo en reservas y verificaciones de pago en `P12C`.
- Se eliminan rastros de entorno de prueba (`sesión en memoria`, `esta previsualización`, `verificación de prueba`, `esta demo`) del copy visible al usuario.

## Enlaces cortos de destino legal y soporte

| Enlace (1 línea en pantalla principal) | Pantallas donde aparece | Qué vive dentro del enlace (modal o vista dedicada) |
| --- | --- | --- |
| `Términos y privacidad` | `P03`, `P03B` | Reglas básicas de cuenta (compra o venta por separado), alta de tienda en borrador, uso de datos personales, consulta/corrección/eliminación y correo `privacidad@zenvu.co`. |
| `Garantía y devoluciones` | `P11A`, `P12B` | Plazo de devolución (5 días hábiles), tiempos de reembolso (hasta 15 días calendario), excepción para productos hechos bajo pedido, garantía y plazos máximos de entrega. |
| `Privacidad y ayuda` | `P10`, `P18` | Gestión de datos personales, solicitudes de ayuda o reclamo (incluyendo el detalle y número de seguimiento de casos abiertos como `PQRS-2026-0042`) y revisión humana de reputación. |

## P03: Puerta de acceso (`src/screens/p03-auth-landing/`)

Incluye los textos compartidos del panel lateral en `src/components/auth/AuthEditorialPanel.tsx`.

| Ubicación | Antes (burocrático/IA) | Después (humano y breve) |
| --- | --- | --- |
| Insignia superior escritorio (`P03AuthLandingScreen.tsx`) | `Puerta de acceso` | Eliminar (el título basta) |
| Encabezado móvil y escritorio (`P03AuthLandingScreen.tsx`) | `Accede a ZENVU` | `Entra a tu cuenta` |
| Subtítulo móvil (`P03AuthLandingScreen.tsx`) | `Compra con respaldo legal o gestiona tu tienda verificada.` | `Compra piezas seleccionadas o administra tu tienda.` |
| Subtítulo escritorio (`P03AuthLandingScreen.tsx`) | `Tu próxima gran elección empieza aquí. Compra con respaldo legal o gestiona tu tienda verificada.` | `Compra piezas seleccionadas o administra tu tienda.` |
| Encabezado superior (`P03AuthLandingScreen.tsx`) | `Acceso ZENVU` | `Entrar` |
| Panel lateral escritorio: insignia (`P03AuthLandingScreen.tsx`) | `Acceso ZENVU` | Eliminar (el logotipo ya está arriba) |
| Panel lateral escritorio: título (`P03AuthLandingScreen.tsx`) | `Tu próxima gran elección empieza aquí` | `Compra con calma o gestiona tu tienda` |
| Panel lateral escritorio: subtítulo (`P03AuthLandingScreen.tsx`) | `Accede como comprador o empresa verificada con reglas claras desde el primer paso.` | `Guarda favoritos, sigue tus pedidos o publica tu catálogo.` |
| Panel lateral: garantía 1 (`AuthEditorialPanel.tsx`) | `Sin patrones oscuros. Consentimientos claros y desmarcados por defecto.` | `Tú decides. Nada viene marcado sin tu permiso.` |
| Panel lateral: garantía 2 (`AuthEditorialPanel.tsx`) | `Protección Ley 1581. Control transparente sobre tus datos personales y derechos ARCO.` | `Tus datos bajo control. Revísalos o bórralos cuando quieras.` |
| Panel lateral: garantía 3 (`AuthEditorialPanel.tsx`) | `0 PDFs iniciales para vendedores. Alta en borrador con Plan Escudo sin trámites bloqueantes.` | `Abre tu tienda sin papeleo. Empieza en borrador y sube documentos al activar pagos.` |
| Pie legal en pantalla principal (`P03AuthLandingScreen.tsx`) | `Puedes consultar las condiciones de uso de ZENVU antes de acceder o crear tu cuenta.` + `Ver condiciones de uso` | Eliminar párrafo y dejar solo 1 enlace: `Términos y privacidad` |
| Sesión activa en memoria (`LandingContextBlocks.tsx`) | `${maskedEmail} · Vendedor en borrador (0 PDFs)` / `${maskedEmail} · Sesión activa en memoria` | `${maskedEmail} · Tienda en borrador` / `${maskedEmail} · Sesión iniciada` |
| Botón cerrar sesión (`LandingContextBlocks.tsx`) | `Cerrar sesión de prueba` | `Cerrar sesión` |
| Modal legal: título y subtítulo (`TermsSummaryModal.tsx`) | `Condiciones de uso de ZENVU` / `Resumen transparente antes de ingresar o crear tu cuenta` | `Términos y privacidad` / `Lo esencial antes de usar tu cuenta` |
| Modal legal: introducción (`TermsSummaryModal.tsx`) | `ZENVU opera bajo reglas claras para compradores y empresas en Colombia, sin casillas premarcadas ni costos ocultos.` | `Cómo funciona tu cuenta en Zenvu:` |
| Modal legal: viñeta 1 (`TermsSummaryModal.tsx`) | `• Rol único y exclusivo: cada cuenta se registra como comprador o como empresa vendedora.` | `• Cada cuenta sirve para comprar o para vender por separado.` |
| Modal legal: viñeta 2 (`TermsSummaryModal.tsx`) | `• Protección de datos (Ley 1581 de 2012): puedes ejercer en todo momento tus derechos ARCO.` | `• Puedes consultar, corregir o eliminar tus datos personales cuando quieras.` |
| Modal legal: viñeta 3 (`TermsSummaryModal.tsx`) | `• Plan Escudo para vendedores: el alta inicial inicia en borrador con 0 PDFs obligatorios.` | `• Si abres una tienda, empiezas en borrador y subes documentos solo al activar pagos.` |
| Estado vacío (`P03AuthLandingScreen.tsx`) | `Acceso temporalmente no disponible` / `En este momento no pudimos mostrar las opciones de ingreso. Puedes volver al inicio y continuar explorando el catálogo público.` | `No pudimos abrir el acceso` / `Intenta en un momento o sigue viendo el catálogo.` |
| Estado de error (`P03AuthLandingScreen.tsx`) | `No pudimos cargar las opciones de acceso` / `Verifica tu conexión a internet e inténtalo nuevamente en unos instantes.` | `No pudimos cargar esta pantalla` / `Revisa tu conexión e intenta otra vez.` |
| Banner sin conexión (`P03AuthLandingScreen.tsx`) | `Sin conexión a internet. Conéctate para acceder a tu cuenta.` | `Sin conexión. Conéctate para entrar.` |

## P03A: Iniciar sesión (`src/screens/p03a-login/`)

| Ubicación | Antes (burocrático/IA) | Después (humano y breve) |
| --- | --- | --- |
| Insignia escritorio (`LoginCardHeader.tsx`) | `Acceso seguro` | Eliminar |
| Subtítulo cabecera (`LoginCardHeader.tsx`) | `Ingresa con tu correo para identificar tu rol.` | `Usa tu correo y contraseña para entrar.` |
| Botón volver (`P03ALoginScreen.tsx`) | `Volver a autenticación` | `Volver` |
| Panel lateral: insignia (`P03ALoginScreen.tsx`) | `Identidad única` | Eliminar |
| Panel lateral: título (`P03ALoginScreen.tsx`) | `Tu espacio ZENVU, sin fricción ni ruido` | `Qué bueno verte de nuevo` |
| Panel lateral: subtítulo (`P03ALoginScreen.tsx`) | `Ingresa con tu correo y detectamos automáticamente tu rol en la plataforma.` | `Te llevamos directo a tu cuenta de comprador o a tu tienda.` |
| Etiqueta campo correo (`LoginFormFields.tsx`) | `Correo electrónico` | `Correo` |
| Placeholder clave (`LoginFormFields.tsx`) | `Ingresa tu contraseña` | `Tu contraseña` |
| Botón principal (`LoginFormFields.tsx`) | `Ingresar` | `Entrar` |
| Divisor acceso social (`SocialAuthRow.tsx`) | `O continuar con` | `O entra con` |
| Botón acceso demo (`LoginCardHeader.tsx`) | `Acceso rápido demo` | `Cuentas de prueba` |
| Modal demo: título y subtítulo (`DemoRolePopover.tsx`) | `Acceso rápido demo` / `Selecciona un perfil para probar el acceso en un clic sin contraseñas.` | `Probar con una cuenta` / `Elige un perfil para entrar sin escribir contraseña.` |
| Presets demo (`authPresets.ts`) | `Camila Rojas · Cuenta personal verificada` / `Empresa / Vendedor: Taller Norte · Alta en borrador sin PDFs` / `Operaciones ZENVU · Gestión general` / `Simular error: Dispara un error controlado de inicio de sesión` | `Camila Rojas · Compradora` / `Tienda: Taller Norte · En borrador` / `Equipo Zenvu · Administración` / `Probar error: Muestra un intento fallido` |
| Aviso campos incompletos (`P03ALoginScreen.tsx`) | `Revisa tus datos de ingreso` / `Completa un correo válido y tu contraseña para continuar.` | `Faltan datos` / `Escribe un correo válido y tu contraseña.` |
| Aviso acceso social pendiente (`P03ALoginScreen.tsx`) | `Acceso con Google` / `El inicio social se activará al conectar el proveedor oficial. Mientras tanto puedes ingresar con tu correo.` | `Google aún no está activo` / `Por ahora entra con tu correo y contraseña.` |
| Error de credenciales (`authPresets.ts`) | `Correo o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.` | `El correo o la contraseña no coinciden.` |
| Estado vacío (`P03ALoginScreen.tsx`) | `No hay métodos de acceso disponibles` / `Vuelve a la puerta de autenticación para elegir otra alternativa de ingreso.` / `Volver a autenticación` | `No pudimos abrir el inicio de sesión` / `Vuelve atrás e intenta de otra forma.` / `Volver` |
| Estado de error (`P03ALoginScreen.tsx`) | `No pudimos conectar con el inicio de sesión` / `Verifica tu conexión e inténtalo de nuevo.` | `No pudimos conectar` / `Revisa tu internet e intenta otra vez.` |
| Banner sin conexión (`P03ALoginScreen.tsx`) | `Sin conexión a internet. Tus datos se conservan en pantalla hasta recuperar conexión.` | `Sin conexión. No perderás lo que escribiste.` |

## P03B: Crear cuenta (`src/screens/p03b-register/`)

| Ubicación | Antes (burocrático/IA) | Después (humano y breve) |
| --- | --- | --- |
| Botón volver (`P03BRegisterScreen.tsx`) | `Volver a autenticación` | `Volver` |
| Panel lateral: insignia (`P03BRegisterScreen.tsx`) | `Registro transparente` | Eliminar |
| Panel lateral: título (`P03BRegisterScreen.tsx`) | `Empieza como comprador o abre tu tienda hoy` | `Crea tu cuenta en dos minutos` |
| Panel lateral: subtítulo (`P03BRegisterScreen.tsx`) | `Un único rol exclusivo, consentimientos libres y Plan Escudo sin PDFs iniciales.` | `Elige si vienes a comprar o a vender. Si abres una tienda, subes documentos después.` |
| Pasos del registro (`AuthStepper.tsx`) | `Datos` · `Verificación` · `Finalizar` | `Datos` · `Confirmar` · `Listo` |
| Selector de tipo de cuenta (`RegistrationRoleSelector.tsx`) | `Comprador` / `Empresa / Vendedor` | `Quiero comprar` / `Quiero vender` |
| Ayuda bajo el selector (`RegistrationRoleSelector.tsx`) | `Tu cuenta opera bajo un único rol exclusivo.` | `Cada cuenta sirve para comprar o para vender.` |
| Aviso borrador vendedor en paso 1 (`RegisterStepPersonal.tsx`) | `Alta inicial en borrador · 0 PDFs obligatorios` / `Configura tu tienda primero con Plan Escudo sin trámites bloqueantes.` | `Empieza sin subir documentos` / `Crea tu tienda hoy y completa tus papeles cuando actives pagos.` |
| Campos de tienda y contacto (`RegisterStepPersonal.tsx`) | `Nombre comercial` (`Ej. Estudio Norte S.A.S.`) / `Nombre de contacto` | `Nombre de tu tienda` (`Ej. Estudio Norte`) / `Tu nombre` |
| Ayuda de contraseña (`PasswordStrengthMeter.tsx`) | `Seguridad: Pendiente` / `8+ caracteres, mayúscula y número` | Mostrar nivel al escribir / `Mínimo 8 caracteres, una mayúscula y un número` |
| Botón paso 1 (`RegisterStepPersonal.tsx`) | `Continuar a verificación` | `Continuar` |
| Resumen rol en paso 2 (`RegisterStepVerification.tsx`) | `Empresa / Vendedor · ${maskedEmail}` | `Tienda · ${maskedEmail}` |
| Insignia borrador paso 2 (`RegisterStepVerification.tsx`) | `Alta inicial en borrador · 0 PDFs obligatorios` | `Tienda en borrador, sin documentos por ahora` |
| Encabezado permisos paso 2 (`RegisterStepVerification.tsx`) | `Autorizaciones legales (Ley 1581 de 2012)` | `Antes de crear tu cuenta` |
| Casilla 1 paso 2 (`RegisterStepVerification.tsx`) | `Acepto los términos de uso y el mandato comercial de ZENVU.` + `Ver resumen` | `Acepto los términos de uso.` + enlace `Términos y privacidad` |
| Casilla 2 paso 2 (`RegisterStepVerification.tsx`) | `Autorizo el tratamiento de mis datos personales (Ley 1581).` + `Ver derechos ARCO` | `Autorizo el uso de mis datos para operar mi cuenta.` + enlace `Términos y privacidad` |
| Casilla 3 paso 2 (`RegisterStepVerification.tsx`) | `Deseo recibir novedades y ofertas de ZENVU (opcional).` | `Recibir novedades y ofertas por correo (opcional).` |
| Errores de casillas (`authValidation.ts`) | `Debes aceptar los términos y el mandato comercial para continuar.` / `Debes autorizar el tratamiento de datos personales (Ley 1581).` | `Acepta los términos de uso para continuar.` / `Autoriza el uso de tus datos para crear la cuenta.` |
| Modal datos: título y subtítulo (`Ley1581Modal.tsx`) | `Tratamiento de datos (Ley 1581)` / `Habeas Data en Colombia y derechos ARCO` | `Privacidad y datos personales` / `Cómo usamos tu información y cómo controlarla` |
| Modal datos: cuerpo y derechos (`Ley1581Modal.tsx`) | `Acceso` / `Rectificación` / `Cancelación y supresión` / `Oposición y revocatoria` / `Responsable del tratamiento y canal ARCO` | `Consultar` / `Corregir` / `Eliminar` / `Dejar de recibir ofertas` / `¿Necesitas ayuda con tus datos? Escribe a privacidad@zenvu.co.` |
| Modal términos: título y cuerpo (`Ley1581Modal.tsx`) | `Términos y mandato comercial` / `Al crear tu cuenta aceptas un marco de compraventa verificada bajo la Ley 1480 de 2011 y el mandato comercial de ZENVU.` | `Términos de uso` / `Al crear tu cuenta aceptas las condiciones de compra, venta y entrega de Zenvu.` |
| Paso 3: mensaje vendedor (`RegisterStepComplete.tsx`) | `Tu tienda ${displayName} inició en borrador con 0 PDFs obligatorios. Ya puedes continuar a tu espacio comercial.` | `Creamos ${displayName} en borrador. Entra para empezar a armar tu catálogo.` |
| Paso 3: mensaje comprador (`RegisterStepComplete.tsx`) | `Ya puedes explorar productos verificados, guardar favoritos y comprar con respaldo legal.` | `Ya puedes guardar favoritos y comprar cuando quieras.` |
| Paso 3: botón principal (`RegisterStepComplete.tsx`) | `Ir a iniciar sesión` | `Iniciar sesión` |
| Estado vacío (`P03BRegisterScreen.tsx`) | `El registro no está disponible en este momento` / `Vuelve a la puerta de autenticación o inténtalo nuevamente en unos minutos.` | `Ahora mismo no podemos crear cuentas` / `Intenta de nuevo en unos minutos.` |
| Estado de error (`P03BRegisterScreen.tsx`) | `No pudimos preparar el formulario de registro` | `No pudimos cargar el registro` |
| Banner sin conexión (`P03BRegisterScreen.tsx`) | `Sin conexión a internet. Conservamos tus datos en borrador hasta recuperar conexión.` | `Sin conexión. Guardamos lo que escribiste hasta que vuelva el internet.` |

## P04: Recuperar contraseña (`src/screens/p04-password-recovery/`)

| Ubicación | Antes (burocrático/IA) | Después (humano y breve) |
| --- | --- | --- |
| Insignia formulario (`P04PasswordRecoveryScreen.tsx`) | `Recuperación` | Eliminar |
| Título y subtítulo (`P04PasswordRecoveryScreen.tsx`) | `Volvamos a entrar` / `Ingresa el correo asociado a tu cuenta para recibir un código de verificación.` | `Recupera tu contraseña` / `Escribe tu correo y te enviaremos un código de 6 dígitos.` |
| Aviso neutro anti-enumeración (`P04PasswordRecoveryScreen.tsx`) | `Si existe una cuenta asociada a este correo, enviaremos un código de recuperación de 6 dígitos válido por 10 minutos. Revisa también tu correo no deseado.` | `Si este correo tiene una cuenta, te llegará un código válido por 10 minutos. Revisa también correo no deseado.` |
| Mensaje neutro del servicio (`authPresets.ts`) | `Si el correo está registrado en ZENVU, enviamos un código OTP de 6 dígitos con vigencia de 10 minutos.` | `Si este correo tiene una cuenta, ya enviamos un código válido por 10 minutos.` |
| Aviso de envío (`P04PasswordRecoveryScreen.tsx`) | `Solicitud recibida` / `Si existe una cuenta asociada a este correo, enviaremos un código de recuperación.` | `Revisa tu correo` / `Si hay una cuenta con ese correo, ya enviamos el código.` |
| Panel lateral: insignia (`P04PasswordRecoveryScreen.tsx`) | `Recuperación segura` | Eliminar |
| Panel lateral: título y subtítulo (`P04PasswordRecoveryScreen.tsx`) | `Recupera tu acceso de forma segura y clara` / `Enviamos códigos OTP temporales de 6 dígitos sin exponer el estado de tu cuenta.` | `Vuelve a tu cuenta` / `Te enviamos un código temporal a tu correo para crear una contraseña nueva.` |
| Botón secundario (`P04PasswordRecoveryScreen.tsx`) | `Volver al inicio de sesión` | `Volver a iniciar sesión` |
| Estado vacío (`P04PasswordRecoveryScreen.tsx`) | `No hay un correo configurado para recuperar` / `Vuelve al inicio de sesión para ingresar con tus datos o intentar nuevamente.` | `Escribe tu correo para empezar` / `Ingresa el correo de tu cuenta para recibir el código.` |
| Estado de error (`P04PasswordRecoveryScreen.tsx`) | `No pudimos enviar el código de verificación` / `Verifica tu conexión a internet e inténtalo nuevamente en unos instantes.` | `No pudimos enviar el código` / `Revisa tu conexión e intenta de nuevo.` |
| Banner sin conexión (`P04PasswordRecoveryScreen.tsx`) | `Sin conexión a internet. Conéctate para solicitar tu código de recuperación.` | `Sin conexión. Conéctate para pedir el código.` |

## P04B: Validar código y nueva contraseña (`src/screens/p04b-reset-password/`)

| Ubicación | Antes (burocrático/IA) | Después (humano y breve) |
| --- | --- | --- |
| Encabezado superior y botón volver (`P04BResetPasswordScreen.tsx`) | `Validar código` / `Volver a recuperación` | `Nueva contraseña` / `Volver` |
| Panel lateral: insignia (`P04BResetPasswordScreen.tsx`) | `Verificación 2 pasos` | Eliminar |
| Panel lateral: título y subtítulo (`P04BResetPasswordScreen.tsx`) | `Recupera tu acceso de forma segura y clara` / `Confirma tu código OTP temporal de 6 dígitos y define una nueva contraseña segura.` | `Crea tu nueva contraseña` / `Escribe el código que llegó a tu correo y elige una clave nueva.` |
| Título y subtítulo (`P04BResetPasswordScreen.tsx`) | `Comprueba que eres tú` / `Ingresa el código de 6 dígitos enviado a ${displayMaskedEmail} y define tu nueva clave.` | `Ingresa el código` / `Lo enviamos a ${displayMaskedEmail}. Luego elige tu nueva contraseña.` |
| Etiqueta campo código (`OtpVerificationBlock.tsx`) | `Código de verificación` | `Código de 6 dígitos` |
| Error código incompleto (`authValidation.ts`) | `Ingresa el código OTP de 6 dígitos numéricos.` | `Escribe los 6 números del código.` |
| Error código vencido o incorrecto (`authPresets.ts`) | `El código OTP es inválido o ha expirado. Solicita uno nuevo.` | `Ese código no sirve o ya venció. Pide uno nuevo.` |
| Error exceso de intentos (`authPresets.ts`) | `Demasiados intentos fallidos con el código OTP. Solicita un nuevo código.` | `Probaste demasiadas veces. Pide un código nuevo.` |
| Error sesión vencida (`authPresets.ts`) | `Tu sesión de restablecimiento expiró o ya fue utilizada. Solicita un nuevo código.` | `Este código ya venció o se usó. Pide uno nuevo.` |
| Aviso falta solicitud previa (`P04BResetPasswordScreen.tsx`) | `Solicitud de recuperación requerida` / `Necesitas solicitar un código de verificación con tu correo antes de cambiar tu contraseña.` | `Pide un código primero` / `Ingresa tu correo en el paso anterior antes de cambiar la contraseña.` |
| Botón guardar (`P04BResetPasswordScreen.tsx`) | `Guardar nueva clave` | `Guardar contraseña` |
| Botón volver (`P04BResetPasswordScreen.tsx`) | `Volver al inicio de sesión` | `Volver a iniciar sesión` |
| Pantalla de éxito (`ResetPasswordFields.tsx`) | `Ya puedes iniciar sesión con tu nueva clave de forma segura.` / `Ir a iniciar sesión` | `Ya puedes entrar con tu nueva contraseña.` / `Iniciar sesión` |
| Estado vacío (`P04BResetPasswordScreen.tsx`) | `Necesitas solicitar un código primero` / `Antes de definir una nueva clave, solicita un código de verificación con tu correo.` | `Primero pide un código` / `Envía tu correo para recibir el código antes de cambiar tu contraseña.` |
| Estado de error (`P04BResetPasswordScreen.tsx`) | `No pudimos validar tu solicitud de cambio de clave` | `No pudimos cambiar tu contraseña` |
| Banner sin conexión (`P04BResetPasswordScreen.tsx`) | `Sin conexión a internet. Puedes completar el código y las claves; guarda al reconectar.` | `Sin conexión. Completa los campos y guarda cuando vuelva el internet.` |

## P10: Panel del comprador (`src/screens/p10-buyer-dashboard/`)

Incluye el componente compartido `src/components/buyer/BuyerScoringBadge.tsx`.

| Ubicación | Antes (burocrático/IA) | Después (humano y breve) |
| --- | --- | --- |
| Insignias de bienvenida (`P10BuyerDashboardScreen.tsx`) | `Comprador` + `Cuenta verificada` | Dejar solo `Cuenta verificada` |
| Subtítulo de bienvenida (`P10BuyerDashboardScreen.tsx`) | `Resumen de tu actividad, envíos y reputación en ZENVU.` | `Tus pedidos, reservas y favoritos en un solo lugar.` |
| Línea de métricas (`P10BuyerDashboardScreen.tsx`) | `14 compras completadas · 98% de pagos puntuales` | `14 compras · 98 % de pagos a tiempo` |
| Etiqueta de reputación (`BuyerScoringBadge.tsx`) | `Scoring del comprador` / `Nivel confiable` | `Tu reputación` / `Confiable` |
| Modal reputación: título y subtítulo (`BuyerScoringBadge.tsx`) | `¿Cómo se calcula tu scoring?` / `Transparencia algorítmica de tu reputación en ZENVU (0.00 a 5.00).` | `Cómo calculamos tu reputación` / `Se basa en tus compras y entregas, de 0 a 5.` |
| Modal reputación: factor 1 (`BuyerScoringBadge.tsx`) | `Cumplimiento de pagos y reservas (45%)` / `Pagos confirmados sin contracargos y abonos cumplidos dentro del plazo.` | `Pagos y reservas a tiempo (45 %)` / `Compras y abonos pagados dentro del plazo.` |
| Modal reputación: factor 2 (`BuyerScoringBadge.tsx`) | `Entregas confirmadas (35%)` / `Recepción oportuna de pedidos y validación correcta de PIN en compras mayores a $ 300.000 COP.` | `Entregas recibidas (35 %)` / `Pedidos recibidos sin novedades y entrega confirmada con código.` |
| Modal reputación: factor 3 (`BuyerScoringBadge.tsx`) | `Historial y uso transparente (20%)` / `Antigüedad de cuenta y ejercicio regular de garantías y derecho de retracto.` | `Historial de cuenta (20 %)` / `Tiempo en Zenvu y uso habitual de tu cuenta.` |
| Modal reputación: nota al pie (`BuyerScoringBadge.tsx`) | `Tu puntuación no usa datos sensibles ni variables discriminatorias. Puedes solicitar revisión humana desde PQRS en Mi perfil.` | `Si crees que hay un error, escríbenos desde Privacidad y ayuda en tu perfil.` |
| Tarjetas KPI (`BuyerKpiStrip.tsx`) | `En tránsito` / `Reserva pendiente` | `En camino` / `Reservas` |
| Acceso rápido perfil (`BuyerQuickActionsCard.tsx`) | `Mi perfil` / `Datos, ARCO y PQRS` | `Mi perfil` / `Privacidad y ayuda` |
| Último pedido (`BuyerRecentOrdersCard.tsx`) | `Último pedido en curso` / `Entrega protegida con PIN` | `Pedido en camino` / `Entrega con código` |
| Modal perfil: título y subtítulo (`P10BuyerDashboardScreen.tsx`) | `Mi perfil de comprador` / `Datos de muestra durante esta previsualización.` | `Tu cuenta` / Eliminar subtítulo de previsualización |
| Modal perfil: bloque legal (`P10BuyerDashboardScreen.tsx`) | `Tus derechos` / `Puedes solicitar acceso, corrección, actualización o supresión de datos personales, así como orientación por PQRS. Los datos exactos de identidad y contacto no aparecen en esta demo.` | Eliminar párrafo legal y dejar 1 enlace: `Privacidad y ayuda` |
| Estado vacío (`P10BuyerDashboardScreen.tsx`) | `Tu cuenta aún no tiene movimientos` / `Cuando realices tu primera compra o guardes favoritos verás aquí tu resumen.` | `Todavía no tienes actividad` / `Aquí verás tus pedidos, reservas y favoritos.` |
| Estado de error (`P10BuyerDashboardScreen.tsx`) | `No pudimos cargar tu resumen de cuenta` / `Inténtalo de nuevo en unos instantes.` | `No pudimos cargar tu inicio` / `Intenta de nuevo en un momento.` |
| Banner sin conexión (`P10BuyerDashboardScreen.tsx`) | `Sin conexión a internet. Mostrando la última versión disponible.` | `Sin conexión. Ves tu última información guardada.` |

## P11A: Detalle de producto (`src/screens/p11a-buyer-product-detail/`)

Incluye los textos de política de entrega y devolución mostrados desde `src/data/catalogMock.ts`.

| Ubicación | Antes (burocrático/IA) | Después (humano y breve) |
| --- | --- | --- |
| Insignia y caja de disponibilidad (`BuyerPurchasePanel.tsx`) | `Stock disponible` / `Producto sin stock disponible` | `Disponible` / `Agotado` |
| Línea de precio y envío (`BuyerPurchasePanel.tsx`) | `Precio total en COP · IVA incluido. Envío gratis.` / `El valor del envío se informa antes de pagar.` | `IVA incluido · Envío gratis` / `IVA incluido · Envío calculado al pagar` |
| Nota de código de entrega (`BuyerPurchasePanel.tsx`) | `Las compras mayores a $ 300.000 COP llevan código PIN de entrega.` | `Incluye código de entrega al recibir el pedido.` |
| Plazo de entrega estándar (`BuyerLegalCard.tsx`, `catalogMock.ts`) | `Plazo máximo de entrega` / `Hasta 5 días hábiles (máximo 8 días calendario; tope legal 30 días)` | `Entrega estimada` / `Llega en 5 días hábiles` |
| Plazo producto personalizado (`catalogMock.ts`) | `Preparación de 5 a 7 días hábiles + envío (máximo 15 días calendario; tope legal 30 días)` | `Se prepara en 5 a 7 días hábiles antes del envío` |
| Bloque retracto estándar (`BuyerLegalCard.tsx`, `catalogMock.ts`) | `Derecho de retracto` / `Tienes 5 días hábiles desde la entrega para ejercer el derecho de retracto, con reembolso en máximo 15 días calendario previa devolución física del producto.` | `Devolución disponible en 5 días hábiles.` + enlace `Garantía y devoluciones` |
| Bloque producto personalizado (`BuyerLegalCard.tsx`, `catalogMock.ts`) | `Tiempo de preparación estimado: 5 a 7 días hábiles.` + `Producto personalizado confeccionado a medida (tiempo de preparación de 5 a 7 días hábiles). Conforme al artículo 47 numeral 3 de la Ley 1480 de 2011, este bien no aplica para derecho de retracto; conserva garantía legal por calidad o idoneidad.` | `Hecho bajo pedido (5 a 7 días hábiles). Sin devolución por cambio de opinión; mantiene su garantía.` + enlace `Garantía y devoluciones` |
| Pie legal en ficha (`BuyerLegalCard.tsx`) | `Información para comprar con claridad, conforme a la Ley 1480 de 2011 y la Ley 2439 de 2024.` | Eliminar (todo el respaldo normativo vive en `Garantía y devoluciones`) |
| Modal reserva: título y subtítulo (`ReservationModal.tsx`) | `Reserva transparente` / `Revisa el abono y las condiciones antes de continuar.` | `Reservar producto` / `Sepáralo hoy con un abono del 20 %.` |
| Modal reserva: desglose (`ReservationModal.tsx`) | `Total del producto` / `Abono ahora (20 %)` / `Saldo antes del despacho (80 %)` | `Total` / `Abonas hoy (20 %)` / `Pagas antes del envío (80 %)` |
| Modal reserva: condiciones (`ReservationModal.tsx`) | `El abono del 20 % mantiene la reserva de ${product.name} durante siete días calendario. El saldo se confirma antes del despacho.` + `La reserva no es un cobro automático del saldo. Recibirás la confirmación de las condiciones antes de cualquier pago posterior.` | `Guardamos tu unidad por 7 días. Nunca cobramos el saldo sin tu permiso: tú decides cuándo pagarlo antes del envío.` |
| Modal reserva: casilla y botón (`ReservationModal.tsx`) | `Confirmo que entiendo el abono, el saldo y la vigencia de la reserva.` / `Crear reserva con abono $ ...` | `Entiendo cómo funciona la reserva.` / `Reservar con $ ...` |
| Aviso de reserva creada (`P11ABuyerProductDetailScreen.tsx`) | `Reserva creada para 1 unidad. Puedes gestionarla en Pedidos.` | `Reserva lista. Puedes verla en Pedidos.` |
| Estado vacío (`P11ABuyerProductDetailScreen.tsx`) | `Este producto no está disponible` / `Puede haber sido retirado del catálogo o no contar con ficha activa.` | `Producto no disponible` / `Ya no está en el catálogo.` |
| Banner sin conexión (`P11ABuyerProductDetailScreen.tsx`) | `Sin conexión. La ficha y sus condiciones siguen disponibles para consulta.` | `Sin conexión. Puedes ver el producto, pero conéctate para comprar.` |

## P12B: Revisar y confirmar compra (`src/screens/p12b-checkout/`)

| Ubicación | Antes (burocrático/IA) | Después (humano y breve) |
| --- | --- | --- |
| Título y subtítulo (`P12BCheckoutScreen.tsx`) | `Confirma tu compra` / `Revisa vendedores, entrega y condiciones antes de continuar.` | `Revisa tu pedido` / `Verifica tus datos de entrega y el total antes de pagar.` |
| Pasos de compra (`CheckoutParts.tsx`) | `Carrito` · `Checkout` · `Pago` | `Carrito` · `Envío` · `Pago` |
| Plazo en tarjeta vendedor (`CheckoutParts.tsx`) | `Plazo máximo de entrega` / `Hasta 5 días hábiles (máximo 8 días calendario; tope legal 30 días)` | `Entrega estimada` / `Llega en 5 días hábiles` |
| Retracto en tarjeta vendedor (`CheckoutParts.tsx`) | `Derecho de retracto` + párrafo legal completo (`withdrawalLegalNotice`) | Eliminar párrafo legal de cada tarjeta y dejar 1 enlace único al pie del resumen: `Garantía y devoluciones` |
| Aviso de personalizado (`CheckoutParts.tsx`) | `Este grupo incluye 1 producto(s) personalizado(s); revisa la excepción descrita antes de confirmar.` | `Incluye 1 producto hecho bajo pedido; no tiene devolución por cambio de opinión.` (usar plural real si hay más de 1) |
| Título formulario (`P12BCheckoutScreen.tsx`) | `Datos de facturación` | `Datos de entrega` |
| Nota de previsualización (`P12BCheckoutScreen.tsx`) | `Estos datos solo se validan en esta previsualización; no se transmiten ni se guardan.` | `Usamos estos datos para entregar tu pedido y enviarte el recibo.` |
| Error de dirección y formulario (`P12BCheckoutScreen.tsx`) | `Escribe una dirección de envío válida.` / `Completa nombre, dirección y correo para continuar.` | `Escribe tu dirección completa.` / `Completa tus datos de entrega para seguir.` |
| Título del resumen e IVA (`P12BCheckoutScreen.tsx`) | `Resumen confirmado` / `IVA incluido + añadido` | `Resumen` / `IVA` |
| Nota de código de entrega (`P12BCheckoutScreen.tsx`) | `Por superar $ 300.000 COP, este pedido requerirá PIN de entrega.` | `Te enviaremos un código para confirmar la entrega.` |
| Casilla de confirmación (`P12BCheckoutScreen.tsx`) | `Confirmo que revisé productos, vendedor, entrega y condiciones de retracto.` | `Revisé mi pedido y acepto las condiciones de envío y devolución.` + enlace `Garantía y devoluciones` |
| Botón continuar (`P12BCheckoutScreen.tsx`) | `Continuar a pagos` | `Ir a pagar` |
| Estado vacío (`P12BCheckoutScreen.tsx`) | `El resumen necesita actualizarse` / `Vuelve al carrito para confirmar de nuevo los productos y el costo de envío.` | `Tu resumen venció` / `Vuelve al carrito para revisar tus productos y el envío.` |
| Aviso sin conexión (`P12BCheckoutScreen.tsx`) | `Sin conexión: revisa conexión antes de continuar al pago.` | `Sin conexión. Conéctate para seguir al pago.` |

## P12C: Pago (`src/screens/p12c-payments/`)

Incluye los mensajes de validación devueltos por `src/services/buyerCheckoutService.ts`.

| Ubicación | Antes (burocrático/IA) | Después (humano y breve) |
| --- | --- | --- |
| Título y subtítulo inicial (`P12CPaymentScreen.tsx`) | `Pago seguro` / `Pago tokenizado con verificación 3DS y sin pedir datos de tarjeta.` | `Pago` / `Elige cómo pagar y confirma la compra con tu banco.` |
| Subtítulo tras pagar (`P12CPaymentScreen.tsx`) | `La compra quedó registrada en tu sesión actual.` | `Recibimos tu pago. Te avisaremos cuando salga tu pedido.` |
| Título tarjeta resumen (`P12CPaymentScreen.tsx`) | `Resumen del pago` | `Total` |
| Bloque seguridad de tarjeta (`P12CPaymentScreen.tsx`) | `Pago tokenizado PCI-DSS` / `No solicitamos ni almacenamos datos completos de tarjeta.` | `Pago protegido` / `No guardamos los datos de tu tarjeta.` |
| Bloque verificación de identidad (`P12CPaymentScreen.tsx`) | `Verificación adicional de identidad` / `Cuenta nueva con un total superior a $ 1.500.000 COP. Step-Up KYC tokenizado sin documentos físicos.` / `El scoring del comprador es menor a 3.0. Step-Up KYC tokenizado sin documentos físicos.` | `Confirma tu identidad` / `Por el monto de esta compra, necesitamos una confirmación rápida. No tendrás que subir documentos.` (o `Por seguridad, confirma tu identidad antes de pagar. No tendrás que subir documentos.`) |
| Botón y estado identidad (`P12CPaymentScreen.tsx`) | `Completar verificación de prueba` / `Verificación completada` | `Confirmar identidad` / `Identidad confirmada` |
| Bloque banco 3DS (`P12CPaymentScreen.tsx`) | `Autenticación 3DS` / `Autoriza la validación de tu entidad emisora para completar el pago.` / `Completar verificación 3DS` / `Verificación 3DS confirmada` | `Confirmación con tu banco` / `Aprueba el pago desde tu banco para continuar.` / `Aprobar con mi banco` / `Aprobado por tu banco` |
| Nota de código de entrega (`P12CPaymentScreen.tsx`) | `El total supera $ 300.000 COP; el PIN se utilizará únicamente para validar la entrega.` | `Te pediremos un código cuando recibas tu pedido.` |
| Tarjeta de confirmación (`P12CPaymentScreen.tsx`) | `Compra lista` / `Por el total de la compra, se solicitará un PIN al momento de la entrega.` / `Este pedido no requiere PIN de entrega.` | `Pedido confirmado` / `Te enviaremos un código para confirmar la entrega.` (omitir si el pedido no usa código) |
| Nota KYC en confirmación (`P12CPaymentScreen.tsx`) | `Verificación adicional completada sin documentos físicos.` / `No fue necesaria una verificación de identidad adicional.` | `Identidad confirmada.` (omitir si no se pidió) |
| Botón volver y sin resumen (`P12CPaymentScreen.tsx`) | `Volver al checkout` / `No encontramos un resumen confirmado. Vuelve a checkout para revisar la compra.` | `Volver al resumen` / `Vuelve al resumen para confirmar tu pedido antes de pagar.` |
| Aviso envío pendiente (`P12CPaymentScreen.tsx`) | `Falta confirmar el costo de envío. Vuelve al checkout para revisar el valor antes de pagar.` | `Falta calcular el envío. Vuelve atrás para confirmarlo.` |
| Errores de autorización (`buyerCheckoutService.ts`) | `Completa la verificación 3DS de prueba para continuar.` / `Completa la verificación adicional de prueba para este monto.` | `Aprueba el pago con tu banco para continuar.` / `Confirma tu identidad antes de pagar.` |

## P18: Mi perfil (`src/screens/p18-profile/`)

| Ubicación | Antes (burocrático/IA) | Después (humano y breve) |
| --- | --- | --- |
| Subtítulo y botón tarjeta perfil (`P18ProfileScreen.tsx`) | `Comprador verificado` / `Editar datos personales` | `Cuenta verificada` / `Editar perfil` |
| Título reputación (`P18ProfileScreen.tsx`) | `Puntuación del comprador` | `Tu reputación` |
| Cuarto indicador KPI (`P18ProfileScreen.tsx`) | `PQRS activas` | `Solicitudes` |
| Nota bajo reputación (`P18ProfileScreen.tsx`) | `La puntuación considera pedidos completados, pagos puntuales y disputas con revisión contextual.` | `Se calcula con tus compras completadas y pagos a tiempo.` |
| Accesos en móvil (`P18ProfileScreen.tsx`) | `Accesos de tu cuenta` / `Continúa donde lo necesitas.` | `Accesos rápidos` (eliminar subtítulo de relleno) |
| Acceso catálogo móvil (`P18ProfileScreen.tsx`) | `Explorar catálogo` / `Encuentra tu próximo producto` | `Catálogo` / `Ver productos` |
| Tarjeta legal ARCO móvil (`P18ProfileScreen.tsx`) | `Tus derechos sobre datos` / `Ley 1581 de 2012 · Conoce, actualiza, rectifica o suprime tus datos y solicita atención humana sobre su uso.` | Eliminar tarjeta con párrafo legal y reemplazar por fila de 1 línea: `Privacidad y ayuda` |
| Tarjeta legal ARCO escritorio (`P18ProfileScreen.tsx`) | `Tus derechos sobre datos personales` / `Ley 1581 de 2012 · Puedes conocer, actualizar y rectificar tus datos, solicitar su supresión o revocar la autorización cuando corresponda.` + `Puedes pedir atención humana y revisar el uso de tus datos por el canal de servicio.` | Eliminar tarjeta con párrafos legales y consolidar en el enlace de 1 línea `Privacidad y ayuda` |
| Tarjeta legal PQRS móvil y escritorio (`P18ProfileScreen.tsx`) | `Atención PQRS` / `Canal PQRS` / `Ley 1480 · Consulta, petición, queja o reclamo por el centro de ayuda.` / `Radicado PQRS-2026-0042` | Eliminar tarjeta y radicado de la pantalla principal; mostrar el detalle del caso dentro de `Privacidad y ayuda` |
| Enlace secundario de políticas (opcional en pie) | No existía como enlace corto | `Garantía y devoluciones` / `Términos y privacidad` |
| Modal cerrar sesión (`P18ProfileScreen.tsx`) | `Volverás a la vista de acceso.` / `Seguir en mi cuenta` | `Tendrás que volver a entrar con tu correo.` / `Cancelar` |
| Estado vacío (`P18ProfileScreen.tsx`) | `Tu perfil todavía no está disponible` / `Intenta cargarlo de nuevo para revisar tus datos.` | `No pudimos cargar tu perfil` / `Intenta de nuevo en un momento.` |
| Banner sin conexión (`BuyerAfterSalesStatePanel.tsx`) | `Sin conexión. Mostramos la información disponible en esta sesión.` | `Sin conexión. Ves tus últimos datos guardados.` |

## P30: Panel de tienda (`src/screens/p30-company-dashboard/`)

Incluye los textos del marco de tienda en `src/components/company/` y `src/preview/CompanyPreviewRouter.tsx`.

| Ubicación | Antes (burocrático/IA) | Después (humano y breve) |
| --- | --- | --- |
| Título topbar y navegación (`CompanyPreviewRouter.tsx`, `CompanySidebar.tsx`) | `Panel comercial` | `Inicio` |
| Subtítulo móvil topbar (`CompanyTopbar.tsx`) | `Empresa verificada` / `Empresa en revisión` | `Tienda verificada` / `En revisión` |
| Cápsula de contexto escritorio (`CompanyTopbar.tsx`) | `Sesión de empresa` | Eliminar (la barra ya muestra el nombre de la tienda) |
| Subtítulo cuerpo P30 (`P30CompanyDashboardScreen.tsx`) | `Tienda verificada · Resumen comercial` | `Resumen del mes` |
| Etiquetas KPI (`P30CompanyDashboardScreen.tsx`) | `Ingresos del mes` / `Pedidos pendientes` / `Stock bajo` | `Ventas del mes` / `Por preparar` / `Pocas unidades` |
| Cabecera pedidos recientes (`P30CompanyDashboardScreen.tsx`) | `Órdenes recientes` / `4 órdenes prioritarias` / `Ver todas` | `Pedidos recientes` / `4 por atender` / `Ver todos` |
| Botón principal (`P30CompanyDashboardScreen.tsx`) | `Abrir catálogo e inventario` | `Ver mi catálogo` |
| Menú lateral (`CompanySidebar.tsx`) | `Registrar / modificar` / `Multimedia` / `Control de stock` | `Nuevo producto` / `Fotos` / `Stock` |
| Avisos de secciones futuras (`CompanyPreviewRouter.tsx`) | `La gestión de órdenes estará disponible en una siguiente etapa.` / `Esta sección estará disponible en una siguiente etapa.` | `Pronto podrás gestionar todos tus pedidos aquí.` / `Esta sección llegará pronto.` |
| Estado de error (`P30CompanyDashboardScreen.tsx`) | `No pudimos cargar el panel` / `Intenta cargar los datos comerciales de nuevo.` | `No pudimos cargar tu tienda` / `Intenta de nuevo en un momento.` |
| Estado vacío (`P30CompanyDashboardScreen.tsx`) | `Aún no hay actividad` / `Cuando tu tienda reciba pedidos, verás aquí el resumen comercial.` / `Abrir catálogo` | `Todavía no tienes pedidos` / `Cuando hagas tu primera venta, verás el resumen aquí.` / `Ir al catálogo` |
| Banner sin conexión (`P30CompanyDashboardScreen.tsx`) | `Sin conexión. Mostrando el último resumen de TechStore.` | `Sin conexión. Ves los últimos datos de TechStore.` |
