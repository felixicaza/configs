import type { OxfmtConfig } from 'oxfmt'

/**
 * File-to-language associations for Oxfmt.
 *
 * This configuration allows assigning specific languages to files based on glob patterns.
 * It is useful when files use extensions or directory structures that require a different
 * language parser than the one Oxfmt would otherwise infer.
 */
export const associations: OxfmtConfig = {
  associations: [
    {
      files: ['*.svg'],
      language: 'html'
    }
  ]
}
