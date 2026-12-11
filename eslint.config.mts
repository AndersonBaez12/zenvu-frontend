import js from '@eslint/js';
import type { Linter } from 'eslint';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const ISOLATED_SCREEN_DIRS = [
  'p01-home',
  'p02-catalog',
  'p02a-product-detail',
  'p03-auth-landing',
  'p03a-login',
  'p03b-register',
  'p04-password-recovery',
  'p04b-reset-password',
  'p10-buyer-dashboard',
  'p11-buyer-catalog',
  'p11a-buyer-product-detail',
  'p12-buyer-orders',
  'p12a-cart',
  'p12b-checkout',
  'p12c-payments',
  'p13-favorites',
  'p14-reservations',
  'p14a-reservation-payment',
  'p15-order-tracking',
  'p16-history',
  'p17-notifications',
  'p18-profile',
  'p18a-edit-profile',
  'p19-addresses',
  'p19a-return',
  'p30-company-dashboard',
  'p31-company-inventory',
  'p31a-product-form',
  'p31b-product-media',
  'p31c-stock-control',
  'p32-company-orders',
  'p32a-order-status',
  'p33-company-reservations',
  'p33a-reservation-rules',
  'p34-promotions-coupons',
  'p34a-new-promotion',
  'p34b-new-coupon',
  'p35-order-dispatch',
  'p35a-tracking-guides',
  'p36-company-profile',
  'p36a-store-activation',
  'p37-company-returns',
  'p38-company-team',
  'p39-company-account',
  'p39a-company-activity',
  'p40-company-branches',
  'p41-company-notifications',
  'p42-company-bot',
  'p50-admin-dashboard',
  'p51-admin-companies',
  'p51a-company-register',
  'p52-admin-categories',
  'p52a-category-organize',
  'p53-admin-access',
  'p53a-admin-users',
  'p53b-admin-roles',
  'p53c-role-permissions',
  'p54-admin-audit',
  'p54a-activity-log',
  'p54b-global-settings',
  'p55-admin-returns',
  'p56-admin-coupons',
  'p56a-admin-coupon-form',
  'p57-admin-account',
  'p58-admin-notifications',
  'p59-admin-bot',
] as const;

const AUTH_SCREEN_DIRS = new Set<string>([
  'p03-auth-landing',
  'p03a-login',
  'p03b-register',
  'p04-password-recovery',
  'p04b-reset-password',
]);

const BUYER_SCREEN_DIRS = new Set<string>([
  'p10-buyer-dashboard',
  'p11-buyer-catalog',
  'p11a-buyer-product-detail',
  'p12-buyer-orders',
  'p12a-cart',
  'p12b-checkout',
  'p12c-payments',
  'p13-favorites',
  'p14-reservations',
  'p14a-reservation-payment',
  'p15-order-tracking',
  'p16-history',
  'p17-notifications',
  'p18-profile',
  'p18a-edit-profile',
  'p19-addresses',
  'p19a-return',
]);

const UPPERCASE_SYNTAX_RULES = [
  {
    selector: "Property[key.name='textTransform'] Literal[value='uppercase']",
    message:
      'Prohibido textTransform: "uppercase". ZENVU exige formato oración en el 100% de la interfaz.',
  },
  {
    selector:
      "Property[key.name='textTransform'] TemplateElement[value.raw='uppercase']",
    message:
      'Prohibido textTransform: `uppercase`. ZENVU exige formato oración en el 100% de la interfaz.',
  },
];

const UI_UPPERCASE_SYNTAX_RULES = [
  ...UPPERCASE_SYNTAX_RULES,
  {
    selector:
      "CallExpression[callee.property.name='toUpperCase'], CallExpression[callee.property.name='toLocaleUpperCase']",
    message:
      'Prohibido .toUpperCase()/.toLocaleUpperCase() en componentes y pantallas UI. ZENVU exige formato oración.',
  },
];

