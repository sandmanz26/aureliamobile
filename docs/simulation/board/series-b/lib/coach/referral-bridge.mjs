// J440 (step 0, words only): a bridge line before a referral shown the next morning ("About last night."); filler gets none.
export default {
  id: 'referral-bridge', title: 'A short bridge before a referral; the referral itself never delayed', since: '8th (step 0, all iterations)', request: 'J440',
  coachKind: 'engine', what: 'src/admin/data/simulation/toThread.ts laterDayBridge (display only)',
  fired: (ps) => ps.filter((p) => p.end?.outcome === 'care').length, firedLabel: 'referrals (each pauses the plan)',
}
