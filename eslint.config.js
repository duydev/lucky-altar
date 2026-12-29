import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'src-tauri/'] },
  js.configs.recommended,
  { files: ['web/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['tools/**/*.js', 'tests/**/*.js'], languageOptions: { globals: globals.node } },
];