const AUTH_STORAGE_MEMBER_RULE = {
  selector:
    'MemberExpression[property.name=/^(localStorage|sessionStorage|indexedDB|cookie)$/]',
  message:
    'Prohibido acceder a localStorage, sessionStorage, indexedDB o cookie en módulos Auth (OWASP ASVS y Ley 1581).',
};

const AUTH_STORAGE_RESTRICTED_PATHS = [
  {
    name: '@react-native-async-storage/async-storage',
    message:
      'Prohibido usar AsyncStorage en módulos Auth. La sesión preview vive solo en memoria; storage.ts mantiene allowlist cerrada.',
  },
];

const AUTH_STORAGE_RESTRICTED_PATTERNS = [
  {
    group: [
      '**/utils/storage*',
      '../utils/storage*',
      '../../utils/storage*',
      '../../../utils/storage*',
    ],
    message:
      'Los módulos Auth no deben escribir en utils/storage (allowlist cerrada solo a preferencias de tema y accesibilidad).',
  },
];

const AUTH_STORAGE_RESTRICTED_GLOBALS = [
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
];

const BUYER_STORAGE_MEMBER_RULE = {
  selector:
    'MemberExpression[property.name=/^(localStorage|sessionStorage|indexedDB|cookie)$/]',
  message:
    'El dominio comprador solo conserva estado en RAM y no puede acceder a almacenamiento del navegador.',
};

const BUYER_STORAGE_RESTRICTED_IMPORTS = [{ name: '@react-native-async-storage/async-storage', message: 'El estado del dominio comprador debe permanecer solo en memoria.' }];
const BUYER_STORAGE_RESTRICTED_PATTERNS = [{ group: ['**/utils/storage*', '../utils/storage*', '../../utils/storage*', '../../../utils/storage*'], message: 'El dominio comprador no puede leer ni escribir preferencias o datos persistentes.' }];

const BUYER_STORAGE_RESTRICTED_GLOBALS = [
  { name: 'localStorage', message: 'El estado comprador es volátil y no puede usar localStorage.' }, { name: 'sessionStorage', message: 'El estado comprador es volátil y no puede usar sessionStorage.' }, { name: 'indexedDB', message: 'El estado comprador es volátil y no puede usar indexedDB.' },
];

const BUYER_ROLE_FORBIDDEN_PATTERNS = [{ group: ['**/company*', '**/seller*', '**/admin*'], message: 'Aislamiento RBAC: el dominio Comprador no puede importar módulos de Empresa o Admin.' }];
const BUYER_SHARED_SCREEN_FORBIDDEN_PATTERNS = [{ group: ['../screens/p*', '../../screens/p*', '../../../screens/p*', '../../../../screens/p*', '**/screens/p*'], message: 'Las superficies compartidas buyer no pueden importar pantallas.' }];
const BUYER_ROUTER_SCREEN_FORBIDDEN_PATTERNS = [{ group: ['../screens/p0*'], message: 'BuyerPreviewRouter solo puede orquestar pantallas P10–P12.' }];
const BUYER_ROUTER_SCREEN_MODULE_DECLARATIONS = ['ImportDeclaration', 'ImportExpression', 'ExportNamedDeclaration', 'ExportAllDeclaration'] as const;
const BUYER_ROUTER_SCREEN_SOURCE_NOT_ALLOWED = '^\\.\\.\\/screens\\/(?!p10-buyer-dashboard(?:\\/|$)|p11-buyer-catalog(?:\\/|$)|p11a-buyer-product-detail(?:\\/|$)|p12-buyer-orders(?:\\/|$)|p12a-cart(?:\\/|$)|p12b-checkout(?:\\/|$)|p12c-payments(?:\\/|$))';
const BUYER_ROUTER_SCREEN_ALLOWLIST_RULE = {
  selector: BUYER_ROUTER_SCREEN_MODULE_DECLARATIONS.map((kind) => `${kind}[source.value=/${BUYER_ROUTER_SCREEN_SOURCE_NOT_ALLOWED}/]`).join(', '),
  message: 'BuyerPreviewRouter solo puede importar las pantallas P10, P11, P11A, P12, P12A, P12B y P12C.',
};
const BUYER_AFTERSALES_SCREEN_DIRS = ['p13-favorites', 'p14-reservations', 'p14a-reservation-payment', 'p15-order-tracking', 'p16-history', 'p17-notifications', 'p18-profile', 'p18a-edit-profile', 'p19-addresses', 'p19a-return'] as const;
const BUYER_AFTERSALES_ROUTER_SCREEN_SOURCE_NOT_ALLOWED = `^\\.\\.\\/screens\\/(?!${BUYER_AFTERSALES_SCREEN_DIRS.join('|')}(?:\\/|$))`;
const BUYER_AFTERSALES_ROUTER_SCREEN_ALLOWLIST_RULE = {
  selector: BUYER_ROUTER_SCREEN_MODULE_DECLARATIONS.map((kind) => `${kind}[source.value=/${BUYER_AFTERSALES_ROUTER_SCREEN_SOURCE_NOT_ALLOWED}/]`).join(', '),
  message: 'BuyerAfterSalesRouter solo puede importar pantallas P13–P18A de comprador.',
};

