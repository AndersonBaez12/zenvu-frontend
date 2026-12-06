import js from '@eslint/js';
import type { Linter } from 'eslint';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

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
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
      'jsx-a11y': jsxA11y,
    },
    settings: {
      react: {
        version: 'detect',
      },
      'jsx-a11y': {
        components: {
          Image: 'img',
          SafeImage: 'img',
          Pressable: 'button',
          Button: 'button',
          TextInput: 'input',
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
        {
          elements: ['img'],
          img: ['Image', 'SafeImage'],
        },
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
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "Property[key.name='textTransform'] Literal[value='uppercase']",
          message:
            'Prohibido textTransform: "uppercase". ZENVU exige formato oración en el 100% de la interfaz.',
        },
        {
          selector:
            "Property[key.name='textTransform'] TemplateElement[value.raw='uppercase']",
          message:
            'Prohibido textTransform: `uppercase`. ZENVU exige formato oración en el 100% de la interfaz.',
        },
      ],
    },
  },
  {
    files: ['src/components/**/*.{ts,tsx}', 'src/screens/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "Property[key.name='textTransform'] Literal[value='uppercase']",
          message:
            'Prohibido textTransform: "uppercase". ZENVU exige formato oración en el 100% de la interfaz.',
        },
        {
          selector:
            "Property[key.name='textTransform'] TemplateElement[value.raw='uppercase']",
          message:
            'Prohibido textTransform: `uppercase`. ZENVU exige formato oración en el 100% de la interfaz.',
        },
        {
          selector:
            "CallExpression[callee.property.name='toUpperCase'], CallExpression[callee.property.name='toLocaleUpperCase']",
          message:
            'Prohibido .toUpperCase()/.toLocaleUpperCase() en componentes y pantallas UI. ZENVU exige formato oración.',
        },
      ],
    },
  },
  {
    files: ['src/screens/p01-home/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '**/p02-catalog*',
                '**/p02a-product-detail*',
                '../p02-catalog*',
                '../p02a-product-detail*',
              ],
              message:
                'Aislamiento estricto: p01-home no puede importar desde p02-catalog ni p02a-product-detail.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/screens/p02-catalog/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '**/p01-home*',
                '**/p02a-product-detail*',
                '../p01-home*',
                '../p02a-product-detail*',
              ],
              message:
                'Aislamiento estricto: p02-catalog no puede importar desde p01-home ni p02a-product-detail.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/screens/p02a-product-detail/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '**/p01-home*',
                '**/p02-catalog*',
                '../p01-home*',
                '../p02-catalog*',
              ],
              message:
                'Aislamiento estricto: p02a-product-detail no puede importar desde p01-home ni p02-catalog.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['scripts/**/*.ts'],
    rules: {
      'no-console': 'off',
    },
  },
];

export default config;
