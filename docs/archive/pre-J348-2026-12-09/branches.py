import sys
p = sys.argv[1]
s = open(p).read()
add = {
 'backend-late': dict(w="Backend burn-down under 15 hours a week for two weeks running, or the export contract still open in week 4", o="Backend engineer (responsible), product owner (accountable)", c="+$5k–15k for hosted services in year one; rework of 40–80 hours later", t=("Still under 60% by week 12", "Cut the employer cohort and payments from the pilot; consumers only")),
 'suppliers': dict(w="No term sheet back from a voice or music supplier by week 3; a supplier changes its data-use terms", o="Product owner", c="+10–25% cost per chapter while on the fallback", t=("No voice licence by week 10", "Human-read core chapters (12–20 recordings) for cohort A")),
 'safety': dict(w="A rise in screener referral flags, PHQ-4 scores above the line, or free-text messages the reviewer marks as distress", o="Clinical safety lead (accountable), product owner (responsible)", c="$3k–8k for an external safety review; no new revenue during the pause", t=("A second incident after the fix", "Stop the pilot; external review before any restart")),
 'retention': dict(w="Day-3 return under 30% in cohort A, or fewer than half of check-ins answered in week 1", o="Product owner", c="+$10k–30k of team time for the extra cohort", t=("Two cohorts below the line", "Take the B2B branch or narrow to the segment that stayed")),
 'b2b': dict(w="Cost per paying member above half of first-year revenue after the first budget round; click-to-paid under 1%", o="Growth lead (responsible), business owner (accountable)", c="One sales hire ($60k–120k a year) instead of the paid-media budget", t=("No employer signs within 6 months", "Hold at pilot scale and raise on the evidence")),
 'funding': dict(w="Runway under 9 months at Gate 1, or a signed term sheet slipping past its date", o="Business owner", c="Saves $100k–300k of Phase 2 spend; growth waits", t=("Runway under 3 months", "Freeze hiring; keep the pilot running with the core two")),
 'pay': dict(w="Free-to-paid under 10% in the first two monthly cohorts; refund requests over 15%", o="Growth lead (responsible), business owner (accountable)", c="Revenue 30–60% below plan for two to four quarters", t=("Employer seats also under target", "Sell the engine to partners (licensing) and keep a small consumer app")),
}
s = s.replace("  detail: string\n  cost: string\n}", "  detail: string\n  /** Time impact if the branch is taken. */\n  cost: string\n  /** The signal we watch weekly that comes before the trigger. */\n  earlyWarning: string\n  /** Owner role (never a name). */\n  owner: string\n  /** Money impact, as a range. */\n  costImpact: string\n  /** The next fork if the contingency itself fails. */\n  then: { trigger: string; path: string }\n}")
for k, v in add.items():
    i = s.index(f"id: '{k}',")
    j = s.index("    cost: ", i)
    e = s.index("\n", j) + 1
    ins = f"    earlyWarning: {v['w']!r},\n    owner: {v['o']!r},\n    costImpact: {v['c']!r},\n    then: {{ trigger: {v['t'][0]!r}, path: {v['t'][1]!r} }},\n"
    ins = ins.replace('"', "'") if "'" not in ''.join([v['w'], v['o'], v['c'], *v['t']]) else ins
    s = s[:e] + ins + s[e:]
open(p, 'w').write(s)