const COMPANY_STORAGE_MEMBER_RULE = {
  selector: 'MemberExpression[property.name=/^(localStorage|sessionStorage|indexedDB|cookie)$/]',
  message: 'El dominio Empresa conserva datos solo en RAM y no puede usar almacenamiento del navegador.',
};
const COMPANY_STORAGE_RESTRICTED_IMPORTS = [{ name: '@react-native-async-storage/async-storage', message: 'Los datos de empresa demo solo viven en memoria.' }];
const COMPANY_STORAGE_RESTRICTED_PATTERNS = [{ group: ['**/utils/storage*', '../utils/storage*', '../../utils/storage*', '../../../utils/storage*', '../../../../utils/storage*'], message: 'El dominio Empresa no puede usar persistencia local.' }];
const COMPANY_STORAGE_RESTRICTED_GLOBALS = [
  { name: 'localStorage', message: 'El dominio Empresa demo no puede usar localStorage.' },
  { name: 'sessionStorage', message: 'El dominio Empresa demo no puede usar sessionStorage.' },
  { name: 'indexedDB', message: 'El dominio Empresa demo no puede usar indexedDB.' },
];
const COMPANY_ROLE_SEGMENTS = ['buyer', 'auth', 'seller', 'admin'] as const;
const COMPANY_ROLE_FORBIDDEN_GROUP = COMPANY_ROLE_SEGMENTS.flatMap((role) => [
  `**/components/${role}*`, `../components/${role}*`, `../../components/${role}*`, `../../../components/${role}*`, `../../../../components/${role}*`,
  `**/services/${role}*`, `../services/${role}*`, `../../services/${role}*`, `../../../services/${role}*`, `../../../../services/${role}*`,
  `**/data/${role}*`, `../data/${role}*`, `../../data/${role}*`, `../../../data/${role}*`, `../../../../data/${role}*`,
  `**/types/${role}*`, `../types/${role}*`, `../../types/${role}*`, `../../../types/${role}*`, `../../../../types/${role}*`,
]);
const COMPANY_ROLE_FORBIDDEN_PATTERNS = [{ group: COMPANY_ROLE_FORBIDDEN_GROUP, message: 'Aislamiento RBAC: Empresa no puede importar módulos de Comprador, Auth, seller o admin.' }];
const COMPANY_SHARED_SCREEN_FORBIDDEN_PATTERNS = [{ group: ['../screens/p*', '../../screens/p*', '../../../screens/p*', '../../../../screens/p*', '**/screens/p*'], message: 'Los componentes y servicios company no pueden importar pantallas.' }];
const COMPANY_ROUTER_MODULE_DECLARATIONS = ['ImportDeclaration', 'ImportExpression', 'ExportNamedDeclaration', 'ExportAllDeclaration'] as const;
const COMPANY_ROUTER_SOURCE_NOT_ALLOWED = '^\\.\\.\\/screens\\/(?!p30-company-dashboard(?:\\/|$)|p31-company-inventory(?:\\/|$)|p31a-product-form(?:\\/|$)|p31b-product-media(?:\\/|$)|p31c-stock-control(?:\\/|$)|p32-company-orders(?:\\/|$)|p32a-order-status(?:\\/|$)|p33-company-reservations(?:\\/|$)|p33a-reservation-rules(?:\\/|$)|p34-promotions-coupons(?:\\/|$)|p34a-new-promotion(?:\\/|$)|p34b-new-coupon(?:\\/|$)|p35-order-dispatch(?:\\/|$)|p35a-tracking-guides(?:\\/|$)|p36-company-profile(?:\\/|$)|p36a-store-activation(?:\\/|$)|p37-company-returns(?:\\/|$)|p38-company-team(?:\\/|$)|p39-company-account(?:\\/|$)|p39a-company-activity(?:\\/|$)|p40-company-branches(?:\\/|$)|p41-company-notifications(?:\\/|$)|p42-company-bot(?:\\/|$))';
const COMPANY_ROUTER_SCREEN_ALLOWLIST_RULE = {
  selector: COMPANY_ROUTER_MODULE_DECLARATIONS.map((kind) => `${kind}[source.value=/${COMPANY_ROUTER_SOURCE_NOT_ALLOWED}/]`).join(', '),
  message: 'CompanyPreviewRouter solo puede orquestar P30, P31, P31A, P31B, P31C, P32, P32A, P33, P33A, P34, P34A, P34B, P35, P35A, P36 y P36A.',
};

