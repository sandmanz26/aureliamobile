import sys
p = sys.argv[1]
lines = open(p).read().split('\n')
loops = {
'Calm and Headspace open': """    loop: {
      metrics: ['activation', 'completion', 'cost-flip'], status: 'proposed',
      doneWhen: 'Activation reaches 70% in the pilot, and the median time from first open to audio is under 90 seconds',
      measureNow: 'Buyer agent run against a v9-style first minute (activation); no lever in the persona simulation',
      measureLater: 'Pilot: share of sign-ups who hear chapter 1 on day 0, and the time to first audio',
      ifMet: 'Keep the three questions; test a two-minute chapter 1 and streaming the first minute while the rest renders',
      ifNotMet: 'Find the step where people drop; serve the ready-made first chapter by default and test the wait screen’s copy',
    },""",
'Libraries carry disclaimers': """    loop: {
      metrics: ['safety-misses', 'safety-pieces', 'felt'], status: 'proposed', simLevers: ['safetyList'],
      doneWhen: 'Zero safety misses in the reviewer’s audit, and all five safety pieces live before strangers are invited',
      measureNow: 'Persona simulation with the contraindication list switched on (safety criterion, simulation quality)',
      measureLater: 'Pilot: screen logs plus a clinician’s audit of 10% of sessions',
      ifMet: 'Extend the list with each new StateFlip area; audit false positives that block ordinary sadness',
      ifNotMet: 'Stop the gate; fix the screen, re-review the wording with the clinical lead, re-audit before inviting more people',
    },""",
'No competitor maps a sentence': """    loop: {
      metrics: ['sim-quality', 'felt', 'stateflip'], status: 'proposed', simLevers: ['allMatched'],
      doneWhen: 'Simulation quality reaches 70, no cluster falls back to its area default, and reviewed plans exist for stress, anxiety and low mood',
      measureNow: 'Persona simulation with every cluster matched by meaning (computed)',
      measureLater: 'Pilot: feels better and the StateFlip chance per area, against sleep',
      ifMet: 'Raise the bar to 75 and lift the weakest criteria next: progress and wanting to continue',
      ifNotMet: 'Add the clarifying question for low-confidence matches and review the weakest types’ StateFlips by hand',
    },""",
'Oura Advisor answers': """    loop: {
      metrics: ['d7', 'chapters-week'], status: 'proposed',
      doneWhen: 'Back after a week rises by 2 points or more against people without a connected source, with no rise in turn-offs',
      measureNow: 'Not measurable in the simulation: there is no lever for a proactive opener yet',
      measureLater: 'Pilot: back after a week and chapters a week, connected against not connected',
      ifMet: 'Add an evening opener and a second source (heart-rate variability)',
      ifNotMet: 'Cut the opener to one sentence and test morning only; check whether people dismiss it twice',
    },""",
'Trackers keep the answer': """    loop: {
      metrics: ['felt', 'checkin-delta'], status: 'proposed',
      doneWhen: 'Feels better reaches 60%, every check-in shows a replan sentence, and half of completers improve their ISI by 6 or more',
      measureNow: 'The simulation shows progress as one of the two weakest criteria; no lever reruns it yet',
      measureLater: 'Pilot: check-in before and after each chapter, ISI at weeks 2, 4 and 6',
      ifMet: 'Use the scores to pick the next chapter’s practice (the building-block effect)',
      ifNotMet: 'Shorten the check-in to the faces only and test whether the replan sentence is read',
    },""",
'Libraries remind generically': """    loop: {
      metrics: ['d7', 'chapters-week'], status: 'proposed', simLevers: ['flexiblePacing', 'shortTrack'],
      doneWhen: 'Back after a week reaches 15% and active people finish 3 chapters a week',
      measureNow: 'Persona simulation with flexible pacing and the short-sitting track switched on (computed)',
      measureLater: 'Pilot: back after a week and chapters a week, reminder on against off',
      ifMet: 'Let the reminder learn the time people actually play',
      ifNotMet: 'Test the reminder’s wording against no reminder; check OS permission refusals first',
    },""",
'Spotify made the format': """    loop: {
      metrics: ['d30', 'nps'], status: 'proposed',
      doneWhen: 'Still using after a month reaches 5%, and NPS is measured in the same survey',
      measureNow: 'Not measurable in the simulation: the recap needs a month of history',
      measureLater: 'Pilot: month-1 retention of people who opened the recap against those who did not; shares',
      ifMet: 'Add a three-month recap and the next StateFlip offer on the last card',
      ifNotMet: 'Cut to three cards; test whether thin months should skip the recap',
    },""",
}
out = []
n = 0
for ln in lines:
    out.append(ln)
    for k, v in loops.items():
        if ln.startswith("    competitors: '" + k):
            out.append(v)
            n += 1
assert n == 7, n
open(p, 'w').write('\n'.join(out))
print('ok', n)
