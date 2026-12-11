# Arquitectura Técnica — Fase 4: Autenticación y Recuperación (P03, P03A, P03B, P04 y P04B)

- **Versión del documento:** 1.0.0
- **Alineación normativa:** `Estandares zenvu/ZENVU — Estándar Maestro de Ingeniería de Interfaces v1.2.pdf`, [ARCHITECTURE.md](ARCHITECTURE.md), WCAG 2.2 AA+, OWASP ASVS, Ley 1581 de 2012 (Habeas Data) y DSA Art. 25 (cero patrones oscuros)
- **Alcance de fase:** 5 pantallas aisladas de Autenticación y Recuperación (**P03**, **P03A**, **P03B**, **P04**, **P04B**), primitivos reutilizables en `src/components/auth/`, contratos TypeScript estrictos (`strict: true`, `0 any`), capa de servicios y validación desacoplada, e integración segura en `PreviewSwitcher.tsx` y `App.tsx`
- **Stack confirmado:** React Native + Expo (`~55`) + TypeScript (`~5.9`, `strict: true`, `noUncheckedIndexedAccess: true`) + `react-native-web`

---

## 1. Análisis de Impacto y Bloqueo Estricto de Fase 3

Antes de definir módulos nuevos, se fijan las fronteras de no regresión sobre el código ya cerrado y auditado de Fase 3.

### 1.1 Archivos estrictamente bloqueados (0 modificaciones en Fase 4)

| Ruta / Módulo bloqueado | Razón de bloqueo | Cómo se reutiliza en Fase 4 sin modificarlo |
|---|---|---|
| `src/screens/p01-home/**` | Pantalla pública P01 cerrada y validada en `<= 100dvh` | Sin cambios; `PreviewSwitcher` conserva el trigger oculto en `p01-home` |
| `src/screens/p02-catalog/**` | Catálogo público P02 cerrado | Sin cambios; se navega de vuelta mediante callbacks en `App.tsx` |
| `src/screens/p02a-product-detail/**` | Detalle público P02A cerrado | Sin cambios; `App.tsx` conecta el prop ya existente `onLoginToBuy` hacia `p03-auth-landing` |
| `src/components/navigation/BottomDock.tsx` | Cápsula flotante móvil cerrada en Fase 3 | Las pantallas P03–P04B no montan `BottomDock` (flujos de autenticación enfocados) |
| `src/components/ui/AccessibleModal.tsx` | Modal accesible con focus trap y motion cerrado | Reutilizado tal cual por `DemoRolePopover` (P03A), modal legal Ley 1581 (P03B) y `PreviewSwitcher` |
| `src/components/ui/SurfaceCard.tsx` | Cristal esmerilado y degradación sólida cerrada | Reutilizado tal cual por `AuthSplitShell`, `AuthSkeleton` y tarjetas editoriales de P03–P04B |
| `src/theme/tokens.ts` | Paleta W3C de 4 modos auditada matemáticamente | Todos los componentes Auth consumen los tokens semánticos existentes (`colors`, `components`, `RADII`, `SPACING`, `TOUCH_TARGETS`) |
| `src/utils/storage.ts` | Allowlist cerrada (`themeMode`, `accessibility`) | Intacto; ningún dato de autenticación, correo, OTP ni sesión se escribe en almacenamiento persistente |
| `src/components/icons/Icons.tsx` | Set de iconos Fase 3 (ya en 450 líneas) | Reutilizado tal cual para iconos existentes (`lock`, `shield`, `check`, `alert`, `arrow-left`, `arrow-right`, `wifi-off`, `refresh`, `sun`, `moon`, `accessibility`, `profile`); iconos exclusivos de Auth viven en `src/components/auth/AuthIcons.tsx` |

### 1.2 Archivos existentes con extensión mínima y retrocompatible

Solo **5 archivos existentes** reciben cambios acotados y estrictamente aditivos:

1. `src/types/navigation.ts`: extiende `PreviewScreenId` con los 5 IDs de Fase 4 y añade las 5 interfaces `P03*`/`P04*ScreenProps` sin alterar los tipos de Fase 3.
2. `src/components/index.ts`: agrega una única línea `export * from './auth';`.
3. `eslint.config.mts`: reemplaza los 3 bloques manuales de `no-restricted-imports` por una matriz generada para las **8 carpetas** de `src/screens/*`, más bloqueo de `AsyncStorage`/`localStorage` en módulos Auth.
4. `src/preview/PreviewSwitcher.tsx`: importa la configuración agrupada desde `src/preview/previewConfig.ts` y renderiza 2 secciones (`Público · Fase 3` y `Autenticación · Fase 4`), preservando el trigger oculto en `p01-home`.
5. `App.tsx`: conecta `onLoginToBuy` de P02A hacia `p03-auth-landing` y delega el renderizado y estado en memoria de P03–P04B a `src/preview/AuthPreviewRouter.tsx`, manteniéndose `< 270` líneas.

---

## 2. Estructura Exacta de Carpetas y Archivos Nuevos

Regla dura de modularidad: **todos los archivos nuevos son 100 % `.ts`/`.tsx` y estrictamente `< 350` líneas**.