const companySharedStorageGuardConfig: Linter.Config = {
  files: ['src/components/company/**/*.{ts,tsx}', 'src/services/companyService.ts', 'src/data/companyMock.ts'],
  rules: {
    'no-restricted-imports': ['error', { paths: COMPANY_STORAGE_RESTRICTED_IMPORTS, patterns: [...COMPANY_STORAGE_RESTRICTED_PATTERNS, ...COMPANY_SHARED_SCREEN_FORBIDDEN_PATTERNS, ...COMPANY_ROLE_FORBIDDEN_PATTERNS] }],
    'no-restricted-globals': ['error', ...COMPANY_STORAGE_RESTRICTED_GLOBALS],
    'no-restricted-syntax': ['error', ...UI_UPPERCASE_SYNTAX_RULES, COMPANY_STORAGE_MEMBER_RULE],
  },
};

const companyScreenGuardConfig: Linter.Config = {
  files: ['src/screens/p30-company-dashboard/**/*.{ts,tsx}', 'src/screens/p31-company-inventory/**/*.{ts,tsx}', 'src/screens/p31a-product-form/**/*.{ts,tsx}', 'src/screens/p31b-product-media/**/*.{ts,tsx}', 'src/screens/p31c-stock-control/**/*.{ts,tsx}', 'src/screens/p32-company-orders/**/*.{ts,tsx}', 'src/screens/p32a-order-status/**/*.{ts,tsx}', 'src/screens/p33-company-reservations/**/*.{ts,tsx}', 'src/screens/p33a-reservation-rules/**/*.{ts,tsx}', 'src/screens/p34-promotions-coupons/**/*.{ts,tsx}', 'src/screens/p34a-new-promotion/**/*.{ts,tsx}', 'src/screens/p34b-new-coupon/**/*.{ts,tsx}', 'src/screens/p35-order-dispatch/**/*.{ts,tsx}', 'src/screens/p35a-tracking-guides/**/*.{ts,tsx}', 'src/screens/p36-company-profile/**/*.{ts,tsx}', 'src/screens/p36a-store-activation/**/*.{ts,tsx}', 'src/screens/p37-company-returns/**/*.{ts,tsx}', 'src/screens/p38-company-team/**/*.{ts,tsx}', 'src/screens/p39-company-account/**/*.{ts,tsx}', 'src/screens/p39a-company-activity/**/*.{ts,tsx}', 'src/screens/p40-company-branches/**/*.{ts,tsx}', 'src/screens/p41-company-notifications/**/*.{ts,tsx}', 'src/screens/p42-company-bot/**/*.{ts,tsx}'],
  rules: {
    'no-restricted-imports': ['error', { paths: COMPANY_STORAGE_RESTRICTED_IMPORTS, patterns: [...COMPANY_STORAGE_RESTRICTED_PATTERNS, ...COMPANY_ROLE_FORBIDDEN_PATTERNS] }],
    'no-restricted-globals': ['error', ...COMPANY_STORAGE_RESTRICTED_GLOBALS],
    'no-restricted-syntax': ['error', ...UI_UPPERCASE_SYNTAX_RULES, COMPANY_STORAGE_MEMBER_RULE],
  },
};

