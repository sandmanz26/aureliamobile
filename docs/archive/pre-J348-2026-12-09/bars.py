import re, sys
p = sys.argv[1]
s = open(p).read()
ids = {
"Backend v2, ~200 h": ("backend", True), "Sign-in": ("signin", False), "Consent, check-in": ("consent", False),
"Pilot app + dashboard": ("pilot-app", True), "Open sign-up, payments, store": ("open-signup", True), "Mobile apps, team plans": ("mobile", True),
"Export contract": ("export", False), "Eval harness": ("eval", False), "Outcomes linked": ("outcomes", False), "Tournament, 2nd StateFlip": ("tournament", False),
"Three to five StateFlips": ("stateflips", False), "Supplier terms": ("suppliers", False), "AKP review": ("akp-review", False), "First chapters": ("first-chapters", False),
"42 sleep chapters, checked": ("sleep-chapters", False), "Creator voices, 2nd language": ("creator-voices", False), "Supplier tournament": ("supplier-tournament", False),
"Positioning": ("positioning", False), "Waitlist + creators": ("waitlist", False), "Pilot recruitment": ("recruitment", False), "Channel tests, B2B pilots": ("channel-tests", False),
"Paid growth, employer sales": ("paid-growth", False)}
for label, (i, c) in ids.items():
    pat = re.compile(r"\{ lane: '(\w+)', from: (\d+), to: (\d+), label: '" + re.escape(label) + r"', track: (\d) \}")
    m = pat.search(s); assert m, label
    s = s[:m.start()] + f"{{ id: '{i}', lane: '{m.group(1)}', from: {m.group(2)}, to: {m.group(3)}, label: '{label}', track: {m.group(4)}{', critical: true' if c else ''} }}" + s[m.end():]
s = s.replace("export interface Bar {\n  lane: LaneId", "export interface Bar {\n  id: string\n  lane: LaneId")
s = s.replace("  track: 0 | 1\n}", "  track: 0 | 1\n  /** On the critical path: a week late here is a week late at the gate. */\n  critical?: true\n}")
open(p, 'w').write(s)
