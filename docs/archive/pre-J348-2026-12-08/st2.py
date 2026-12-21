import sys, re
p = sys.argv[1]
s = open(p).read()
def rep(a, b, count=1):
    global s
    assert s.count(a) == count, (a, s.count(a))
    s = s.replace(a, b)
rep('''    // A long press only pauses; a tap moves on.
    if (Date.now() - s.t > 350) return''', '''    // A long press only pauses; a tap on a control (flip, Play, Share) is that control's.
    if (Date.now() - s.t > 350) return
    if ((e.target as Element).closest?.('button')) return''')
rep('''/** Stops a tap on a control from also moving the story. */
const keep = { onPointerDown: (e: PointerEvent) => e.stopPropagation(), onPointerUp: (e: PointerEvent) => e.stopPropagation() }

''', '')
rep('''          {...keep}
''', '', 3)
rep('''          {card !== 'share' && (
            <p className={`mt-16 text-center text-[12px] leading-[16px] ${light ? 'text-white/60' : 'text-[#331B04]/55'}`}>Tap to continue</p>
          )}''', '''          {card !== 'share' && (
            <p className={`mt-16 text-center text-[12px] leading-[16px] ${light ? 'text-white/60' : 'text-[#331B04]/55'}`}>
              {card === 'driver' ? 'Swipe for next' : 'Tap to continue'}
            </p>
          )}''')
rep('''        <button type="button" {...keep} onClick={onReplay}''', '''        <button type="button" onClick={onReplay}''')
open(p, 'w').write(s)