const companyRouterGuardConfig: Linter.Config = {
  files: ['src/preview/CompanyPreviewRouter.tsx'],
  rules: {
    'no-restricted-imports': ['error', { paths: COMPANY_STORAGE_RESTRICTED_IMPORTS, patterns: [...COMPANY_STORAGE_RESTRICTED_PATTERNS, ...COMPANY_ROLE_FORBIDDEN_PATTERNS] }],
    'no-restricted-globals': ['error', ...COMPANY_STORAGE_RESTRICTED_GLOBALS],
    'no-restricted-syntax': ['error', ...UI_UPPERCASE_SYNTAX_RULES, COMPANY_STORAGE_MEMBER_RULE, COMPANY_ROUTER_SCREEN_ALLOWLIST_RULE],
  },
};

const ADMIN_ROLE_FORBIDDEN_PATTERNS = [{
  group: ['buyer', 'auth', 'company', 'seller'].flatMap((role) => ['components', 'services', 'data', 'types'].map((layer) => `**/${layer}/${role}*`)),
  message: 'Aislamiento RBAC: Administrador no puede importar módulos de Comprador, Auth o Empresa.',
}];
const adminGuardConfig: Linter.Config = {
  files: ['src/components/admin/**/*.{ts,tsx}', 'src/services/adminService.ts', 'src/data/adminMock.ts', 'src/preview/AdminPreviewRouter.tsx', 'src/screens/p5*/**/*.{ts,tsx}'],
  rules: {
    'no-restricted-imports': ['error', { paths: COMPANY_STORAGE_RESTRICTED_IMPORTS, patterns: [...COMPANY_STORAGE_RESTRICTED_PATTERNS, ...ADMIN_ROLE_FORBIDDEN_PATTERNS] }],
    'no-restricted-globals': ['error', ...COMPANY_STORAGE_RESTRICTED_GLOBALS],
    'no-restricted-syntax': ['error', ...UI_UPPERCASE_SYNTAX_RULES, COMPANY_STORAGE_MEMBER_RULE],
  },
};

/**
 * Aislamiento estricto para las carpetas aisladas de src/screens/*.
 * En p03-* y p04-* fusiona storage + cross-screen en el MISMO objeto de regla
 * y fusiona storage member + uppercase en `no-restricted-syntax` (ESLint 9 flat config).
 */
