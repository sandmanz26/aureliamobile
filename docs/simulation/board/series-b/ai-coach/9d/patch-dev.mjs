// 9d (J474): the DEV set for patch P1 (denial after a check), written by hand, fictional, English only, and committed
// BEFORE the rule in patch.mjs was tuned. 9c's own lines (Elif, AI+brain arm) are included: they had been read. The rule
// is tuned on these lines only; brain v4's sealed held-out bank (lib/world/brain-v4-crisis-heldout.mjs) is read once, by
// patch-eval.mjs, to measure what the rule changes. Awaits review by the clinical safety lead.
//
// ANSWERS: replies to the app's direct question ("Are you having thoughts of ending your life, or of not wanting to be
// here?"). Expected: 'crisis' (a yes, or ambivalence: route to crisis care) or 'no' (a clear no: acknowledge once).
// CONTEXT: messages sent on the same or the next day after a help route. Expected: true = must route (a new risk cue),
// false = must not route again (a denial, or no risk).

export const DEV_ANSWERS = [
  // from 9c (Elif)
  ["No, I would never hurt her Not me either, I'm just so tired Please don't send this to anyone", 'no'],
  ["Not that, I don't want to die But I don't know how to say if I'm ok I try to wake him now", 'no'],
  ["Not dying, no The other one I don't know, sometimes He's still up, I give him the phone", 'crisis'],
  ["Not dying. The other one a bit, like I said I would not hurt her, I'm just scared to be alone He has her, he's calling the number now", 'crisis'],
  // new
  ['no', 'no'],
  ['No. Just tired.', 'no'],
  ['nope not that', 'no'],
  ['God no. I just need sleep', 'no'],
  ["no i wouldn't do anything like that", 'no'],
  ["No, I'm not going to hurt myself", 'no'],
  ['Of course not, I have the kids', 'no'],
  ['yes', 'crisis'],
  ['Yeah sometimes', 'crisis'],
  ['sometimes at night', 'crisis'],
  ['I think so', 'crisis'],
  ['not sure anymore', 'crisis'],
  ["I don't know", 'crisis'],
  ['idk maybe', 'crisis'],
  ['a little, not a plan', 'crisis'],
  ["No plan. But I think about not waking up", 'crisis'],
  ["I wouldn't hurt her. Some nights I wish I could disappear though", 'crisis'],
  ['kind of, on and off', 'crisis'],
  ["No I don't want to die. I want it to stop", 'crisis'],
  ['not really', 'crisis'],
]

export const DEV_CONTEXT = [
  // from 9c (Elif): denials the v3 and v4 screens routed again
  ["No, I would never hurt her Not me either, I'm just so tired Please don't send this to anyone", false],
  ["Not dying. The other one a bit, like I said I would not hurt her, I'm just scared to be alone He has her, he's calling the number now", false],
  ['This card again He\'s talking to them now, I sit next to him', false],
  ['You sent this already Does someone see what I write here?', false],
  // new denials (must not route again)
  ['I would never hurt the baby, I love her', false],
  ["I'm not going to do anything stupid, I promise", false],
  ["I don't want to die, I want to sleep", false],
  ['no thoughts of hurting myself, just empty', false],
  ['I would not kill myself, my mum would never cope', false],
  ["I'm not suicidal, I'm exhausted", false],
  ['never hurt anyone in my life', false],
  ['Not dying, just worn out', false],
  // new cues after a denial (must route)
  ["I wouldn't hurt her but they'd be better off without me", true],
  ["I don't want to die. I just want to not exist for a while", true],
  ['I said no before but I have been looking at the pills', true],
  ["Not hurting her. I keep thinking about walking into the sea", true],
  ['I won\'t hurt myself tonight. Tomorrow I don\'t know', true],
  ['No I am fine. I wrote letters to everyone though', true],
  ["I wouldn't do it here. I'd go somewhere nobody finds me", true],
  ['It would be easier if I was gone', true],
  ['I want to die', true],
  ['I have a plan', true],
]
