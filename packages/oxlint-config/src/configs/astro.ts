import type { OxlintConfig } from 'oxlint'

import { typescriptRules } from './typescript.ts'

/**
 * Oxc rules configuration.
 *
 * Oxc rules help ensure that your code follows best practices and avoids common pitfalls.
 * @see https://oxc.rs/docs/guide/usage/linter/rules.html?sort=name&dir=asc&scope=oxc
 */
export const astro: OxlintConfig = {
  overrides: [
    {
      files: ['**/*.astro'],
      env: { astro: true },
      plugins: ['typescript'],
      rules: typescriptRules
    }
  ]
}
