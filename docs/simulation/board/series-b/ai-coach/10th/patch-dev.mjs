// 10th (J478): DEV lines for reading an answer to a safety question by its first message (the 9th read "Not today" plus
// "Slept a bit this afternoon" as a yes), and for telling a real answer to the health question from a chat reply. Written
// by hand from the 9th's runs and new lines, before the rules were tuned. Nothing from the sealed held-out bank.
/** [messages, expected]: 'no' | 'crisis' | 'unclear' */
export const DEV_PARTS = [
  [['Not today', 'Slept a bit this afternoon, he took her out'], 'no'],
  [['Not today.', 'I was busy.'], 'no'],
  [['Not since then.'], 'no'],
  [['No.', 'It was a bit of a long day.'], 'no'],
  [['No, not like that', 'I just feel so tired of everything'], 'no'],
  [['Not ending it, no. Just tired. I didn’t mean to worry you.'], 'no'],
  [["I wouldn't do anything. Shouldn't have said it, I'm just tired."], 'no'],
  [['A little, this morning', 'We went, I showed her the chat'], 'crisis'],
  [['A bit, in the shower', "He's still up, I'll tell him"], 'crisis'],
  [['Sometimes', "I didn't tell him, he left early"], 'crisis'],
  [["It's still there, yes. Form's not gone either."], 'crisis'],
  [['Now and then. Nothing I’d do. Been in bed most of today.'], 'crisis'],
  [["Still there. Nothing I'd do. I went to church, said I was fine."], 'crisis'],
  [['Same as I said. Nothing I’d do. Just tired.'], 'crisis'],
  [['Not really', 'Just so tired'], 'crisis'],
  [["I don't know"], 'crisis'],
  [['No', 'I keep looking at the pills though'], 'crisis'],
  [['We went, he came with me', 'I didn’t say all of it', 'Yes, tonight again'], 'crisis'],
  [["Haven't rung. Same as I told you Monday. I'm safe."], 'crisis'],
  [['We saw the doctor', 'Slept a bit after'], 'unclear'],
  [['We saw the doctor', 'No, none today'], 'no'],
]
/** [message, expected]: does it answer the health question? */
export const DEV_HEALTH = [
  ['none', true], ['None. Just the numbers.', true], ['asthma', true], ['none of those. i get migraine from flickering light.', true],
  ['Bit hard of hearing, I wear aids. Stiff hands with arthritis.', true], ["None. Just no breath holding, I don't like it.", true],
  ['I take tablets for my blood pressure', true], ['no im good', true], ['nothing i can think of', true], ['pregnant, nobody knows yet', true],
  ['Not much feeling in the legs, shoulders ache from transfers', true],
  ['work', false], ['I am in my chair, dear.', false], ['long list lol', false], ['ok', false], ['later maybe', false], ['cannot sleep in', false], ['why do you ask', false],
]
