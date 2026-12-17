import { BUILD } from '../lib/build'

/**
 * The design version. This playground branch is **v14 only**: every other
 * version (and the picker's "what changes" dialog) was removed, so
 * `data-ui-version` is always 14 and `useUiVersion()` always returns 14.
 *
 * Versions were cumulative — code still checks `useUiVersion() >= N` and the
 * CSS in `src/styles/versions.css` is scoped by `data-ui-version`, so v14
 * keeps the v2…v8 and v13 rules it builds on.
 */
export const UI_VERSION = 14

export const IS_PRODUCTION = BUILD.environment === 'production'

export function readVersion(): number {
  return UI_VERSION
}

export function applyVersion(id: number) {
  document.documentElement.setAttribute('data-ui-version', String(id))
}