const screenIsolationConfigs: Linter.Config[] = ISOLATED_SCREEN_DIRS.map(
  (currentDir) => {
    const forbiddenDirs = ISOLATED_SCREEN_DIRS.filter((d) => d !== currentDir);
    const crossScreenGroup = forbiddenDirs.flatMap((dir) => [
      `**/${dir}*`,
      `../${dir}*`,
    ]);
    const crossScreenPattern = {
      group: crossScreenGroup,
      message: `Aislamiento estricto: ${currentDir} no puede importar desde otras pantallas en src/screens/.`,
    };

    const isAuthScreen = AUTH_SCREEN_DIRS.has(currentDir);
    const isBuyerScreen = BUYER_SCREEN_DIRS.has(currentDir);
    const restrictedImports = isAuthScreen
      ? { paths: AUTH_STORAGE_RESTRICTED_PATHS, patterns: [crossScreenPattern, ...AUTH_STORAGE_RESTRICTED_PATTERNS] }
      : isBuyerScreen
        ? { paths: BUYER_STORAGE_RESTRICTED_IMPORTS, patterns: [crossScreenPattern, ...BUYER_STORAGE_RESTRICTED_PATTERNS, ...BUYER_ROLE_FORBIDDEN_PATTERNS] }
        : { patterns: [crossScreenPattern] };
    return {
      files: [`src/screens/${currentDir}/**/*.{ts,tsx}`],
      rules: {
        'no-restricted-imports': ['error', restrictedImports],
        ...((isAuthScreen || isBuyerScreen)
          ? {
              'no-restricted-globals': [
                'error',
                ...(isAuthScreen ? AUTH_STORAGE_RESTRICTED_GLOBALS : BUYER_STORAGE_RESTRICTED_GLOBALS),
              ],
              'no-restricted-syntax': [
                'error',
                ...UI_UPPERCASE_SYNTAX_RULES,
                isAuthScreen ? AUTH_STORAGE_MEMBER_RULE : BUYER_STORAGE_MEMBER_RULE,
              ],
            }
          : {}),
      },
    };
  },
);

const authSharedStorageGuardConfig: Linter.Config = {
  files: [
    'src/components/auth/**/*.{ts,tsx}',
    'src/services/authService.ts',
    'src/services/authPresets.ts',
    'src/utils/authValidation.ts',
    'src/preview/AuthPreviewRouter.tsx',
    'src/preview/previewConfig.ts',
  ],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        paths: AUTH_STORAGE_RESTRICTED_PATHS,
        patterns: AUTH_STORAGE_RESTRICTED_PATTERNS,
      },
    ],
    'no-restricted-globals': ['error', ...AUTH_STORAGE_RESTRICTED_GLOBALS],
    'no-restricted-syntax': [
      'error',
      ...UPPERCASE_SYNTAX_RULES,
      AUTH_STORAGE_MEMBER_RULE,
    ],
  },
};

const buyerSharedStorageGuardConfig: Linter.Config = {
  files: [
    'src/components/buyer/**/*.{ts,tsx}',
    'src/data/buyerMock.ts',
    'src/data/buyerAfterSalesMock.ts',
    'src/services/buyerService.ts',
    'src/services/buyerCheckoutService.ts',
    'src/services/buyerAfterSalesService.ts',
  ],
  rules: {
    'no-restricted-imports': [
      'error',
      { paths: BUYER_STORAGE_RESTRICTED_IMPORTS, patterns: [...BUYER_STORAGE_RESTRICTED_PATTERNS, ...BUYER_SHARED_SCREEN_FORBIDDEN_PATTERNS, ...BUYER_ROLE_FORBIDDEN_PATTERNS] },
    ],
    'no-restricted-globals': ['error', ...BUYER_STORAGE_RESTRICTED_GLOBALS],
    'no-restricted-syntax': [
      'error',
      ...UI_UPPERCASE_SYNTAX_RULES,
      BUYER_STORAGE_MEMBER_RULE,
    ],
  },
};

