import re
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:70])
        s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/admin/components/read/type.ts',[
(""" * Rhythm: 48px between sections on desktop (40 on a phone), 16px between a
 * heading and its content, 12px between rows, 20px padding inside a card.""",""" * Rhythm (U234, J323, denser): 32px between sections on desktop (24 on a
 * phone), 12px between a heading and its content, 8px between tiles, 16px
 * padding inside a card. Hierarchy comes from type and rules, not whitespace:
 * a section heading sits over a hairline, with a small-caps eyebrow above it."""),
("  card: 'rounded-16 border border-adm-line bg-adm-surface p-20',","  card: 'rounded-12 border border-adm-line bg-adm-surface p-16',"),
("  sections: 'flex flex-col gap-40 lg:gap-48',","  sections: 'flex flex-col gap-24 lg:gap-32',\n  /** The rule under a section heading. */\n  rule: 'border-b border-adm-line pb-8',"),
("  eyebrow: 'text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-adm-muted',","  eyebrow: 'text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-adm-muted',\n  /** A compact block title on dense pages: 18px semibold. */\n  h2Compact: 'text-[18px] leading-[26px] font-semibold tracking-[-0.01em] text-adm-ink',"),
])
edit('src/admin/components/read/index.tsx',[
('<header className="flex flex-col gap-10 border-b border-adm-line pb-24">','<header className="flex flex-col gap-6 border-b border-adm-line pb-16">'),
("""className={`flex min-w-0 flex-col gap-16 ${id ? SCROLL_MT : ''}`}>
      <div className="flex flex-wrap items-end justify-between gap-12">
        <div className="flex min-w-0 flex-col gap-6">""","""className={`flex min-w-0 flex-col gap-12 ${id ? SCROLL_MT : ''}`}>
      <div className={`flex flex-wrap items-end justify-between gap-12 ${READ.rule}`}>
        <div className="flex min-w-0 flex-col gap-2">"""),
('{summary && <p className={READ.body}>{summary}</p>}','{summary && <p className={`${READ.body} mt-2`}>{summary}</p>}'),
('<div className="grid grid-cols-2 gap-12 lg:grid-cols-4">{children}</div>','<div className="grid grid-cols-2 gap-8 lg:grid-cols-4">{children}</div>'),
('className="flex min-w-0 flex-col gap-6 rounded-16 border border-adm-line bg-adm-surface p-16 lg:p-20"','className="flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-12 lg:p-16"'),
('<span className="text-28 font-semibold leading-none tabular-nums text-adm-ink">{value}</span>','<span className="text-[26px] font-semibold leading-none tabular-nums text-adm-ink">{value}</span>'),
('className="flex size-40 shrink-0 items-center justify-center rounded-full bg-adm-hover text-[15px] font-semibold text-adm-ink"','className="flex size-32 shrink-0 items-center justify-center rounded-full bg-adm-hover text-[14px] font-semibold text-adm-ink"'),
('<ul aria-label={label} className="flex min-w-0 flex-col overflow-hidden rounded-16 border border-adm-line bg-adm-surface">','<ul aria-label={label} className="flex min-w-0 flex-col overflow-hidden rounded-12 border border-adm-line bg-adm-surface">'),
('className="flex w-full min-w-0 items-center gap-12 px-16 py-14 text-left','className="flex w-full min-w-0 items-center gap-12 px-12 py-10 text-left'),
('focus-visible:outline-adm-accent lg:px-20"\n          >','focus-visible:outline-adm-accent lg:px-16"\n          >'),
('<span className="flex min-w-0 flex-1 flex-col gap-4">\n              <span className="text-[16px] font-semibold leading-[1.35]','<span className="flex min-w-0 flex-1 flex-col gap-2">\n              <span className="text-[16px] font-semibold leading-[1.35]'),
('<dl className="flex flex-col gap-14">','<dl className="flex flex-col gap-10">'),
('<div key={r.label} className="flex flex-col gap-4">','<div key={r.label} className="flex flex-col gap-2">'),
('className="group min-w-0 rounded-16 border border-adm-line bg-adm-surface">','className="group min-w-0 rounded-12 border border-adm-line bg-adm-surface">'),
('gap-10 px-16 py-14 text-[16px] font-semibold text-adm-ink lg:px-20','gap-10 px-12 py-10 text-[16px] font-semibold text-adm-ink lg:px-16'),
('gap-16 border-t border-adm-line px-16 py-16 lg:px-20 lg:py-20','gap-12 border-t border-adm-line px-12 py-12 lg:px-16 lg:py-16'),
])
edit('src/admin/AdminLayout.tsx',[
("<main className={`flex flex-1 flex-col p-16 lg:p-24 ${nav2 ? 'gap-16 lg:pt-20' : 'gap-20'}`}>","<main className={`flex flex-1 flex-col p-16 lg:px-24 lg:py-20 ${nav2 ? 'gap-12 lg:pt-16' : 'gap-16'}`}>"),
])
