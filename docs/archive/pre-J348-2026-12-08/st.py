import sys
p = sys.argv[1]
s = open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a
    s = s.replace(a, b)
rep('''<div className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#0D0701] lg:bg-[#0D0701]/90" role="dialog"''',
    '''<div className="fixed inset-x-0 bottom-0 top-[var(--staging-bar,0px)] z-[1000] flex items-center justify-center bg-[#0D0701] lg:bg-[#0D0701]/90" role="dialog"''')
rep('''className={`v8-grain relative flex h-dvh w-full flex-col overflow-hidden lg:h-[min(874px,94dvh)]''',
    '''className={`v8-grain relative flex h-full w-full flex-col overflow-hidden lg:h-[min(874px,94%)]''')
a = s.index('/** Mood faces along a tiny line')
b = s.index('/** A calm, abstract breath')
s = s[:a] + '''/**
 * Mood faces along a tiny line: the five faces spread over the 0–100 score,
 * with pins for where you started, where you are, and good sleep.
 */
function FaceLine({ d }: { d: StoryData }) {
  const pins = [
    { s: d.start, label: 'Start', strong: false },
    { s: d.now, label: 'Now', strong: true },
    { s: d.target, label: 'Goal', strong: false },
  ]
  return (
    <div className="relative mt-16 h-[92px]" role="img" aria-label={`On a line of five faces from 0 to 100: started at ${d.start}, now ${d.now}, good sleep at ${d.target}`}>
      <span className="absolute inset-x-0 top-[19px] h-2 rounded-full bg-[#331B04]/15" aria-hidden="true" />
      <span className="absolute left-0 top-[19px] h-2 rounded-full bg-[#331B04]" style={{ width: `${d.now}%` }} aria-hidden="true" />
      {MOOD_FACES.map((src, k) => (
        <img key={src} src={src} alt="" className={`absolute top-0 size-40 -translate-x-1/2 ${k === faceFor(d.now) ? '' : 'opacity-45 grayscale-[30%]'}`} style={{ left: `${10 + k * 20}%` }} />
      ))}
      {pins.map((p) => (
        <span key={p.label} className="absolute top-[52px] flex -translate-x-1/2 flex-col items-center" style={{ left: `${p.s}%` }}>
          <span className={`h-8 w-2 rounded-full ${p.strong ? 'bg-[#331B04]' : 'bg-[#331B04]/40'}`} aria-hidden="true" />
          <span className={`mt-4 text-[12px] leading-[16px] ${p.strong ? 'font-semibold' : 'opacity-70'}`}>{p.label}</span>
        </span>
      ))}
    </div>
  )
}

''' + s[b:]
open(p, 'w').write(s)
