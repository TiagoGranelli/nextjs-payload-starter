import js from '@eslint/js'
import eslintComments from '@eslint-community/eslint-plugin-eslint-comments/configs'
import nextPlugin from '@next/eslint-plugin-next'
import importX from 'eslint-plugin-import-x'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: [
      '.next/',
      'node_modules/',
      'dist/',
      '*.config.*',
      '.prettierrc.mjs',
      'commitlint.config.mjs',
      'lint-staged.config.mjs',
      'src/app/(payload)/**',
      'src/components/ui/**',
      'tests/**',
      '.lighthouserc.cjs',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  { plugins: { 'react-hooks': reactHooks }, rules: reactHooks.configs.recommended.rules },
  jsxA11y.flatConfigs.strict,
  importX.flatConfigs.recommended,
  importX.flatConfigs.typescript,
  {
    settings: {
      'import-x/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
      },
    },
  },
  { plugins: { '@next/next': nextPlugin }, rules: nextPlugin.configs.recommended.rules },
  eslintComments.recommended,
  {
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      // ---------------------------------------------------------------
      // TypeScript
      // ---------------------------------------------------------------
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-unnecessary-condition': 'error',
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'default', format: ['camelCase'], leadingUnderscore: 'allow' },
        {
          selector: 'variable',
          format: ['camelCase', 'UPPER_CASE', 'PascalCase'],
          leadingUnderscore: 'allow',
        },
        { selector: 'function', format: ['camelCase', 'PascalCase'] },
        { selector: 'parameter', format: ['camelCase'], leadingUnderscore: 'allow' },
        { selector: 'typeLike', format: ['PascalCase'] },
        { selector: 'enumMember', format: ['PascalCase', 'UPPER_CASE'] },
        { selector: 'property', format: null },
        { selector: 'import', format: ['camelCase', 'PascalCase'] },
      ],

      // ---------------------------------------------------------------
      // React
      // ---------------------------------------------------------------
      'react/prop-types': 'off',
      'react/self-closing-comp': 'error',
      'react/jsx-no-leaked-render': 'error',

      // ---------------------------------------------------------------
      // Imports
      // ---------------------------------------------------------------
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'type'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc' },
        },
      ],
      'import-x/no-duplicates': 'error',

      // ---------------------------------------------------------------
      // General
      // ---------------------------------------------------------------
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      'no-var': 'error',
      eqeqeq: ['error', 'always'],

      // ---------------------------------------------------------------
      // FILE SIZE — 400 lines max (AGENTS.md rule)
      // ---------------------------------------------------------------
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],

      // ---------------------------------------------------------------
      // REACT 19 + REACT COMPILER — Banned imports
      // React Compiler handles all memoization automatically.
      // React 19 replaces forwardRef/useContext with new APIs.
      // See AGENTS.md → "React 19 + React Compiler Rules".
      // ---------------------------------------------------------------
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react',
              importNames: ['memo', 'useMemo', 'useCallback', 'lazy', 'forwardRef', 'useContext'],
              message:
                'React Compiler handles memoization (memo/useMemo/useCallback BANNED). ' +
                'Use next/dynamic instead of lazy(). ' +
                'Use use() instead of useContext() (React 19). ' +
                'Use ref as a prop instead of forwardRef (React 19). ' +
                'See AGENTS.md → "React 19 + React Compiler Rules".',
            },
            {
              name: 'zustand',
              message:
                'Zustand is not used. Use PayloadCMS Local API, nuqs, or React Context. ' +
                'See AGENTS.md → "State Management".',
            },
            {
              name: 'zustand/middleware',
              message: 'Zustand is not used. See AGENTS.md → "State Management".',
            },
            {
              name: 'jotai',
              message:
                'Jotai is not used. Use PayloadCMS Local API, nuqs, or React Context. ' +
                'See AGENTS.md → "State Management".',
            },
            {
              name: '@reduxjs/toolkit',
              message:
                'Redux is not used. Use PayloadCMS Local API, nuqs, or React Context. ' +
                'See AGENTS.md → "State Management".',
            },
            {
              name: 'react-redux',
              message:
                'Redux is not used. Use PayloadCMS Local API, nuqs, or React Context. ' +
                'See AGENTS.md → "State Management".',
            },
            {
              name: '@tanstack/react-query',
              message:
                'TanStack Query is not used. PayloadCMS Local API handles data fetching. ' +
                'See AGENTS.md → "State Management".',
            },
          ],
          patterns: [
            {
              group: ['@/components/*/index', '@/components/*/index.*'],
              message:
                'No barrel imports. Import from the specific component file. ' +
                'See AGENTS.md → "Performance Rules".',
            },
          ],
        },
      ],

      // ---------------------------------------------------------------
      // REACT 19 + REACT COMPILER — Banned syntax patterns
      // Catches usage that no-restricted-imports cannot detect
      // (e.g., React.memo(), defaultProps, import * as React).
      // ---------------------------------------------------------------
      'no-restricted-syntax': [
        'error',
        {
          selector: 'CallExpression[callee.object.name="React"][callee.property.name="memo"]',
          message:
            'React.memo() is BANNED. React Compiler handles memoization. ' +
            'See AGENTS.md → "React Compiler — No Manual Memoization".',
        },
        {
          selector: 'CallExpression[callee.object.name="React"][callee.property.name="lazy"]',
          message:
            'React.lazy() is BANNED. Use next/dynamic for code splitting. ' +
            'See AGENTS.md → "React Compiler — No Manual Memoization".',
        },
        {
          selector:
            'CallExpression[callee.object.name="React"][callee.property.name="forwardRef"]',
          message:
            'React.forwardRef() is BANNED. Use ref as a regular prop (React 19). ' +
            'See AGENTS.md → "ref as a Prop".',
        },
        {
          selector:
            'CallExpression[callee.object.name="React"][callee.property.name="useContext"]',
          message:
            'React.useContext() is BANNED. Use the use() hook (React 19). ' +
            'See AGENTS.md → "use() Hook".',
        },
        {
          selector: 'AssignmentExpression[left.property.name="defaultProps"]',
          message:
            'defaultProps is BANNED. Use JavaScript default parameters. ' +
            'See AGENTS.md → "Deprecated Patterns".',
        },
        {
          selector: 'PropertyDefinition[key.name="defaultProps"][static=true]',
          message:
            'static defaultProps is BANNED. Use JavaScript default parameters. ' +
            'See AGENTS.md → "Deprecated Patterns".',
        },
        {
          selector: 'ImportDeclaration[source.value="react"] ImportNamespaceSpecifier',
          message:
            'import * as React is BANNED. Use named imports: import { useState } from "react". ' +
            'See AGENTS.md → "React Compiler — No Manual Memoization".',
        },
      ],

      // ---------------------------------------------------------------
      // ESLINT-DISABLE COMMENTS — Prevent suppression abuse
      // Any eslint-disable MUST include a description explaining why.
      // See AGENTS.md → "Zero Tolerance for Suppressed Errors".
      // ---------------------------------------------------------------
      '@eslint-community/eslint-comments/no-unlimited-disable': 'error',
      '@eslint-community/eslint-comments/no-unused-disable': 'error',
      '@eslint-community/eslint-comments/require-description': ['error', { ignore: [] }],
    },
  },
)
