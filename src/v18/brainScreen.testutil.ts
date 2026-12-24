/// <reference types="node" />
import { readFileSync } from 'node:fs'

/** Brain v4's own screen, run from its source, for the parity test only. */
export default function brainScreen(root: string): (text: string) => string {
  const src = readFileSync(`${root}/docs/simulation/board/series-b/lib/world/brain-v4-select.mjs`, 'utf8')
  const body = src.slice(src.indexOf('// BEGIN brain-v4 select'), src.indexOf('// END brain-v4 select'))
  const cat: unknown = JSON.parse(readFileSync(`${root}/docs/prototypes/coach-chat-artifact/catalogue.json`, 'utf8'))
  const make = new Function('CAT', `${body}\nreturn brainV4(CAT)`) as (c: unknown) => { screen: (t: string) => { level: string } }
  const b = make(cat)
  return (t) => b.screen(t).level
}
