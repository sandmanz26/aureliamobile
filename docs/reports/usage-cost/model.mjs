// What it costs to RUN the mini backend, by people and days. Development is left out on purpose (J507).
// Prices and assumptions come from ../backend-options/variables.json, so the two reports cannot disagree.
import { v } from '../backend-options/model.mjs'
export { v }
export const reply = (v.tin * v.pin + v.tout * v.pout) / 1e6 / v.fx // euro for one AI reply
export const perDay = (replies = v.replies) => replies * reply // euro, one person, one day
export const months = (days) => Math.ceil(days / 30)
// Shared recordings: one per plan per day, made once, used by everyone. They do not grow with people.
export const credits = (days) => (v.plans * days * v.ch * (v.voice + v.pic) + v.tracks * v.track) * v.tries
export const higgs = (days) => (Math.max(months(days), Math.ceil(credits(days) / v.block)) * v.month) / v.fx
export const host = (days) => (months(days) * (v.vercel + v.db)) / v.fx
export const testing = v.test * reply
export const fixed = (days) => higgs(days) + host(days) + testing
export const cost = (people, days, replies = v.replies) => fixed(days) + people * days * perDay(replies)
export const peopleFor = (budget, days, replies = v.replies) => Math.max(0, Math.floor((budget - fixed(days)) / (days * perDay(replies))))