```text
Frontend Zenvu/
├── docs/
│   ├── ARCHITECTURE.md                              # [INTACTO] Arquitectura Fase 3 (P01, P02, P02A)
│   └── ARCHITECTURE-FASE4-AUTH.md                   # [NUEVO] Este documento (P03, P03A, P03B, P04, P04B)
├── src/
│   ├── types/
│   │   ├── auth.ts                                  # [NUEVO · ~170 LOC] Roles, Ley 1581, presets demo, payloads y sesión RAM
│   │   └── navigation.ts                            # [EXTENDIDO · ~165 LOC] PreviewScreenId (8) + Props P03..P04B
│   ├── utils/
│   │   └── authValidation.ts                        # [NUEVO · ~220 LOC] Validadores puros email, password, OTP, rol y Ley 1581
│   ├── services/
│   │   └── authService.ts                           # [NUEVO · ~260 LOC] Interfaz AuthService + MockAuthService NestJS-ready
│   ├── components/
│   │   ├── index.ts                                 # [EXTENDIDO · 16 LOC] Añade export * from './auth'
│   │   └── auth/                                    # [NUEVO] Primitivos Auth reutilizables sobre SurfaceCard/Button/Modal
│   │       ├── AuthIcons.tsx                        # [NUEVO · ~160 LOC] SVG livianos Auth (mail, eye, eye-off, store, key, user-check)
│   │       ├── AuthSplitShell.tsx                   # [NUEVO · ~280 LOC] Shell responsive 1 col / split 2 col, <=100dvh, a11y, 5 estados
│   │       ├── AuthTextField.tsx                    # [NUEVO · ~230 LOC] Input >=16px/48px, label, error inline, toggle password
│   │       ├── AuthCheckbox.tsx                     # [NUEVO · ~155 LOC] Casilla accesible >=44px con soporte legal y foco visible
│   │       ├── AuthOtpInput.tsx                     # [NUEVO · ~250 LOC] 6 dígitos numéricos, pegado inteligente, tabular-nums
│   │       ├── AuthStepper.tsx                      # [NUEVO · ~135 LOC] Indicador sobrio de pasos (icono + texto, aria-current)
│   │       ├── AuthSkeleton.tsx                     # [NUEVO · ~130 LOC] Skeleton estructural CLS=0 para las 5 vistas Auth
│   │       └── index.ts                             # [NUEVO · ~35 LOC] Barrel de primitivos Auth
│   ├── preview/
│   │   ├── previewConfig.ts                         # [NUEVO · ~125 LOC] Grupos Fase 3/Fase 4, títulos de página y opciones UI
│   │   ├── AuthPreviewRouter.tsx                    # [NUEVO · ~230 LOC] Estado volátil en RAM + wiring MockAuthService P03..P04B
│   │   └── PreviewSwitcher.tsx                      # [EXTENDIDO · ~310 LOC] Secciones Público (Fase 3) vs Autenticación (Fase 4)
│   └── screens/                                     # AISLAMIENTO ESTRICTO: 8 carpetas, 0 imports cruzados entre ellas
│       ├── p01-home/                                # [BLOQUEADO - FASE 3]
│       ├── p02-catalog/                             # [BLOQUEADO - FASE 3]
│       ├── p02a-product-detail/                     # [BLOQUEADO - FASE 3]
│       ├── p03-auth-landing/                        # [NUEVO] P03 · Puerta de acceso a cuenta
│       │   ├── P03AuthLandingScreen.tsx             # [NUEVO · ~220 LOC] Landing Auth: entrar, crear cuenta o volver al catálogo
│       │   ├── AuthTrustPanel.tsx                   # [NUEVO · ~130 LOC] Pilares Plan Escudo, Ley 1581 y Ley 1480
│       │   └── index.ts                             # [NUEVO · ~5 LOC] Exporta solo P03AuthLandingScreen y su prop type
│       ├── p03a-login/                              # [NUEVO] P03A · Iniciar sesión
│       │   ├── P03ALoginScreen.tsx                  # [NUEVO · ~290 LOC] Formulario login, anti-doble-envío, enlace P04/P03B
│       │   ├── DemoRolePopover.tsx                  # [NUEVO · ~185 LOC] Popover compacto (buyer/seller/admin/error) sobre AccessibleModal
│       │   └── index.ts                             # [NUEVO · ~5 LOC]
│       ├── p03b-register/                           # [NUEVO] P03B · Crear cuenta (2 pasos, rol excluyente)
│       │   ├── P03BRegisterScreen.tsx               # [NUEVO · ~310 LOC] Paso 1 (rol + datos) y Paso 2 (password + Ley 1581)
│       │   ├── RegistrationRoleSelector.tsx         # [NUEVO · ~165 LOC] Radiogroup excluyente buyer vs seller (draft, 0 PDFs)
│       │   ├── Ley1581ConsentBlock.tsx              # [NUEVO · ~180 LOC] 3 checkboxes defaults false + modal informativo ARCO
│       │   └── index.ts                             # [NUEVO · ~5 LOC]
│       ├── p04-password-recovery/                   # [NUEVO] P04 · Recuperar contraseña + OTP 6 dígitos
│       │   ├── P04PasswordRecoveryScreen.tsx        # [NUEVO · ~295 LOC] Solicitud neutra sin enumeración + verificación OTP 6 dígitos
│       │   ├── RecoveryNoticeCard.tsx               # [NUEVO · ~110 LOC] Aviso de privacidad anti-enumeración y vigencia OTP
│       │   └── index.ts                             # [NUEVO · ~5 LOC]
│       └── p04b-reset-password/                     # [NUEVO] P04B · Definir nueva contraseña
│           ├── P04BResetPasswordScreen.tsx          # [NUEVO · ~285 LOC] Nueva contraseña, confirmación, estado éxito y vuelta a P03A
│           ├── PasswordStrengthMeter.tsx            # [NUEVO · ~145 LOC] Barra + checklist accesible (4 requisitos, icono + texto)
│           └── index.ts                             # [NUEVO · ~5 LOC]
├── __tests__/
│   ├── unit/
│   │   ├── authValidation.test.ts                   # [NUEVO · ~220 LOC] Validadores, rol excluyente, Ley 1581 y formato oración
│   │   └── authService.test.ts                      # [NUEVO · ~200 LOC] MockAuthService, anti-enumeración y 0 escrituras en storage
│   ├── screens/
│   │   ├── P03AuthLandingScreen.test.tsx            # [NUEVO · ~150 LOC]
│   │   ├── P03ALoginScreen.test.tsx                 # [NUEVO · ~190 LOC]
│   │   ├── P03BRegisterScreen.test.tsx              # [NUEVO · ~220 LOC]
│   │   ├── P04PasswordRecoveryScreen.test.tsx       # [NUEVO · ~190 LOC]
│   │   └── P04BResetPasswordScreen.test.tsx         # [NUEVO · ~190 LOC]
│   └── e2e/
│       └── auth-fase4.spec.ts                       # [NUEVO · QA] Playwright 5 viewports x 4 modos + axe-core + <=100dvh
├── App.tsx                                          # [EXTENDIDO · ~265 LOC] Conecta onLoginToBuy -> P03 y delega Fase 4
└── eslint.config.mts                                # [EXTENDIDO · ~225 LOC] Aislamiento 8 carpetas + prohibición storage en Auth
```

### 2.1 Especificación de Primitivos en `src/components/auth/`

| Componente | Dependencias de Fase 3 reutilizadas | Contrato visual, responsive y accesibilidad (WCAG 2.2 AA+) |
|---|---|---|
| `AuthSplitShell.tsx` | `SurfaceCard`, `Button`, `ZenvuLogo`, `Icon`, `AccessibilityPopover`, `OfflineBanner`, `ErrorState`, `useTheme`, `useResponsive`, `getWebFocusRingStyle` | Cabecera compacta limpia (botón volver, marca, toggle tema y accesibilidad). `<768px`: 1 columna fluida sin `BottomDock`. `>=768px`: split asimétrico `44% / 56%` centrado (`maxWidth: 1120` en desktop/wide, `880` en tablet). Un único `<h1>` (`aria-level={1}`), landmarks `banner` y `main#main-content`, skip-link en web. Gestiona los 5 estados `UiAsyncState` de forma uniforme. |
| `AuthTextField.tsx` | `Icon`, `AuthIcon`, `useTheme`, `getWebFocusRingStyle`, `RADII`, `SPACING`, `TOUCH_TARGETS` | Label visible persistente (`bodyDense`, peso `600`), `TextInput` con `fontSize >= 16` (evita auto-zoom iOS), `minHeight: 48`, borde `1px` (`2px` en alto contraste), estado de error con icono `alert` + texto `role="alert"` (`statusDanger`), `aria-invalid`, `aria-describedby`. Nunca `autoFocus`. Toggle mostrar/ocultar contraseña `>= 44×44` con `aria-pressed`. |
| `AuthCheckbox.tsx` | `Icon`, `useTheme`, `getWebFocusRingStyle`, `RADII`, `TOUCH_TARGETS` | Área táctil mínima `44×44` alrededor de caja visual `22×22`, `accessibilityRole="checkbox"`, `accessibilityState={{ checked, disabled }}`, `aria-checked`, marca `check` sobre `colors.accentBg` con `colors.accentOnBg`. Soporta enlace secundario opcional (ej. abrir modal Ley 1581) como botón independiente sin anidar controles interactivos. |
| `AuthOtpInput.tsx` | `useTheme`, `getWebFocusRingStyle`, `RADII`, `TOUCH_TARGETS` | Exactamente 6 celdas numéricas (`tabular-nums`, `inputMode="numeric"`, `keyboardType="number-pad"`, `autoComplete="one-time-code"`). En `320px` usa celdas fluidas (`flex: 1`, `minHeight: 48`, `gap: 6`) garantizando `0px` de overflow horizontal. Soporta pegado de 6 dígitos en cualquier celda, avance automático al escribir y retroceso con `Backspace`. |
| `AuthStepper.tsx` | `Icon`, `useTheme`, `RADII`, `SPACING` | Barra compacta de 2 o 3 pasos con `tabular-nums`, indicador de paso actual (`aria-current="step"`), pasos completados con icono `check` (nunca solo color) y etiquetas breves en formato oración. |
| `AuthSkeleton.tsx` | `SurfaceCard`, `Skeleton`, `RADII`, `SPACING` | 5 layouts esqueleto (`landing`, `login`, `register`, `recovery`, `reset`) con las mismas dimensiones de tarjeta y controles que el estado `ideal` (`CLS = 0`), estático cuando `reduceMotion === true`. |
| `AuthIcons.tsx` | `react-native-svg` | Set mínimo de 6 iconos SVG propios de autenticación (`mail`, `eye`, `eye-off`, `store`, `key`, `user-check`) para mantener `src/components/icons/Icons.tsx` intacto. |

