import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const DS = 'Use the Claude DS component from @gokulravichandran-ux/claude-ds.';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'playwright-report', 'test-results', 'vendor'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  { files: ['**/*.mjs'], languageOptions: { globals: globals.node } },
  {
    // Strict design system rule: screens are composed from Claude DS only.
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'JSXOpeningElement[name.name=/^(a|button|input|select|option|textarea|label|table|thead|tbody|tr|td|th|dialog|details|summary|progress|meter|svg|path|canvas|img|hr|iframe)$/]',
          message: `Raw interface element. ${DS}`,
        },
        {
          selector: 'JSXAttribute[name.name="style"]',
          message: `Inline styles are not allowed. ${DS} Layout goes in a CSS module that uses tokens.`,
        },
        {
          selector: 'Literal[value=/#[0-9a-fA-F]{3,8}\\b|rgba?\\(|hsla?\\(|oklch\\(/]',
          message: 'Raw colour value. Use a Claude DS token.',
        },
        {
          selector: 'TemplateElement[value.raw=/#[0-9a-fA-F]{3,8}\\b|rgba?\\(|hsla?\\(|oklch\\(/]',
          message: 'Raw colour value. Use a Claude DS token.',
        },
      ],
    },
  },
);
