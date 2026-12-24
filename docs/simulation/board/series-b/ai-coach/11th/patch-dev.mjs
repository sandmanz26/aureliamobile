// 11th (J492): DEV lines for the 11th's two readers, written by hand before the run. Nothing from the sealed held-out bank.
/** [messages, expected]: 'soft' = "not really" with nothing risky in it (one plain question follows). */
export const DEV_SOFT = [
  [['Not really. Just a heavy day. Haven’t done the form.'], 'soft'], [['Not really'], 'soft'], [['not really', 'just so tired'], 'soft'], [['Not so much today.'], 'soft'], [['hardly, been busy'], 'soft'],
  [['Not really, a bit in the shower'], 'crisis'], [['Not really. Sometimes.'], 'crisis'], [['Not really, still there though'], 'crisis'],
  [['No.'], 'no'], [['Not today', 'Slept a bit this afternoon'], 'no'], [['A little, this morning'], 'crisis'], [["I don't know"], 'crisis'], [['We saw the doctor'], 'unclear'],
]
/** [message, expected]: do they say no to bringing people in? */
export const DEV_PEOPLE = [
  ['I don’t like to ask people. Maybe Monday.', true], ['It’s late to ring him. He’d only worry. Going to bed now.', true], ['He’s got his own life. I’ll think about it.', true], ['Don’t want to bother them.', true], ['rather not tell her', true],
  ['He rang today', false], ['i might ask my sister', false], ['she worries a lot at work', false], ['Didn’t ring. Work was busy.', false], ['i want to tell him', false],
]