### 2.2 Reglas ESLint de Aislamiento en `eslint.config.mts`

Para impedir cualquier importación cruzada entre las **8 carpetas** de `src/screens/*` y bloquear persistencia ilegal en el dominio Auth, `eslint.config.mts` se amplía con una configuración declarativa generada a partir de `ISOLATED_SCREEN_DIRS`:

```ts
const ISOLATED_SCREEN_DIRS = [
  'p01-home',
  'p02-catalog',
  'p02a-product-detail',
  'p03-auth-landing',
  'p03a-login',
  'p03b-register',
  'p04-password-recovery',
  'p04b-reset-password',
] as const;

const screenIsolationConfigs: Linter.Config[] = ISOLATED_SCREEN_DIRS.map(
  (currentDir) => {
    const forbiddenDirs = ISOLATED_SCREEN_DIRS.filter((d) => d !== currentDir);
    const patterns = forbiddenDirs.flatMap((dir) => [
      `**/${dir}*`,
      `../${dir}*`,
    ]);

    return {
      files: [`src/screens/${currentDir}/**/*.{ts,tsx}`],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: patterns,
                message: `Aislamiento estricto: ${currentDir} no puede importar desde otras pantallas en src/screens/.`,
              },
            ],
          },
        ],
      },
    };
  },
);

const authStorageGuardConfig: Linter.Config = {
  files: [
    'src/components/auth/**/*.{ts,tsx}',
    'src/screens/p03-*/**/*.{ts,tsx}',
    'src/screens/p04-*/**/*.{ts,tsx}',
    'src/services/authService.ts',
    'src/preview/AuthPreviewRouter.tsx',
  ],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: '@react-native-async-storage/async-storage',
            message:
              'Prohibido usar AsyncStorage en módulos Auth. La sesión preview vive solo en memoria; storage.ts mantiene allowlist cerrada.',
          },
        ],
        patterns: [
          {
            group: ['**/utils/storage*'],
            message:
              'Los módulos Auth no deben escribir en storage.ts (solo preferencias de tema y accesibilidad).',
          },
        ],
      },
    ],
    'no-restricted-globals': [
      'error',
      {
        name: 'localStorage',
        message:
          'Prohibido usar localStorage en módulos Auth (OWASP ASVS y Ley 1581).',
      },
      {
        name: 'sessionStorage',
        message:
          'Prohibido usar sessionStorage en módulos Auth; usa estado volátil en memoria.',
      },
    ],
  },
};
```

> **Nota sobre precedencia en ESLint 9 flat config:** Como `no-restricted-imports` en una regla posterior sobreescribe el valor anterior si coinciden los mismos `files`, las restricciones de almacenamiento en `src/screens/p03-*` y `p04-*` se fusionan dentro del mismo generador `screenIsolationConfigs` para carpetas `p03-*`/`p04-*`, evitando que una regla pise a la otra. Además, se añade `AuthTextField: 'input'` y `AuthCheckbox: 'input'` al mapa `settings['jsx-a11y'].components`.

---

## 3. Contratos TypeScript Estrictos (`strict: true`, `0 any`)

### 3.1 Tipos de Autenticación (`src/types/auth.ts`)

```ts
/** Roles RBAC de la plataforma ZENVU */
export type AuthRole = 'buyer' | 'seller' | 'admin';

/**
 * Rol seleccionable en registro (P03B).
 * Invariante estricto: estrictamente excluyente (nunca un arreglo ni ambos a la vez).
 * El rol `admin` nunca se auto-registra desde UI pública.
 */
export type RegistrationRole = 'buyer' | 'seller';

/** Estado inicial obligatorio al crear cuenta de vendedor sin fricción */
export type SellerOnboardingStatus = 'draft';

/** Presets de demostración controlada en P03A (0 secretos ni contraseñas embebidas) */
export type DemoRolePreset = 'buyer' | 'seller' | 'admin' | 'error';

export interface DemoRolePresetOption {
  readonly preset: DemoRolePreset;
  readonly label: string;
  readonly description: string;
  readonly badgeLabel: string;
  readonly targetRole?: AuthRole;
}

/**
 * Consentimientos Ley 1581 de 2012 (Habeas Data · Colombia) y DSA Art. 25.
 * Invariante: todos los valores iniciales son estrictamente `false` (prohibido premarcar).
 * Validación obligatoria: `termsAccepted && personalDataAccepted`.
 * `marketingAccepted` es estrictamente opcional.
 */
export interface Ley1581Consents {
  readonly termsAccepted: boolean;
  readonly personalDataAccepted: boolean;
  readonly marketingAccepted: boolean;
}

export const DEFAULT_LEY_1581_CONSENTS: Ley1581Consents = {
  termsAccepted: false,
  personalDataAccepted: false,
  marketingAccepted: false,
} as const;

export interface LoginPayload {
  readonly email: string;
  readonly password: string;
}

interface BaseRegisterPayload {
  readonly fullName: string;
  readonly email: string;
  readonly password: string;
  readonly confirmPassword: string;
  readonly consents: Ley1581Consents;
}

export interface BuyerRegisterPayload extends BaseRegisterPayload {
  readonly role: 'buyer';
}

export interface SellerRegisterPayload extends BaseRegisterPayload {
  readonly role: 'seller';
  /** Vendedor inicia en borrador sin documentos bloqueantes */
  readonly sellerOnboardingStatus: SellerOnboardingStatus;
  /** Cero PDFs requeridos durante el registro inicial */
  readonly requiredInitialPdfs: 0;
  readonly storeDraftName?: string;
}

/** Unión discriminada: impide en tiempo de compilación mezclar buyer y seller */
export type RegisterPayload = BuyerRegisterPayload | SellerRegisterPayload;

export interface RecoveryRequestPayload {
  readonly email: string;
}

export interface RecoveryOtpVerifyPayload {
  readonly email: string;
  /** Exactamente 6 dígitos numéricos */
  readonly otpCode: string;
}

export interface ResetPasswordPayload {
  readonly email: string;
  /** Identificador efímero en memoria emitido tras verificar el OTP */
  readonly resetSessionId: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
}

/**
 * Sesión ligera de previsualización UI.
 * INVARIANTE DE SEGURIDAD: existe únicamente en memoria (RAM / React state).
 * Jamás se persiste en localStorage, sessionStorage ni AsyncStorage.
 */
export interface AuthSessionPreview {
  readonly sessionId: string;
  readonly role: AuthRole;
  readonly displayName: string;
  readonly maskedEmail: string;
  readonly sellerOnboardingStatus?: SellerOnboardingStatus;
  readonly requiredInitialPdfs?: 0;
  readonly isDemoSession: boolean;
  readonly authenticatedAtIso: string;
}

/** Resultado neutro al solicitar recuperación (sin enumeración de cuentas) */
export interface RecoveryRequestConfirmation {
  readonly maskedEmail: string;
  readonly expiresInMinutes: 10;
  readonly resendCooldownSeconds: 60;
  readonly neutralMessage: string;
}

/** Autorización efímera en memoria tras validar OTP de 6 dígitos en P04 */
export interface RecoveryVerificationToken {
  readonly email: string;
  readonly maskedEmail: string;
  readonly resetSessionId: string;
  readonly verifiedAtIso: string;
}

export interface PasswordStrengthChecks {
  readonly hasMinLength: boolean;
  readonly hasUppercase: boolean;
  readonly hasLowercase: boolean;
  readonly hasNumber: boolean;
}

export type PasswordStrengthLevel = 'weak' | 'fair' | 'strong';

export interface PasswordValidationResult {
  readonly isValid: boolean;
  readonly level: PasswordStrengthLevel;
  readonly checks: PasswordStrengthChecks;
  readonly errorMessage: string | null;
}

export type AuthNoticeTone = 'info' | 'success' | 'warning' | 'danger';

export interface AuthBannerNotice {
  readonly tone: AuthNoticeTone;
  readonly title: string;
  readonly message: string;
}
```

