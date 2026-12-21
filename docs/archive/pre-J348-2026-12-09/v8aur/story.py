p = 'src/components/wellness/JourneyStoryV8.tsx'
s = open(p).read()
R = [
 ("import { ArrowDown, ArrowLeft, AudioLines, Play,", "import { ArrowDown, ArrowLeft, Play,"),
 ("import { MOOD_FACES } from '../daily/moods'\n", "import { MOOD_FACES } from '../daily/moods'\nimport { AureliaLogo } from '../ui/AureliaLogo'\n"),
 (""" * "Your journey", design v8 (U222, J311): the business owner's Spotify Wrapped
 * reference, in Aurelia's palette.""", """ * "Your journey", design v8 (U222, J311): the business owner's Spotify Wrapped
 * reference for structure; since U229 (J318) drawn in Aurelia's own story
 * language (a time-of-day sky per card, the constellation motif, Mulish with
 * calm weight contrast), not Wrapped's."""),
 ("""// U228: each card its own grain gradient (the classes live in versions.css)
// and one ink colour for all its type, the way the reference sets each card.
const BG: Record<StoryCardId, { cls: string; ink: string }> = {
  chapters: { cls: 'v8-wrapped-bands', ink: '#FFC24D' },
  score: { cls: 'v8-wrapped-ember', ink: '#FFB59A' },
  way: { cls: 'v8-wrapped-sea', ink: '#BFF0D4' },
  driver: { cls: 'v8-wrapped-violet', ink: '#FFF8EE' },
  next: { cls: 'v8-wrapped-dusk', ink: '#FFD0E4' },
  share: { cls: 'v8-wrapped-gold', ink: '#FFF8EE' },
}""", """// U229: each card a time of day, dawn to night (the sky classes live in
// versions.css), and one ink colour from the tokens for all its type.
const BG: Record<StoryCardId, { cls: string; ink: string }> = {
  chapters: { cls: 'v8-sky-dawn', ink: '#3C2405' },
  score: { cls: 'v8-sky-amber', ink: '#241503' },
  way: { cls: 'v8-sky-rose', ink: '#FFFBEB' },
  driver: { cls: 'v8-sky-night', ink: '#FFE58A' },
  next: { cls: 'v8-sky-dusk', ink: '#FFF3C4' },
  share: { cls: 'v8-sky-gold', ink: '#241503' },
}"""),
 ("className={`v8-wrapped ${BG[card].cls} v8-grain v8-card-in relative", "style={{ color: ink }}\n        className={`v8-aur ${BG[card].cls} v8-card-in relative"),
 ('<span key={c} className="h-3 flex-1 overflow-hidden rounded-full bg-white/25">', '<span key={c} className="h-3 flex-1 overflow-hidden rounded-full bg-current/25">'),
 ('{k < i && <span className="block h-full w-full bg-white" />}', '{k < i && <span className="block h-full w-full bg-current" />}'),
 ("className={`block h-full w-full bg-white ${auto", "className={`block h-full w-full bg-current ${auto"),
 ('rounded-full bg-black/35 text-white backdrop-blur"\n            >\n              <ArrowLeft', 'rounded-full bg-espresso-950/30 text-gold-50 backdrop-blur"\n            >\n              <ArrowLeft'),
 ('rounded-full bg-black/35 px-14 text-[14px] font-bold leading-[18px] text-white backdrop-blur">\n              <AudioLines size={16} aria-hidden="true" className="shrink-0" />',
  'rounded-full bg-espresso-950/30 px-14 text-[14px] font-bold leading-[18px] text-gold-50 backdrop-blur">\n              <AureliaLogo iconSize={18} markOnly className="shrink-0 [&_img]:rounded-4" />'),
 ('className="u-press flex size-48 shrink-0 items-center justify-center rounded-full text-white"', 'className="u-press flex size-48 shrink-0 items-center justify-center rounded-full"'),
 ('rounded-4 bg-black/40 px-6 py-2 text-[12px] leading-[16px] text-white', 'rounded-4 bg-espresso-950/30 px-6 py-2 text-[12px] leading-[16px] text-gold-50'),
 ('rounded-full bg-black/40 text-white backdrop-blur', 'rounded-full bg-espresso-950/30 text-gold-50 backdrop-blur'),
 ("return <p className={`v8-big v8-cond ${className}`}>{children}</p>", "return <p className={`v8-big v8-num ${className}`}>{children}</p>"),
 ('<span className="block h-full rounded-full bg-current" style={{ width: `${Math.max(4, d.percent)}%` }} />', '<span className="block h-full rounded-full bg-current" style={{ width: `${Math.max(4, d.percent)}%` }} />'),
 ('overflow-hidden rounded-full bg-white/20" aria-hidden="true">', 'overflow-hidden rounded-full bg-current/20" aria-hidden="true">'),
 ('<p className="v8-rank text-[44px] leading-[44px]">#1</p>', '<p className="flex items-baseline gap-6" aria-label="Number 1">\n          <span className="v8-soft text-[16px] uppercase tracking-[0.2em] text-gold-200">No.</span>\n          <span className="v8-num v8-gold-text text-[44px] leading-[48px]">1</span>\n        </p>'),
 ('band="Your journey · Top technique"', 'band="Your journey · Top"'),
 ('<p className="mt-12 text-[15px] leading-[20px] text-white/90">', '<p className="mt-12 text-[14px] leading-[20px] opacity-80">'),
 ('className="u-press mt-16 flex h-56 items-center gap-10 rounded-full bg-[#FFF8EE] px-28 text-[17px] font-bold v8-heavy text-[#1E0F02] shadow-[0_16px_40px_rgba(0,0,0,0.35)]"',
  'className="v8-cta u-press mt-16 flex h-56 items-center gap-10 rounded-full px-32 text-[17px] font-bold"'),
 ('<span className="absolute inset-x-0 top-[19px] h-2 rounded-full bg-white/20" aria-hidden="true" />', '<span className="absolute inset-x-0 top-[19px] h-2 rounded-full bg-current/20" aria-hidden="true" />'),
 ('<stop offset="100%" stopColor="#9A86EE" stopOpacity="0" />', '<stop offset="100%" stopColor="#FCA5A5" stopOpacity="0" />'),
 ('<rect width="148" height="148" fill="#2A1605" />', '<rect width="148" height="148" fill="#241503" />'),
 ('stroke="#BFE6D8" strokeOpacity="0.45"', 'stroke="#FFE58A" strokeOpacity="0.45"'),
 ('fill="#FFF1DB"', 'fill="#FFFBEB"'),
 ('className="u-press flex h-56 items-center justify-center rounded-full bg-white px-28 text-[17px] font-bold v8-heavy text-[#121212] shadow-[0_10px_30px_rgba(0,0,0,0.3)]"',
  'className="v8-pill-quiet u-press flex h-56 items-center justify-center rounded-full px-28 text-[17px] font-bold"'),
]
for a, b in R:
    assert a in s, a[:70]
    s = s.replace(a, b)
# headings and sublines: calm weight contrast instead of poster type
s = s.replace('text-[24px] font-bold v8-heavy leading-[30px]', 'text-[13px] font-bold uppercase leading-[18px] tracking-[0.2em] opacity-80')
s = s.replace('className="v8-cond text-[34px] leading-[38px]"', 'className="v8-soft text-[32px] leading-[38px]"')
s = s.replace('className="v8-cond text-[30px] leading-[34px]"', 'className="v8-soft text-[28px] leading-[34px]"')
s = s.replace('className="v8-cond text-[28px] leading-[32px]"', 'className="v8-soft text-[26px] leading-[32px]"')
assert 'v8-cond' not in s and 'v8-heavy' not in s and 'v8-rank' not in s, 'leftover'
open(p, 'w').write(s)
