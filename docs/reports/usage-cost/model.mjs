// What it costs to RUN the mini backend, by people, days and how much is generated. Development is left out on purpose (J507).
// Prices come from ../backend-options/variables.json, so the reports cannot disagree.
// J509: a person's chapters are GENERATED for them (their own voice recording and picture), and there can be several a day.
import { v } from '../backend-options/model.mjs'
export { v }
export const SCRIPT_TOKENS = 1500 // written by the AI for one 10-minute chapter (about 5,000 letters). Ours, not measured
export const reply = (v.tin * v.pin + v.tout * v.pout) / 1e6 / v.fx // euro, one AI reply
export const script = (v.tin * v.pin + SCRIPT_TOKENS * v.pout) / 1e6 / v.fx // euro, the words of one chapter
export const credit = v.month / v.block / v.fx // euro, one Higgsfield credit
// mode: 'shared' = recordings made once for everyone; 'own' = own voice and picture, shared music; 'all' = new music too
export const chapterCredits = (mode) => (mode === 'shared' ? 0 : (v.voice + v.pic + (mode === 'all' ? v.music : 0)) * v.tries)
export const chapter = (mode) => (mode === 'shared' ? 0 : chapterCredits(mode) * credit + script) // euro, one generated chapter
export const months = (days) => Math.ceil(days / 30)
const sharedCredits = (days, mode) => ((mode === 'shared' ? v.plans * days * v.ch * (v.voice + v.pic) : 0) + (mode === 'all' ? 0 : v.tracks * v.track)) * v.tries
export const credits = (people, days, mode = 'own', ch = 1) => people * days * ch * chapterCredits(mode) + sharedCredits(days, mode)
export const blocks = (people, days, mode, ch) => Math.max(months(days), Math.ceil(credits(people, days, mode, ch) / v.block))
export const higgs = (people, days, mode, ch) => (blocks(people, days, mode, ch) * v.month) / v.fx
export const host = (days) => (months(days) * (v.vercel + v.db)) / v.fx
export const testing = v.test * reply
export const perDay = (mode = 'own', ch = 1, replies = v.replies) => replies * reply + ch * chapter(mode) // euro, one person, one day, before rounding to blocks
export const ai = (people, days, mode = 'own', ch = 1, replies = v.replies) => people * days * (replies * reply + (mode === 'shared' ? 0 : ch * script))
export const cost = (people, days, mode = 'own', ch = 1, replies = v.replies) => host(days) + testing + higgs(people, days, mode, ch) + ai(people, days, mode, ch, replies)
export const peopleFor = (budget, days, mode = 'own', ch = 1) => { let n = 0; while (n < 100000 && cost(n + 1, days, mode, ch) <= budget) n++; return n }
// Later, tuned (estimates, not measured): instructions the AI reads every time billed at the cached-read price.
export const LATER = { cachedTokens: 10000, cacheRead: 0.1 }
export const replyCached = ((v.tin - LATER.cachedTokens) * v.pin + LATER.cachedTokens * LATER.cacheRead + v.tout * v.pout) / 1e6 / v.fx