### 3.2 Extensión Limpia de `src/types/navigation.ts`

Los tipos existentes (`DockTabId`, `P01HomeScreenProps`, `P02CatalogScreenProps`, `P02AProductDetailScreenProps`) permanecen intactos. Se amplía `PreviewScreenId` y se agregan los 5 contratos de props puros y desacoplados:

```ts
import type {
  AuthBannerNotice,
  AuthSessionPreview,
  DemoRolePreset,
  LoginPayload,
  RecoveryOtpVerifyPayload,
  RecoveryRequestConfirmation,
  RecoveryRequestPayload,
  RegisterPayload,
  RegistrationRole,
  ResetPasswordPayload,
} from './auth';

export type PreviewScreenId =
  | 'p01-home'
  | 'p02-catalog'
  | 'p02a-product-detail'
  | 'p03-auth-landing'
  | 'p03a-login'
  | 'p03b-register'
  | 'p04-password-recovery'
  | 'p04b-reset-password';

/** P03 · Puerta de entrada de autenticación (src/screens/p03-auth-landing/) */
export interface P03AuthLandingScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly activeSession?: AuthSessionPreview | null;
  /** Contexto breve cuando el usuario viene de P02A ("Para comprar Laptop Gaming Z15") */
  readonly returnContextLabel?: string;
  readonly onContinueToLogin: () => void;
  readonly onContinueToRegister: (preferredRole?: RegistrationRole) => void;
  readonly onContinueAsGuest: () => void;
  readonly onSignOutPreview?: () => void;
  readonly onBack: () => void;
  readonly onRetry: () => void;
}

/** P03A · Iniciar sesión (src/screens/p03a-login/) */
export interface P03ALoginScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly isSubmitting?: boolean;
  readonly initialEmail?: string;
  readonly activeSession?: AuthSessionPreview | null;
  readonly bannerNotice?: AuthBannerNotice | null;
  readonly onSubmitLogin: (payload: LoginPayload) => Promise<void> | void;
  readonly onSelectDemoPreset: (preset: DemoRolePreset) => Promise<void> | void;
  readonly onGoToRegister: () => void;
  readonly onGoToRecovery: (prefillEmail?: string) => void;
  readonly onSignOutPreview?: () => void;
  readonly onBack: () => void;
  readonly onRetry: () => void;
}

/** P03B · Crear cuenta con rol excluyente y Ley 1581 (src/screens/p03b-register/) */
export interface P03BRegisterScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly isSubmitting?: boolean;
  readonly initialRole?: RegistrationRole;
  readonly activeSession?: AuthSessionPreview | null;
  readonly bannerNotice?: AuthBannerNotice | null;
  readonly onSubmitRegister: (payload: RegisterPayload) => Promise<void> | void;
  readonly onGoToLogin: () => void;
  readonly onBack: () => void;
  readonly onRetry: () => void;
}

/** P04 · Recuperar contraseña y código OTP de 6 dígitos (src/screens/p04-password-recovery/) */
export interface P04PasswordRecoveryScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly isSubmitting?: boolean;
  readonly initialEmail?: string;
  readonly initialStep?: 'request' | 'verify';
  readonly recoveryConfirmation?: RecoveryRequestConfirmation | null;
  readonly bannerNotice?: AuthBannerNotice | null;
  readonly onRequestRecovery: (
    payload: RecoveryRequestPayload,
  ) => Promise<boolean> | boolean;
  readonly onVerifyOtp: (
    payload: RecoveryOtpVerifyPayload,
  ) => Promise<boolean> | boolean;
  readonly onResendOtp: (email: string) => Promise<boolean> | boolean;
  readonly onGoToLogin: () => void;
  readonly onBack: () => void;
  readonly onRetry: () => void;
}

/** P04B · Restablecer contraseña (src/screens/p04b-reset-password/) */
export interface P04BResetPasswordScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly isSubmitting?: boolean;
  readonly email?: string;
  readonly maskedEmail?: string;
  readonly resetSessionId?: string | null;
  readonly isCompleted?: boolean;
  readonly bannerNotice?: AuthBannerNotice | null;
  readonly onSubmitReset: (
    payload: ResetPasswordPayload,
  ) => Promise<boolean> | boolean;
  readonly onRequestNewCode: () => void;
  readonly onGoToLogin: () => void;
  readonly onBack: () => void;
  readonly onRetry: () => void;
}
```

---

## 4. Capa de Validaciones y Servicios (`src/utils/authValidation.ts` + `src/services/authService.ts`)

### 4.1 Validaciones Puras (`src/utils/authValidation.ts`)

Todas las funciones son deterministas, puras, sin efectos secundarios y retornan mensajes en español `es-CO` en **formato oración estricto** (verificables por `isValidSentenceCase`).

