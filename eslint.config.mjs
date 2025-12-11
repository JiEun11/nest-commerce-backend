// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  // 무시할 파일 목록
  {
    ignores: ['eslint.config.mjs'],
  },

  // JS 기본 권장 설정
  eslint.configs.recommended,

  // TypeScript 권장 설정 (타입체크 포함)
  ...tseslint.configs.recommendedTypeChecked,

  // Prettier를 ESLint 마지막에 적용해서 포맷터 충돌 제거!
  eslintPluginPrettierRecommended,

  // 환경 설정
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      sourceType: 'commonjs',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  // 규칙 설정
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
    },
  },
);
