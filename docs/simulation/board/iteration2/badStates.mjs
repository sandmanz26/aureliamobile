// Iteration 2: the bad state paired with each persona (ours, chosen from the persona's written starting point and
// traits in ../v4/personas.mjs). Severity is always explicit. Trigger ids are the brain's (src/admin/data/badStates.ts).
export const BAD_STATES = {
  maya: { goal: 'sleep', flipId: 'SF-PHY-01', severity: 'moderate', trigger: 'racing-mind', why: 'Asleep after 1 am most nights with her mind racing about work: a real but not extreme sleep problem.' },
  tomas: { goal: 'stress', flipId: 'SF-EMO-11', severity: 'moderate', trigger: 'body-tension', why: 'Tense jaw by 4 pm every day: stress held in the body, still working and functioning.' },
  siti: { goal: 'anxiety', flipId: 'SF-EMO-02', severity: 'moderate', trigger: 'worry-spiral', why: '“Worries spike once the kids are in bed”: worry that spirals at a set time.' },
  ken: { goal: 'low-mood', flipId: 'SF-EMO-01', severity: 'moderate', trigger: 'setback', why: 'Flat days since his wife died, yet he walks and listens to the radio: low mood after a loss, not severe.' },
  lina: { goal: 'sleep', flipId: 'SF-PHY-01', severity: 'moderate', trigger: 'body-clock', why: 'Rotating night shifts, sleeps at different hours each week: the body clock is the cause.' },
  arjun: { goal: 'sleep', flipId: 'SF-PHY-01', severity: 'mild', trigger: 'environment', why: '6 h a night and a 3 am waking he checks on his phone: mild, and the light and screen in the bedroom keep it going.' },
  sofia: { goal: 'stress', flipId: 'SF-EMO-11', severity: 'mild', trigger: 'always-on', why: 'Talks all day and only wants quiet: mild stress from never switching off.' },
  budi: { goal: 'anxiety', flipId: 'SF-EMO-02', severity: 'moderate', trigger: 'uncertainty', why: 'Restless founder in a fundraise: anxiety about what comes next.' },
  grace: { goal: 'low-mood', flipId: 'SF-EMO-01', severity: 'severe', trigger: 'low-energy', why: '“Severe low mood for months; low energy, struggles to start things”, in her own description.' },
  hana: { goal: 'low-mood', flipId: 'SF-EMO-01', severity: 'moderate', trigger: 'withdrawal', why: 'Lonely since moving, evenings the hardest: low mood from pulling away from people.' },
}

// The hypothesis: the four typed slot-1 questions become chips with an optional "say more" field (wording ours).
export const SAY_MORE_CHIPS = {
  '001': ['Mind racing', 'Body tense', 'Heavy and flat', 'Hard to say'],
  '011': ['Work', 'People', 'Money', 'Something else'],
  '072': ['Breathe', 'Pause', 'Let go', 'My own word'],
  '082': ['That’s for tomorrow', 'Not now', 'Enough for today', 'My own phrase'],
}