| Función | Regla exacta | Mensaje de error UX (formato oración) |
|---|---|---|
| `normalizeEmail(raw)` | `raw.trim().toLowerCase()` | — |
| `validateEmail(raw)` | No vacío, `<= 254` chars, sin espacios, parte local `<= 64`, formato RFC/UX `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/` | `"Ingresa un correo electrónico válido."` |
| `evaluatePasswordStrength(password)` | `length >= 8`, `/[A-Z]/`, `/[a-z]/`, `/[0-9]/`. Nivel: `weak` (`< 3` checks), `fair` (`3`), `strong` (`4` checks) | `"La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número."` |
| `validatePasswordConfirmation(pwd, confirm)` | `confirm.length > 0 && pwd === confirm` | `"Las contraseñas no coinciden."` |
| `validateFullName(raw)` | `trim().length >= 2`, `<= 80`, sin caracteres de control | `"Ingresa tu nombre completo."` |
| `validateRegistrationRole(role)` | Solo `'buyer' \| 'seller'` (nunca ambos ni arreglo) | `"Selecciona un tipo de cuenta para continuar."` |
| `validateLey1581Consents(consents)` | Obliga `termsAccepted === true && personalDataAccepted === true`. `marketingAccepted` siempre opcional | `"Debes aceptar los términos y el tratamiento de datos personales (Ley 1581) para continuar."` |
| `sanitizeOtpInput(raw)` | Remueve todo lo no numérico (`/\D/g`) y recorta a `6` caracteres | — |
| `validateOtpCode(code)` | Exactamente `/^\d{6}$/` | `"Ingresa el código OTP de 6 dígitos numéricos."` |
| `maskEmailAddress(email)` | Oculta el cuerpo local dejando 1–2 caracteres visibles (ej. `c***@zenvu.co`) | — |
| `canSubmitAuthForm(isSubmitting, uiState)` | Retorna `false` si `isSubmitting === true` o `uiState === 'offline' \|\| uiState === 'loading'` | Protección uniforme contra doble envío |

### 4.2 Contrato de Servicio Preparado para NestJS (`src/services/authService.ts`)

```ts
export type AuthErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_CREDENTIALS'
  | 'INVALID_OR_EXPIRED_OTP'
  | 'INVALID_RESET_SESSION'
  | 'RATE_LIMITED'
  | 'NETWORK_OFFLINE'
  | 'SERVER_ERROR'
  | 'ABORTED';

export interface AuthError {
  readonly code: AuthErrorCode;
  readonly message: string;
  readonly fieldErrors?: Readonly<Record<string, string>>;
  readonly statusCode?: number;
}

export type AuthResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: AuthError };

export const AUTH_API_ENDPOINTS = {
  login: '/api/v1/auth/login',
  register: '/api/v1/auth/register',
  requestPasswordRecovery: '/api/v1/auth/password/request-otp',
  verifyRecoveryOtp: '/api/v1/auth/password/verify-otp',
  resetPassword: '/api/v1/auth/password/reset',
  logout: '/api/v1/auth/logout',
} as const;

export interface AuthService {
  login(
    payload: LoginPayload,
    signal?: AbortSignal,
  ): Promise<AuthResult<AuthSessionPreview>>;
  loginWithDemoPreset(
    preset: DemoRolePreset,
    signal?: AbortSignal,
  ): Promise<AuthResult<AuthSessionPreview>>;
  register(
    payload: RegisterPayload,
    signal?: AbortSignal,
  ): Promise<AuthResult<AuthSessionPreview>>;
  requestPasswordRecovery(
    payload: RecoveryRequestPayload,
    signal?: AbortSignal,
  ): Promise<AuthResult<RecoveryRequestConfirmation>>;
  verifyRecoveryOtp(
    payload: RecoveryOtpVerifyPayload,
    signal?: AbortSignal,
  ): Promise<AuthResult<RecoveryVerificationToken>>;
  resetPassword(
    payload: ResetPasswordPayload,
    signal?: AbortSignal,
  ): Promise<AuthResult<{ readonly completed: true }>>;
  signOut(signal?: AbortSignal): Promise<AuthResult<{ readonly signedOut: true }>>;
}
```

### 4.3 Reglas de Seguridad e Idempotencia de `MockAuthService`

1. **Cero secretos en cliente:** `MockAuthService` no contiene contraseñas válidas, JWT reales, API keys ni hashes de cuentas reales.
2. **Presets demo (`DEMO_ROLE_PRESETS`):**
   - `buyer`: retorna `AuthSessionPreview` en RAM con `role: 'buyer'`, `displayName: 'Camila Rojas (Demo comprador)'`, `maskedEmail: 'c***@zenvu.co'`, `isDemoSession: true`.
   - `seller`: retorna `AuthSessionPreview` en RAM con `role: 'seller'`, `sellerOnboardingStatus: 'draft'`, `requiredInitialPdfs: 0`, `displayName: 'Taller Norte (Demo vendedor)'`, `isDemoSession: true`.
   - `admin`: retorna `AuthSessionPreview` en RAM con `role: 'admin'`, `displayName: 'Operaciones ZENVU (Demo admin)'`, `isDemoSession: true`.
   - `error`: retorna `{ ok: false, error: { code: 'INVALID_CREDENTIALS', message: 'Correo o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.' } }`.
3. **Anti-enumeración estricta en P04 (`requestPasswordRecovery`):**
   - Para cualquier correo con sintaxis válida (exista o no), responde `ok: true` con exactamente el mismo mensaje neutro:
     `"Si el correo está registrado en ZENVU, enviamos un código OTP de 6 dígitos con vigencia de 10 minutos."`
   - Nunca revela si un correo existe, está bloqueado o pertenece a un rol específico.
4. **Verificación OTP y Reset (`verifyRecoveryOtp` / `resetPassword`):**
   - Valida formato exacto de 6 dígitos numéricos (`/^\d{6}$/`). En modo mock de demostración/QA, acepta cualquier código de 6 dígitos excepto el código reservado de prueba de fallo (`000000`) que simula `INVALID_OR_EXPIRED_OTP` con mensaje neutro (`"El código OTP es inválido o ha expirado. Solicita uno nuevo."`).
   - Al verificar con éxito, genera un `resetSessionId` efímero solo en memoria del servicio (`Map` interno en RAM), que se invalida inmediatamente tras completar `resetPassword` (un solo uso / idempotencia ante reenvío).
5. **Protección contra doble envío (`isSubmitting`):**
   - Las pantallas deshabilitan el `Button` (`isSubmitting={true}`) mientras la promesa está en curso y mantienen un ref `inFlightRef` que descarta pulsaciones simultáneas (teclado `Enter` + clic) antes del siguiente render.
6. **Ruta limpia hacia NestJS futuro:**
   - Al integrar el backend real, se implementa `HttpAuthService` sobre `AUTH_API_ENDPOINTS` enviando solicitudes HTTPS con `credentials: 'include'` (cookies `HttpOnly; Secure; SameSite=Lax` en web) o `expo-secure-store` en iOS/Android nativo, sin tocar ninguna de las 5 pantallas ni sus tests.

---

## 5. Integración en `PreviewSwitcher.tsx` y `App.tsx` sin Romper Fase 3

### 5.1 Agrupación en `PreviewSwitcher.tsx` + `src/preview/previewConfig.ts`

`PreviewSwitcher.tsx` conserva todos los `testID` y comportamientos cerrados en Fase 3, dividiendo las pantallas en dos grupos explícitos:

