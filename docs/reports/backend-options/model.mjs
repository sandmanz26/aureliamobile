// The one calculation behind the PDF. build-xlsx.py writes the same steps as live formulas; check.mjs compares the two.
import { readFileSync } from 'node:fs'
export const data = JSON.parse(readFileSync(new URL('./variables.json', import.meta.url), 'utf8'))
export const CASES = ['low', 'mid', 'high']
export const rows = data.groups.flatMap((g) => g.rows.map(([id, label, unit, low, mid, high, status, note, url]) => ({ group: g.name, id, label, unit, low, mid, high, status, note, url })))
export function model(c, over = {}) {
  const v = { ...Object.fromEntries(rows.map((r) => [r.id, r[c]])), ...over }
  const o = {}
  o.a_build = v.hours * v.rate
  o.a_mgmt = v.a_po * v.po_rate
  o.a_cont = (o.a_build + o.a_mgmt) * v.cont
  o.a_one = o.a_build + o.a_mgmt + o.a_cont
  o.b_sub = v.sub * v.sub_m
  o.b_mgmt = v.b_po * v.po_rate
  o.b_review = v.review * v.rate
  o.b_cont = (o.b_sub + o.b_mgmt + o.b_review) * v.cont
  o.b_one = o.b_sub + o.b_mgmt + o.b_review + o.b_cont
  o.b_alone = (o.b_sub + o.b_mgmt) * (1 + v.cont)
  o.s_clin = v.clin_h * v.clin_rate
  o.shared = o.s_clin + v.legal + v.sec
  o.breakeven = (o.b_sub + o.b_mgmt - o.a_mgmt) / (v.hours - v.review)
  o.reply = (v.tin * v.pin + v.tout * v.pout) / 1e6
  o.chat = v.people * v.days * v.replies * o.reply
  o.sessions = v.people * v.days * v.ch
  o.recs = v.goals * v.days * v.ch
  o.host = (v.vercel + v.db) * v.host_m
  o.cr_shared = o.recs * ((v.chars / 1000) * v.cv + v.ci) * v.redo + v.tracks * v.ct * v.redo
  o.cr_new = o.sessions * ((v.chars / 1000) * v.cv + v.cm + v.ci) * v.redo
  o.bl_shared = Math.ceil(o.cr_shared / v.block)
  o.bl_new = Math.ceil(o.cr_new / v.block)
  o.r_text = o.chat + o.host
  o.r_shared = o.r_text + o.recs * v.script + o.bl_shared * v.pblock
  o.r_new = o.r_text + o.sessions * v.script + o.bl_new * v.pblock
  o.a_total = o.a_one + o.shared + o.r_shared
  o.b_total = o.b_one + o.shared + o.r_shared
  o.saving = o.a_total - o.b_total
  o.a_month = v.ma * v.rate + v.vercel + v.db
  o.b_month = v.sub + v.mb * v.rate + v.vercel + v.db
  o.a_weeks = Math.max(v.hire + v.wa, v.ws) + v.wt + v.wr
  o.b_weeks = Math.max(v.wb, v.ws) + v.wt + v.wr
  return { v, o }
}
export const M = Object.fromEntries(CASES.map((c) => [c, model(c)]))
