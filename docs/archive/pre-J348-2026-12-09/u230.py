p='src/components/wellness/RecommendDeckV8.tsx'
s=open(p).read()
start=s.index("        {behind > 1 && <CardStackBack")
end=s.index("      </div>\n\n      <p className=\"relative z-10 mt-28")
new='''        {Array.from({ length: top ? behind + 1 : 0 }, (_, i) => behind - i).map((depth) => {
          const r = items[index + depth]
          const isTop = depth === 0
          const card = (
            <CollectibleCardV8
              band={`For you · No. ${index + depth + 1}`}
              bandNumber={r.back.power}
              title={r.title}
              stats={r.stats}
              back={r.back}
              cover={unsplash(COVER_PHOTOS[r.cover], 320, 320)}
              flipped={isTop && flipped}
            />
          )
          return (
            <div
              key={r.id}
              className="v8-stack-layer absolute inset-0 rounded-[32px]"
              data-depth={depth}
              style={{ transform: stackTransform(depth), zIndex: 10 - depth, filter: depth ? `brightness(${1 - depth * 0.16})` : undefined }}
              aria-hidden={isTop ? undefined : true}
            >
              {isTop ? (
                <div
                  role="group"
                  aria-roledescription="card"
                  aria-label={`Number ${index + 1}. ${r.title}. ${r.line} ${r.minutes} minutes. Power ${r.back.power} of 100.`}
                  data-dragging={dragging}
                  onPointerDown={onDown}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                  className="v8-swipe-card absolute inset-0 cursor-grab touch-pan-y select-none"
                  style={{
                    transform: leaving ? `translateX(${leaving * 140}%) rotate(${leaving * 16}deg)` : `translateX(${dx}px) rotate(${dx / 20}deg)`,
                    opacity: leaving ? 0 : 1,
                  }}
                >
                  {card}
                  <span
                    className="pointer-events-none v8-cta absolute left-16 top-52 rounded-full px-12 py-6 text-[12px] font-bold uppercase tracking-[0.14em]"
                    style={{ opacity: Math.max(0, Math.min(1, dx / THRESHOLD)) }}
                    aria-hidden="true"
                  >
                    {verb(r)}
                  </span>
                  <span
                    className="pointer-events-none absolute right-16 top-52 rounded-full bg-espresso-950/80 px-12 py-6 text-[12px] font-bold uppercase tracking-[0.14em] text-gold-100 shadow-[inset_0_0_0_1px_rgba(255,210,66,0.4)]"
                    style={{ opacity: Math.max(0, Math.min(1, -dx / THRESHOLD)) }}
                    aria-hidden="true"
                  >
                    Skip
                  </span>
                </div>
              ) : (
                <div className="pointer-events-none absolute inset-0">{card}</div>
              )}
            </div>
          )
        })}
'''
s=s[:start]+new+s[end:]
s=s.replace("const behind = Math.min(2, items.length - index - 1)","const behind = Math.min(3, items.length - index - 1)")
s=s.replace("import { CardStackBack, CollectibleCardV8 } from './CollectibleCardV8'","import { CollectibleCardV8 } from './CollectibleCardV8'")
s=s.replace("const THRESHOLD = 90\n","""const THRESHOLD = 90

/**
 * U230 (J319): the stack behind the top card. Up to three real cards, each
 * 12px further down and right, alternately tilted 3-4deg, scaled 0.96 / 0.92
 * / 0.88 and dimmer, so their gold ribbons show at the top edge. Keyed by
 * item, so when the top card leaves the next one transitions forward.
 */
const TILT = [0, 3.5, -3, 4]
function stackTransform(depth: number): string {
  if (depth === 0) return 'none'
  return `translate(${depth * 12}px, ${depth * 12}px) rotate(${TILT[depth]}deg) scale(${1 - depth * 0.04})`
}
""",1)
s=s.replace('<div className="relative z-10 mx-auto mt-16 h-[408px] w-[300px] max-w-full">','<div className="v8-stack relative z-10 mx-auto mt-16 h-[408px] w-[300px] max-w-full -translate-x-[16px]">')
s=s.replace('<p className="relative z-10 mt-28 text-center','<p className="relative z-10 mt-[60px] text-center')
open(p,'w').write(s)
open('src/styles/versions.css','a').write("""/* U230 (J319): the "For you" deck reads as a stack of collectible cards.
   Each layer behind the top one casts a soft espresso shadow onto the next,
   and moves forward with a transition when the top card leaves. Reduced
   motion keeps the static offset and tilt, with no animation. */
:root[data-ui-version='8'] .v8-stack-layer {
  transition: transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1), filter 320ms ease;
  transform-origin: 50% 40%;
}
:root[data-ui-version='8'] .v8-stack-layer:not([data-depth='0']) {
  box-shadow: 0 -2px 0 rgba(255, 210, 66, 0.18), 0 10px 22px rgba(20, 10, 4, 0.55);
}
:root[data-ui-version='8'] .v8-stack-layer[data-depth='0'] {
  box-shadow: 0 14px 30px rgba(20, 10, 4, 0.6);
}
@media (prefers-reduced-motion: reduce) {
  :root[data-ui-version='8'] .v8-stack-layer {
    transition: none;
  }
}
""")