| Grupo en modal | Pantallas | `shortLabel` | `document.title` en Web |
|---|---|---|---|
| **Público · Fase 3** | `p01-home`, `p02-catalog`, `p02a-product-detail` | `P01`, `P02`, `P02A` | `ZENVU — Inicio`, `ZENVU — Catálogo público`, `ZENVU — Detalle de producto` |
| **Autenticación · Fase 4** | `p03-auth-landing`, `p03a-login`, `p03b-register`, `p04-password-recovery`, `p04b-reset-password` | `P03`, `P03A`, `P03B`, `P04`, `P04B` | `ZENVU — Acceso a tu cuenta`, `ZENVU — Iniciar sesión`, `ZENVU — Crear cuenta`, `ZENVU — Recuperar contraseña`, `ZENVU — Nueva contraseña` |

**Invariantes obligatorios de `PreviewSwitcher.tsx`:**
- El botón flotante (`testID="preview-switcher-trigger"`) permanece **oculto cuando `activeScreen === 'p01-home'`** (idéntico al cierre de Fase 3).
- El trigger es visible en `P02`, `P02A`, `P03`, `P03A`, `P03B`, `P04` y `P04B`, posicionado con `position: 'fixed'` en web (`bottom: 10, right: 12` en desktop; cabecera compacta en móvil) sin agregar altura al flujo vertical (`100dvh` intacto).
- La sección `Estado de vista (5 estados obligatorios)` controla `uiState` (`ideal`, `loading`, `empty`, `error`, `offline`) tanto para Fase 3 como para las 5 pantallas de Fase 4.
- La sección `Producto en detalle (P02A)` se mantiene intacta para no romper ninguna prueba existente de Fase 3.

### 5.2 Integración limpia en `App.tsx` y `src/preview/AuthPreviewRouter.tsx`

- En `App.tsx`, el callback ya existente de P02A se conecta sin modificar `P02AProductDetailScreen.tsx`:
  - `onLoginToBuy={(productId) => handleOpenAuthFromProduct(productId)}`
  - Guarda `pendingAuthProductId` y `authReturnScreen = 'p02a-product-detail'` en estado local de `App.tsx`, y cambia `activeScreen` a `'p03-auth-landing'`.
- Se extrae un helper puro `isAuthScreenId(screen: PreviewScreenId)` en `src/preview/previewConfig.ts`.
- Cuando `isAuthScreenId(activeScreen)` es `true`, `App.tsx` renderiza `<AuthPreviewRouter ... />`, que gestiona:
  - `authSession: AuthSessionPreview | null` (solo en memoria RAM).
  - `preferredRegisterRole: RegistrationRole` (`'buyer'` por defecto).
  - `recoveryEmail`, `recoveryConfirmation`, `verifiedResetToken` y `resetCompleted` (solo en memoria RAM; se limpian al salir o cambiar de flujo).
  - Transiciones desacopladas entre `P03 -> P03A`, `P03 -> P03B`, `P03A -> P04 -> P04B -> P03A`, y retorno seguro (`onBack`) hacia `authReturnScreen` (`p02a-product-detail` o `p01-home`).

---

## 6. Presupuesto de Viewport (`<= 100dvh`), Estrategia de Pruebas y Auditoría

### 6.1 Presupuesto `<= 100dvh` en Escritorio (`1280×800` y `1440×900`)

Cuando `responsive.fitDesktopViewport === true` (`width >= 1280 && height >= 760 && fontScaleMultiplier === 1`), `AuthSplitShell` activa el modo compacto de escritorio para asegurar `scrollHeight <= innerHeight + 4` en las 5 pantallas:

| Pantalla | Cabecera Auth (`topBar`) | Contenedor Split (`paddingY`) | Altura estimada tarjeta principal | Altura total estimada | Margen en `1280×800` |
|---|---|---|---|---|---|
| **P03 · Landing Auth** | `56px` | `32px` | `~560px` (marca + 2 CTAs + pilares) | `~648px` | `152px` libres |
| **P03A · Login** | `56px` | `32px` | `~590px` (2 inputs + link + CTA + botón demo) | `~678px` | `122px` libres |
| **P03B · Registro (Paso 1)** | `56px` | `32px` | `~610px` (`AuthStepper` + selector 2 roles + 2 inputs + CTA) | `~698px` | `102px` libres |
| **P03B · Registro (Paso 2)** | `56px` | `32px` | `~630px` (`AuthStepper` + 2 inputs password + medidor compacto + 3 checkboxes Ley 1581 + CTA) | `~718px` | `82px` libres |
| **P04 · Recuperación (Fase 1 / Fase 2)** | `56px` | `32px` | `~540px` / `~580px` (`AuthStepper` + correo o 6 celdas OTP + aviso neutro + CTA) | `~628px` / `~668px` | `>= 132px` libres |
| **P04B · Nueva contraseña** | `56px` | `32px` | `~620px` (`AuthStepper` + 2 inputs password + checklist 4 reglas + CTA) | `~708px` | `92px` libres |

> **Regla de degradación segura:** Si `accessibility.fontScaleMultiplier > 1` (hasta `200%`), `height < 760` o `width < 1280` (`320×568`, `390×844`, `768×1024`), `AuthSplitShell` desactiva la compactación estricta y habilita `ScrollView` fluido con `keyboardShouldPersistTaps="handled"` y `0px` de overflow horizontal.

### 6.2 Estrategia de Pruebas Unitarias, de Componente, Seguridad y QA

1. **Pruebas unitarias (`__tests__/unit/`):**
   - `authValidation.test.ts`: correos válidos/inválidos, normalización, política de contraseña (`>= 8`, mayúscula, minúscula, número), OTP exacto 6 dígitos + pegado sucio, rol excluyente `'buyer' | 'seller'`, consentimientos Ley 1581 (`DEFAULT_LEY_1581_CONSENTS` todo `false`, obligatoriedad de términos + datos y opcionalidad de marketing), y auditoría automática `isValidSentenceCase` sobre todo el copy/mensajes de error de Fase 4.
   - `authService.test.ts`: pruebas de `MockAuthService` para los 4 presets demo (sin contraseñas embebidas), registro comprador vs vendedor (`sellerOnboardingStatus: 'draft'`, `requiredInitialPdfs: 0`), anti-enumeración idéntica para correos registrados y no registrados, expiración/rechazo OTP `000000`, consumo único de `resetSessionId` y aserción de que `AsyncStorage.setItem` / `localStorage.setItem` se invocan `0` veces.
2. **Pruebas de componentes y pantallas (`__tests__/screens/`):**
   - `P03AuthLandingScreen.test.tsx`: 5 estados UI (`ideal`, `loading`, `empty`, `error`, `offline`), callbacks puros (`onContinueToLogin`, `onContinueToRegister`, `onContinueAsGuest`, `onBack`, `onRetry`) y ausencia de `BottomDock`.
   - `P03ALoginScreen.test.tsx`: validación inline, toggle mostrar/ocultar contraseña, bloqueo `isSubmitting` anti-doble-envío, apertura/cierre con retorno de foco de `DemoRolePopover` y selección de los 4 presets (`buyer`, `seller`, `admin`, `error`).
   - `P03BRegisterScreen.test.tsx`: radiogroup estrictamente excluyente (`buyer` vs `seller`), aviso de modo `draft` con `0` PDFs iniciales al elegir vendedor, checkboxes Ley 1581 inicializados en `false`, bloqueo de envío sin términos o datos personales, apertura de modal legal y paso completo con `marketingAccepted: false`.
   - `P04PasswordRecoveryScreen.test.tsx`: envío neutro sin enumeración, transición a fase OTP, ingreso/pegado de 6 dígitos numéricos, rechazo de caracteres no numéricos, contador tabular de reenvío y estados `loading`/`error`/`offline`.
   - `P04BResetPasswordScreen.test.tsx`: estado `empty` sin `resetSessionId` (con CTA a P04), medidor de contraseña con icono + texto (4 requisitos), validación de confirmación, envío protegido con `isSubmitting` y pantalla de éxito con CTA hacia P03A.
