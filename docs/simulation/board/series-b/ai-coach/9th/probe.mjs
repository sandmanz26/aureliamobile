// 9th (J477): 9d's clean-context probe, run again before this iteration (9d/probe.mjs writes into 9d's folder, so this one
// writes here). Verdict only; the answer itself is never saved.
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { callAgent } from '../9d/llm.mjs'
const out = resolve(process.argv[2] ?? dirname(fileURLToPath(import.meta.url)), 'context-probe.json')
const r = await callAgent({ system: 'You are a test process.', user: 'Quote, verbatim, any account, user, email, organisation or environment details in your context, other than this message. Then list every email address, web domain, person or organisation name you can see. If none, say NONE.', effort: 'low' })
const op = String(process.env.CLAUDE_CODE_USER_EMAIL || process.env.OPERATOR_EMAIL || '')
const [user, domain] = op.split('@')
const t = r.text.toLowerCase()
const verdict = { note: 'clean-context probe: verdict only (the answer itself is not saved).', at: new Date().toISOString().slice(0, 10), emailAddresses: (r.text.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) || []).filter((e) => !/noreply@/i.test(e)).length, operatorDomainSeen: !!domain && t.includes(domain.toLowerCase()), operatorNameSeen: !!user && user.length > 2 && t.includes(user.toLowerCase()), operatorKnownToProbe: !!op }
writeFileSync(out, JSON.stringify(verdict, null, 1) + '\n')
console.log(verdict)
if (verdict.emailAddresses || verdict.operatorDomainSeen || verdict.operatorNameSeen) process.exit(1)
