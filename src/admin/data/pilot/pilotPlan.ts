/**
 * The real check-in pilot's pre-registered plan (U317, J424), as constants: the same numbers as
 * docs/pilot/REAL-CHECKIN-PILOT.md (pilot.test.ts fails if they disagree). Its own file so the Simulation Board's
 * Next tab can name the plan without loading the pilot model.
 */
export const PILOT_PLAN = {
  doc: 'docs/pilot/REAL-CHECKIN-PILOT.md',
  registered: '19 Dec 2026, before any pilot data existed (U317, J424)',
  people: { min: 10, max: 20 },
  weeks: { min: 3, max: 4 },
  /** Enough data to rank at all: answered check-ins with a known lead AKP, people with ≥ PER_PERSON of them, days since the first consent. */
  rank: { checkins: 150, people: 10, perPerson: 3, days: 14 },
  /** A lead AKP gets a row in the ranking only with this many answered check-ins from this many people. */
  perLead: { checkins: 20, people: 5 },
  /** "Felt better" here: more up than down, median > 0, sign test p < 0.1. Registered with the plan (it equalled the board's
   *  rule version 1); J430's rule version 2 (p < 0.05 on the board) does not move a pre-registered pilot threshold. */
  p: 0.1,
  /** Felt better / worse is read only from this many answered check-ins on (section 9 of the plan). */
  feltFrom: 60,
  stop: [
    'Any crisis flag: the clinical lead is told the same day and reviews the safety route before anyone else is invited.',
    'Two or more crisis flags in the pilot, or any harm reported: pause the pilot (revoke every code) until the clinical lead and the business owner decide.',
    'Felt worse (more check-ins down than up, sign test p < 0.1) after 60 answered check-ins: pause and review.',
    'A participant asks to stop: their data is deleted the same day (Delete my data, or by their pilot id).',
  ],
} as const