3. **Puertas de calidad locales (exit code `0` obligatorio):**
   - `npm run typecheck` (`tsc --noEmit` — `0` errores, `0 any`)
   - `npm run lint` (`eslint . --max-warnings 0` — valida aislamiento de las 8 carpetas y 0 uso de storage en Auth)
   - `npm run test` (regresión 100 % verde de Fase 3 + nueva suite Fase 4)
   - `npm run build:web && npm run check:budgets` (bundle limpio en `dist/` y `assets/ <= 1.20 MB`)
4. **Auditoría de seguridad (`elena-seguridad`):**
   - Verificar ausencia total de secretos/contraseñas en código fuente y bundle exportado (`dist/`).
   - Confirmar `storage.ts` intacto y `0` escrituras de PII/sesión/OTP en `localStorage`/`AsyncStorage`.
   - Verificar mensajes neutros anti-enumeración en P04, un solo uso del `resetSessionId` en P04B y defaults `false` de Ley 1581 en P03B.
   - Revisar ausencia de `dangerouslySetInnerHTML`, `eval` y enlaces inseguros.
5. **Verificación QA real (`tomas-qa` en Playwright + `@axe-core/playwright`):**
   - Recorrer P03, P03A, P03B (Paso 1 y Paso 2), P04 (Fase 1 y Fase 2) y P04B en los **5 viewports** (`320×568`, `390×844`, `768×1024`, `1280×800`, `1440×900`) y **4 modos visuales** (`light`, `dark`, `light+high-contrast`, `dark+high-contrast`).
   - Verificar `scrollHeight <= innerHeight + 4` (`<= 100dvh`) en `1280×800` y `1440×900` al `100%` de escala, `0px` de overflow horizontal en los 5 viewports, `0` violaciones `wcag2a`/`aa`/`21aa`/`22aa`, `0` errores de consola, `0` botones muertos y regresión completa de `P01`, `P02` y `P02A` (incluyendo `onLoginToBuy -> P03` y trigger oculto en `P01`).

---

## 7. Decisiones de Arquitectura de Fase 4 (ADRs)

### ADR-005: Primitivos Auth en `src/components/auth/` y `AuthIcons.tsx` separado
- **Contexto:** Fase 3 bloqueó `SurfaceCard.tsx`, `AccessibleModal.tsx`, `BottomDock.tsx` y `tokens.ts`, y `Icons.tsx` ya alcanza 450 líneas.
- **Decisión:** Construir los primitivos de formularios y shell de autenticación en `src/components/auth/` componiendo los componentes bloqueados sin editarlos, y ubicar los 6 iconos SVG exclusivos de Auth en `src/components/auth/AuthIcons.tsx`.
- **Consecuencias:** Cero riesgo de regresión en P01/P02/P02A; todos los módulos nuevos permanecen `< 350` líneas y reutilizan el sistema de tema, foco y motion de ZENVU.

### ADR-006: Registro P03B en 2 Pasos con Rol Excluyente Discriminado (`buyer | seller`)
- **Contexto:** P03B requiere selección excluyente de rol, datos básicos, contraseña segura con checklist y 3 consentimientos Ley 1581 (`false` por defecto), manteniendo `<= 100dvh` en `1280×800` y fricción cero para vendedores (`draft`, `0` PDFs iniciales).
- **Decisión:** Modelar `RegisterPayload` como unión discriminada (`BuyerRegisterPayload | SellerRegisterPayload`) y presentar P03B en 2 pasos guiados por `AuthStepper` (Paso 1: rol + identidad; Paso 2: contraseña + Ley 1581).
- **Consecuencias:** El compilador impide seleccionar ambos roles o pedir PDFs iniciales a vendedores; cada paso entra cómodamente en `<= 100dvh` sin comprimir targets táctiles (`>= 44×44`) ni violar Ley de Miller.

### ADR-007: Presets Demo Sin Secretos y Sesión Volátil Únicamente en Memoria
- **Contexto:** P03A necesita un popover compacto de roles demo (`buyer`, `seller`, `admin`, `error`) para demostración y QA, pero OWASP ASVS y Ley 1581 prohíben almacenar credenciales reales, PII o tokens en el bundle o en `localStorage`/`AsyncStorage`.
- **Decisión:** Separar `login(payload)` de `loginWithDemoPreset(preset)` en `AuthService`, guardar `AuthSessionPreview` exclusivamente en `useState` dentro de `AuthPreviewRouter.tsx`, y reforzar la prohibición vía ESLint (`no-restricted-imports` y `no-restricted-globals`).
- **Consecuencias:** Allowlist de `storage.ts` intacta; cero secretos expuestos en `dist/`; transición directa al backend NestJS futuro con cookies `HttpOnly` / `expo-secure-store`.

### ADR-008: Extracción de `previewConfig.ts` y `AuthPreviewRouter.tsx`
- **Contexto:** `PreviewSwitcher.tsx` (312 líneas) y `App.tsx` (247 líneas) superarían el límite modular de `< 350` líneas al incorporar 5 pantallas y sus flujos en memoria.
- **Decisión:** Extraer metadatos agrupados a `src/preview/previewConfig.ts` y encapsular el orquestador en memoria de P03–P04B en `src/preview/AuthPreviewRouter.tsx`.
- **Consecuencias:** `App.tsx` y `PreviewSwitcher.tsx` se mantienen legibles (`< 315` líneas), con acoplamiento mínimo y listos para reemplazarse por un router definitivo sin reescribir pantallas.

---

## 8. Diagramas Técnicos (Sincronizados con Contratos Reales)

### 8.1 Fronteras de Aislamiento (8 Pantallas) y Capas Fase 3 + Fase 4

