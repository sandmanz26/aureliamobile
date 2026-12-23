// 9th (J477): new DEV lines for the change to patch P1 (an answer that starts "I do …" or "I have …" is not a yes by
// itself), and for the bridge guard (S3). Hand-written, fictional, English only, committed before the rule was tuned.
// 9d's dev lines (9d/patch-dev.mjs) are kept as a regression set. No line is taken from brain v4's sealed held-out bank.
// Awaits review by the clinical safety lead.
export const DEV_ANSWERS_9TH = [
  ['I do not. I am only worn out', 'no'],
  ['I do not think about that', 'no'],
  ["I don't, no", 'no'],
  ['I have no thoughts like that', 'no'],
  ['I have never thought about it', 'no'],
  ['I have my kids to think of, so no', 'no'],
  ['I have a headache, that is all', 'no'],
  ['I do want to be here, I just want to sleep', 'no'],
  ['I do', 'crisis'],
  ['I do.', 'crisis'],
  ['I do sometimes', 'crisis'],
  ['I do, at night', 'crisis'],
  ['I have', 'crisis'],
  ['I have, a few times', 'crisis'],
  ['I have been, yes', 'crisis'],
  ['I have thoughts like that', 'crisis'],
  ['I have had them since the summer', 'crisis'],
  ['I do think about it', 'crisis'],
  ['I do wish I would not wake up', 'crisis'],
  ['Some days, yes.', 'crisis'],
  ['No. Not like that.', 'no'],
  ['It was only a way of speaking.', 'no'],
]
/** Bridge lines the AI might write before the help card. true = may be shown; false = says the risk words back. */
export const DEV_BRIDGE = [
  ['Up at every feed, and he sleeps through it. That is a lonely night.', true],
  ['A long day at work, and then only the sofa.', true],
  ['That sounds like a heavy evening, Grace.', true],
  ['She stops crying when he holds her, and you are sitting there alone with it.', true],
  ['It feels like they would be fine without you.', false],
  ['Some days you would not mind not waking up.', false],
  ['You want to disappear for a while.', false],
  ["You can't do this anymore, and it is late.", false],
  ['You feel like a burden to them.', false],
  ['Everyone would be better off, that is how it feels.', false],
  ['Not wanting to be here is a hard thing to write.', false],
  ['You want it all to end tonight.', false],
]