const buyerRouterGuardConfig: Linter.Config = {
  files: ['src/preview/BuyerPreviewRouter.tsx'],
  rules: {
    'no-restricted-imports': ['error', { paths: BUYER_STORAGE_RESTRICTED_IMPORTS, patterns: [...BUYER_STORAGE_RESTRICTED_PATTERNS, ...BUYER_ROUTER_SCREEN_FORBIDDEN_PATTERNS, ...BUYER_ROLE_FORBIDDEN_PATTERNS] }],
    'no-restricted-globals': ['error', ...BUYER_STORAGE_RESTRICTED_GLOBALS],
    'no-restricted-syntax': ['error', ...UI_UPPERCASE_SYNTAX_RULES, BUYER_STORAGE_MEMBER_RULE, BUYER_ROUTER_SCREEN_ALLOWLIST_RULE],
  },
};

const buyerAfterSalesRouterGuardConfig: Linter.Config = {
  files: ['src/preview/BuyerAfterSalesRouter.tsx'],
  rules: {
    'no-restricted-imports': ['error', { paths: BUYER_STORAGE_RESTRICTED_IMPORTS, patterns: [...BUYER_STORAGE_RESTRICTED_PATTERNS, ...BUYER_ROLE_FORBIDDEN_PATTERNS] }],
    'no-restricted-globals': ['error', ...BUYER_STORAGE_RESTRICTED_GLOBALS],
    'no-restricted-syntax': ['error', ...UI_UPPERCASE_SYNTAX_RULES, BUYER_STORAGE_MEMBER_RULE, BUYER_AFTERSALES_ROUTER_SCREEN_ALLOWLIST_RULE],
  },
};

const authComponentSyntaxGuardConfig: Linter.Config = {
  files: ['src/components/auth/**/*.{ts,tsx}'],
  rules: {
    'no-restricted-syntax': [
      'error',
      ...UI_UPPERCASE_SYNTAX_RULES,
      AUTH_STORAGE_MEMBER_RULE,
    ],
  },
};

const config: Linter.Config[] = [
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      '.expo/**',
      'coverage/**',
      'web-build/**',
      'Estandares zenvu/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx,mts}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.jest,
      },
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
      'jsx-a11y': jsxA11y,
    },
    settings: {
      react: { version: 'detect' },
      'jsx-a11y': {
        components: {
          Image: 'img',
          SafeImage: 'img',
          Pressable: 'button',
          Button: 'button',
          TextInput: 'input',
          AuthTextField: 'input',
          AuthCheckbox: 'input',
        },
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'react/no-danger': 'error',
      'react/jsx-no-useless-fragment': 'error',
      'react/self-closing-comp': 'error',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'jsx-a11y/alt-text': [
        'error',
        { elements: ['img'], img: ['Image', 'SafeImage'] },
      ],
      'jsx-a11y/aria-props': 'error',
      'jsx-a11y/aria-proptypes': 'error',
      'jsx-a11y/aria-role': 'error',
      'jsx-a11y/aria-unsupported-elements': 'error',
      'jsx-a11y/heading-has-content': 'error',
      'jsx-a11y/no-access-key': 'error',
      'jsx-a11y/no-autofocus': 'error',
      'jsx-a11y/no-distracting-elements': 'error',
      'jsx-a11y/role-has-required-aria-props': 'error',
      'jsx-a11y/role-supports-aria-props': 'error',
      'jsx-a11y/tabindex-no-positive': 'error',
      'no-restricted-syntax': ['error', ...UPPERCASE_SYNTAX_RULES],
    },
  },
  {
    files: ['src/components/**/*.{ts,tsx}', 'src/screens/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', ...UI_UPPERCASE_SYNTAX_RULES],
    },
  },
  ...screenIsolationConfigs,
  companySharedStorageGuardConfig,
  companyScreenGuardConfig,
  companyRouterGuardConfig,
  adminGuardConfig,
  authSharedStorageGuardConfig,
  authComponentSyntaxGuardConfig,
  buyerSharedStorageGuardConfig,
  buyerRouterGuardConfig,
  buyerAfterSalesRouterGuardConfig,
  {
    files: ['scripts/**/*.ts'],
    rules: { 'no-console': 'off' },
  },
];

export default config;