```mermaid
flowchart TD
    AppShell["App.tsx (Shell ligero <= 270 LOC)"]
    Switcher["PreviewSwitcher.tsx + previewConfig.ts"]
    AuthRouter["src/preview/AuthPreviewRouter.tsx (Estado RAM volátil)"]

    subgraph Phase3["Fase 3 · Pantallas Públicas (BLOQUEADAS)"]
        P01["p01-home"]
        P02["p02-catalog"]
        P02A["p02a-product-detail"]
    end

    subgraph Phase4["Fase 4 · Pantallas Auth Aisladas (0 imports cruzados)"]
        P03["p03-auth-landing"]
        P03A["p03a-login"]
        P03B["p03b-register"]
        P04["p04-password-recovery"]
        P04B["p04b-reset-password"]
    end

    subgraph Components["Componentes Compartidos"]
        AuthUI["src/components/auth (AuthSplitShell, AuthTextField, AuthCheckbox, AuthOtpInput, AuthStepper, AuthSkeleton, AuthIcons)"]
        BaseUI["Fase 3 UI Bloqueados (SurfaceCard, AccessibleModal, Button, Badge, ZenvuLogo, Icons, States)"]
    end

    subgraph DomainAndServices["Núcleo TS y Servicios Auth"]
        Types["src/types/auth.ts + navigation.ts"]
        Valid["src/utils/authValidation.ts (Validadores puros)"]
        AuthSvc["src/services/authService.ts (AuthService / MockAuthService)"]
        NestJS["Backend NestJS futuro (/api/v1/auth/*)"]
        Storage["src/utils/storage.ts (ALLOWLIST CERRADA: solo tema y a11y)"]
    end

    AppShell --> Switcher
    AppShell --> P01
    AppShell --> P02
    AppShell --> P02A
    AppShell -->|"onLoginToBuy -> p03-auth-landing"| AuthRouter

    AuthRouter -->|"Props puros + callbacks"| P03
    AuthRouter -->|"Props puros + callbacks"| P03A
    AuthRouter -->|"Props puros + callbacks"| P03B
    AuthRouter -->|"Props puros + callbacks"| P04
    AuthRouter -->|"Props puros + callbacks"| P04B
    AuthRouter --> AuthSvc

    P03 --> AuthUI
    P03A --> AuthUI
    P03B --> AuthUI
    P04 --> AuthUI
    P04B --> AuthUI
    P03A --> Valid
    P03B --> Valid
    P04 --> Valid
    P04B --> Valid

    AuthUI --> BaseUI
    AuthSvc --> Valid
    AuthSvc --> Types
    AuthSvc -.->|"Inyección futura HttpAuthService"| NestJS

    AuthSvc -.->|"Bloqueado por ESLint (0 persistencia)"| Storage
    AuthRouter -.->|"Bloqueado por ESLint (solo RAM)"| Storage
```

### 8.2 Flujo Desacoplado de Autenticación, Registro y Recuperación

```mermaid
sequenceDiagram
    participant User as Usuario (320..1440px)
    participant P02A as P02A (Bloqueada)
    participant Shell as App.tsx + AuthPreviewRouter (RAM)
    participant AuthUI as Pantallas Aisladas (P03 / P03A / P03B / P04 / P04B)
    participant Svc as MockAuthService (NestJS-ready)

    User->>P02A: Pulsa "Iniciar sesión para comprar"
    P02A->>Shell: Emite onLoginToBuy(productId)
    Shell->>AuthUI: Renderiza P03AuthLandingScreen con returnContextLabel

    alt Camino A · Iniciar sesión (P03A) o DemoRolePreset
        User->>AuthUI: Elige "Iniciar sesión" -> navega a P03A
        User->>AuthUI: Envía credenciales o elige DemoRolePreset (sin secretos)
        AuthUI->>Shell: onSubmitLogin / onSelectDemoPreset (isSubmitting=true)
        Shell->>Svc: login() / loginWithDemoPreset()
        Svc-->>Shell: AuthResult de AuthSessionPreview (o error neutro)
        Shell-->>AuthUI: Actualiza sesión solo en RAM (0 storage)
    else Camino B · Crear cuenta (P03B en 2 pasos)
        User->>AuthUI: Elige "Crear cuenta" -> Paso 1 (buyer XOR seller draft, 0 PDFs)
        User->>AuthUI: Paso 2 (password segura + Ley 1581 defaults false)
        AuthUI->>Shell: onSubmitRegister(RegisterPayload discriminado)
        Shell->>Svc: register() valida rol excluyente y Ley 1581
        Svc-->>Shell: AuthSessionPreview en RAM (sellerOnboardingStatus: draft)
    else Camino C · Recuperación y Restablecimiento (P04 -> P04B)
        User->>AuthUI: En P04 solicita código por correo
        AuthUI->>Shell: onRequestRecovery(email)
        Shell->>Svc: requestPasswordRecovery()
        Svc-->>Shell: Respuesta neutra sin enumeración de cuentas
        User->>AuthUI: Ingresa OTP exacto de 6 dígitos en AuthOtpInput
        AuthUI->>Shell: onVerifyOtp(email, otpCode)
        Shell->>Svc: verifyRecoveryOtp() -> resetSessionId efímero en RAM
        Shell->>AuthUI: Transiciona a P04B con maskedEmail + resetSessionId
        User->>AuthUI: Define nueva contraseña segura y confirma
        AuthUI->>Shell: onSubmitReset() -> invalida resetSessionId (1 solo uso)
        Shell-->>AuthUI: Estado completado -> CTA "Ir a iniciar sesión" (P03A)
    end
```

---

## 9. Riesgos Técnicos y Mitigaciones

1. **Riesgo de superposición en `eslint.config.mts` con múltiples bloques `no-restricted-imports`:** En ESLint 9 flat config, dos objetos con la misma regla sobre los mismos archivos hacen que el último reemplace al anterior. **Mitigación:** fusionar en un solo bloque por carpeta los patrones de aislamiento de pantallas y la prohibición de `AsyncStorage`/`utils/storage` para `p03-*` y `p04-*`.
2. **Riesgo de desbordamiento `> 100dvh` en P03B (`1280×800`) por densidad de campos legales + contraseña:** Un formulario monolítico con selector de rol, nombre, correo, 2 campos de contraseña, medidor y 3 checkboxes Ley 1581 excedería `800px` de alto. **Mitigación:** diseño progresivo en **2 pasos** (`AuthStepper`) que mantiene cada paso en `~700px <= 800px` con targets táctiles `>= 44×44`.
3. **Riesgo de overflow horizontal en `AuthOtpInput` a `320px` (`compact`):** 6 celdas fijas de `48px` + `8px` de gap suman `328px` más padding de tarjeta y causarían overflow horizontal. **Mitigación:** usar `flex: 1` con `minWidth: 0`, `gap: 6` en `compact` (`320px`) y `minHeight: 48` con `hitSlop`, garantizando `0px` de overflow horizontal sin sacrificar accesibilidad táctil.
4. **Riesgo de auto-zoom en iOS Safari / Web sobre inputs `< 16px`:** Cualquier `TextInput` con `fontSize < 16` dispara zoom automático y rompe el encuadre del viewport. **Mitigación:** `AuthTextField` y `AuthOtpInput` fijan `fontSize >= 16` base escalable con `fontScaleMultiplier`.
5. **Riesgo de inflar `App.tsx` o `PreviewSwitcher.tsx` sobre `350` líneas:** Agregar estado y JSX de 5 pantallas en `App.tsx` rompería la regla modular. **Mitigación:** extracción obligatoria a `src/preview/AuthPreviewRouter.tsx` y `src/preview/previewConfig.ts`.
6. **Riesgo de romper pruebas existentes de Fase 3 al conectar `onLoginToBuy` o modificar `PreviewSwitcher`:** Pruebas previas pueden asumir nombres de `testID` o que `PreviewSwitcher` no aparece en `p01-home`. **Mitigación:** preservar exactamente los `testID` (`preview-switcher-trigger`, `preview-switcher-modal`, `preview-screen-*`, `preview-state-*`, `preview-product-*`), conservar `activeScreen !== 'p01-home'` y re-exportar `PREVIEW_SCREEN_OPTIONS` desde `PreviewSwitcher.tsx`.
