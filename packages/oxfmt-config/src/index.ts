import type { OxfmtConfig } from 'oxfmt'
import type { Options, UserConfig } from './types/index.ts'

import { GLOB_EXCLUDE } from './constants/glob.ts'
import { defaultOptions } from './presets.ts'
import { associations } from './configs/index.ts'
import { composeConfig } from './utils/composeConfig.ts'
import { selectPresetConfigs } from './utils/selectPresetConfigs.ts'

export function felixicaza(options: Options = {}, userConfigs: readonly UserConfig[] = []): OxfmtConfig {
  const resolved = { ...defaultOptions, ...options }
  const selected = selectPresetConfigs(resolved)
  const normalizedUserConfigs = userConfigs

  return composeConfig(associations, { ignorePatterns: GLOB_EXCLUDE }, ...selected, ...normalizedUserConfigs)
}

export const felixicazaConfig: OxfmtConfig = felixicaza()
