// The one calculation behind the PDF; the workbook holds the same steps as live formulas (check.mjs compares them).
import { readFileSync } from 'node:fs'
export const data = JSON.parse(readFileSync(new URL('./variables.json', import.meta.url), 'utf8'))
export const rows = data.groups.flatMap((g) => g.rows.map(([id, label, unit, value, status, note, url]) => ({ group: g.name, id, label, unit, value, status, note, url })))
export const v = Object.fromEntries(rows.map((r) => [r.id, r.value]))
const o = {}
o.build = v.hours * v.rate
o.buf = o.build * v.buffer
o.hire = o.build + o.buf
o.reply = (v.tin * v.pin + v.tout * v.pout) / 1e6 / v.fx
o.nreplies = v.people * v.days * v.replies
o.claude = (o.nreplies + v.test) * o.reply
o.recs = v.plans * v.days * v.ch
o.sessions = v.people * v.days * v.ch
o.credits = (o.recs * (v.voice + v.pic) + v.tracks * v.track) * v.tries
o.higgs = (Math.ceil(o.credits / v.block) * v.month) / v.fx
o.host = (v.vercel + v.db) / v.fx
o.use = o.claude + o.higgs + o.host
o.a = o.hire + o.use
o.b = o.use
o.diff = o.a - o.b
o.creditsNew = o.sessions * (v.voice + v.pic + v.music) * v.tries
o.higgsNew = (Math.ceil(o.creditsNew / v.block) * v.month) / v.fx
o.useNew = o.claude + o.higgsNew + o.host
o.perPerson = o.use / v.people
o.aw = (v.hours * (1 + v.buffer)) / v.week
o.bw = v.own * (1 + v.buffer)
export { o }
