import re
p = 'src/components/wellness/RecommendDeckV8.tsx'
s = open(p).read()
R = [
 (""" * For you, design v8 (U222; redesigned as collectible flip cards in U228,
 * J317, after "not similar at all, and very ugly"). A dark grain panel with
 * iridescent blurred bands, a "#1" rank, and a fanned stack of collectible
 * cards.""",
  """ * For you, design v8 (U222; collectible flip cards in U228, J317; redrawn in
 * Aurelia's own story language in U229, J318). An espresso-night panel with a
 * soft gold light leak and the constellation motif, a "No. 1" in the brand
 * gradient, and a stack of collectible cards with gold-foil edges."""),
 ("""buttons below: a white "Play"/"Add" pill and a quiet Skip.""", """buttons below: the brand-gradient "Play"/"Add" pill and a quiet Skip."""),
 ('className="v8-wrapped v8-wrapped-violet v8-grain relative overflow-hidden rounded-[32px] px-20 pb-24 pt-20 text-[#FFF8EE]"',
  'className="v8-aur v8-sky-night relative overflow-hidden rounded-[32px] px-20 pb-24 pt-20 text-gold-50 shadow-[inset_0_0_0_1px_rgba(255,210,66,0.25)]"'),
 ('className="flex items-center gap-8 text-[13px] font-bold v8-heavy uppercase leading-[16px] tracking-[0.16em] text-white/85"',
  'className="v8-caps flex items-center gap-8 text-[12px]! leading-[16px]!"'),
 ('rounded-full bg-white/15 px-8 py-2 text-[11px] font-semibold normal-case leading-[14px] tracking-normal', 'rounded-full bg-gold-50/15 px-8 py-2 text-[11px] font-semibold normal-case leading-[14px] tracking-normal text-gold-50'),
 ('text-[12px] font-semibold tabular-nums text-white/60', 'text-[12px] font-semibold tabular-nums text-gold-50/60'),
 ("""<p key={top.id} className="v8-rank v8-big relative z-10 mt-12 text-center text-[44px] leading-[44px]" aria-hidden="true">
          #{index + 1}
        </p>""",
  """<p key={top.id} className="v8-big relative z-10 mt-8 flex items-baseline justify-center gap-6" aria-hidden="true">
          <span className="v8-soft text-[16px] uppercase tracking-[0.2em] text-gold-200">No.</span>
          <span className="v8-num v8-gold-text text-[44px] leading-[48px]">{index + 1}</span>
        </p>"""),
 ('rounded-[32px] border border-dashed border-white/25 text-center', 'rounded-[32px] border border-dashed border-gold-300/40 text-center'),
 ('<p className="v8-cond text-[28px] leading-[32px]">All caught up</p>', '<p className="v8-num text-[28px] leading-[32px] text-gold-100">All caught up</p>'),
 ('rounded-full bg-white/10 px-16 text-[14px] text-white', 'rounded-full bg-gold-50/10 px-16 text-[14px] text-gold-50'),
 ("""style={{ transform: 'translate(7px, 13px) rotate(1.2deg)', filter: 'brightness(0.78)' }}""", """style={{ transform: 'translateY(12px) scale(0.96)', opacity: 0.78 }}"""),
 ('band={`For you · #${index + 2}`}', 'band={`For you · No. ${index + 2}`}'),
 ('band={`For you · #${index + 1}`}', 'band={`For you · No. ${index + 1}`}'),
 ('aria-label={`#${index + 1}. ${top.title}.', 'aria-label={`Number ${index + 1}. ${top.title}.'),
 ('absolute left-16 top-16 rounded-full bg-[#FFF8EE] px-12 py-6 text-[13px] font-bold v8-heavy uppercase tracking-[0.08em] text-[#1E0F02]',
  'v8-cta absolute left-16 top-52 rounded-full px-12 py-6 text-[12px] font-bold uppercase tracking-[0.14em]'),
 ('absolute right-60 top-16 rounded-full bg-black/60 px-12 py-6 text-[13px] font-bold v8-heavy uppercase tracking-[0.08em] text-white',
  'absolute right-16 top-52 rounded-full bg-espresso-950/80 px-12 py-6 text-[12px] font-bold uppercase tracking-[0.14em] text-gold-100 shadow-[inset_0_0_0_1px_rgba(255,210,66,0.4)]'),
 ('mt-24 text-center text-[15px] leading-[20px] text-white/90', 'mt-28 text-center text-[14px] leading-[20px] text-gold-50/80'),
 ('rounded-full px-20 text-[15px] font-semibold text-white/75', 'rounded-full px-20 text-[15px] font-semibold text-gold-50/70'),
 ('className="u-press flex h-48 items-center gap-8 rounded-full bg-[#FFF8EE] px-28 text-[16px] font-bold v8-heavy text-[#1E0F02] shadow-[0_10px_30px_rgba(0,0,0,0.35)]"',
  'className="v8-cta u-press flex h-48 items-center gap-8 rounded-full px-28 text-[16px] font-bold"'),
]
for a, b in R:
    assert a in s, a[:60]
    s = s.replace(a, b)
open(p, 'w').write(s)
