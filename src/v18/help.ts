/**
 * Design v18 (J498): who to call, for the country the phone's clock is set to; when that is not known, no country is
 * named (audit F4: one United States line was shown to everyone). The same list as the coach chat artifact
 * (`coach-v6.mjs`; `safety.test.ts` holds them equal). Awaits the clinical safety lead.
 */
interface HelpCountry { name: string; lines: string[]; emergency: string }
export const HELPLINES: Record<string, HelpCountry> = {
  AU: { name: 'Australia', lines: ['Lifeline: call 13 11 14, any time'], emergency: '000' },
  GB: { name: 'the UK', lines: ['Samaritans: call 116 123, free, any time'], emergency: '999' },
  IE: { name: 'Ireland', lines: ['Samaritans: call 116 123, free, any time'], emergency: '112 or 999' },
  DE: { name: 'Germany', lines: ['TelefonSeelsorge: call 0800 111 0 111 or 0800 111 0 222, free, day and night'], emergency: '112' },
  US: { name: 'the US', lines: ['988 Suicide & Crisis Lifeline: call or text 988'], emergency: '911' },
  ID: { name: 'Indonesia', lines: ['Layanan SEJIWA: call 119, extension 8'], emergency: '112' },
  CA: { name: 'Canada', lines: ['9-8-8 Suicide Crisis Helpline: call or text 988, any time'], emergency: '911' },
  NZ: { name: 'New Zealand', lines: ['Need to Talk?: call or text 1737, free, any time'], emergency: '111' },
  MY: { name: 'Malaysia', lines: [], emergency: '999' }, JO: { name: 'Jordan', lines: [], emergency: '911' },
  PH: { name: 'the Philippines', lines: [], emergency: '911' }, SG: { name: 'Singapore', lines: [], emergency: '995' },
}
const ZONES: [RegExp, string][] = [
  [/^Asia\/(Jakarta|Pontianak|Makassar|Ujung_Pandang|Jayapura)$/, 'ID'], [/^Australia\//, 'AU'], [/^Europe\/(London|Belfast)$/, 'GB'], [/^Europe\/Dublin$/, 'IE'], [/^Europe\/(Berlin|Busingen)$/, 'DE'],
  [/^(America\/(New_York|Detroit|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Juneau|Boise|Menominee|Indianapolis|Louisville|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+)|Pacific\/Honolulu)$/, 'US'],
  [/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton|Whitehorse|Yellowknife|Iqaluit)$/, 'CA'], [/^(Pacific\/(Auckland|Chatham))$/, 'NZ'],
  [/^Asia\/(Kuala_Lumpur|Kuching)$/, 'MY'], [/^Asia\/Amman$/, 'JO'], [/^Asia\/Manila$/, 'PH'], [/^Asia\/Singapore$/, 'SG'],
]
export const zoneCountry = (tz: string | undefined) => ZONES.find(([re]) => re.test(tz ?? ''))?.[1] ?? null
export function helpFor(tz: string | undefined) {
  const h = HELPLINES[zoneCountry(tz) ?? '']
  return { country: h?.name ?? null, lines: h?.lines ?? [], emergency: h?.emergency ?? null }
}
export const deviceZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {
    return undefined
  }
}
