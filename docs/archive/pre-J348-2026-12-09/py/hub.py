import sys
p = sys.argv[1] + '/src/admin/pages/ApiHubPage.tsx'
s = open(p).read()


def r(a, b):
    global s
    assert a in s, a
    s = s.replace(a, b, 1)


r("const label12 = 'text-12 font-semibold uppercase tracking-[0.08em]'", "const label12 = 'text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em]'")
r(""" * open the supplier card, and the two cards with a sentence and key values.
 */""", """ * open the supplier card, and the two cards with a sentence and key values.
 *
 * U231 (J320), v7: the admin type scale; tiles exactly 4 a row on desktop
 * (2 on a tablet, 1 on a phone) with titles that wrap instead of "Embeddi…";
 * a vendor initial in a coloured circle leads every supplier row, in the
 * table and the drawer, and every drawer opens with its icon beside the
 * title so headers and rows sit on one grid.
 */""")
r("""  const box = size === 'lg' ? 'size-48 rounded-16' : size === 'md' ? 'size-32 rounded-8' : 'size-24 rounded-8'""", """  const box = size === 'xl' ? 'size-40 rounded-12' : size === 'lg' ? 'size-48 rounded-16' : size === 'md' ? 'size-32 rounded-8' : 'size-24 rounded-8'""")
r("function TaskIcon({ t, size = 'lg' }: { t: Task; size?: 'lg' | 'md' | 'sm' }) {", "function TaskIcon({ t, size = 'lg' }: { t: Task; size?: 'xl' | 'lg' | 'md' | 'sm' }) {")
r("<Icon size={size === 'lg' ? 24 : size === 'md' ? 17 : 13} strokeWidth={2} />", "<Icon size={size === 'lg' ? 24 : size === 'xl' ? 20 : size === 'md' ? 17 : 13} strokeWidth={2} />")
r("""/* ------------------------------------------------------------- First screen */""", """/** A vendor's initial in a tinted circle: the leading mark of every supplier row and card. */
const VENDOR_COLORS = ['var(--color-adm-s1)', 'var(--color-adm-s2)', 'var(--color-adm-s3)', 'var(--color-adm-s4)', 'var(--color-adm-s5)', 'var(--color-adm-s6)']
function vendorColor(v: string): string {
  let h = 0
  for (const ch of v) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return VENDOR_COLORS[h % VENDOR_COLORS.length]
}
function VendorAvatar({ e, size = 32 }: { e: HubEntry; size?: 32 | 40 }) {
  const v = e.vendor === '—' ? e.name : e.vendor
  const c = vendorColor(v)
  const initial = (v.match(/[A-Za-z0-9]/)?.[0] ?? '?').toUpperCase()
  return (
    <span
      aria-hidden="true"
      data-vendor-avatar=""
      className={`flex shrink-0 items-center justify-center rounded-full border font-semibold text-adm-ink ${size === 40 ? 'size-40 text-[17px]' : 'size-32 text-[14px]'}`}
      style={{ background: tint(c, 16), borderColor: tint(c, 40) }}
    >
      {initial}
    </span>
  )
}

/* ------------------------------------------------------------- First screen */""")
a = s.index("      className={`group flex min-w-0 flex-col gap-8 rounded-16 border p-14")
b = s.index("/** Every supplier, grouped by task")
s = s[:a] + '''      className={`group flex min-w-0 flex-col gap-10 rounded-16 border p-16 text-left transition-colors lg:p-20 ${focusCls}`}
      style={{ background: tint(c, 7), borderColor: tint(c, 28) } as CSSProperties}
    >
      <span className="flex items-start gap-12">
        <TaskIcon t={t} size="xl" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="break-words text-[18px] font-semibold leading-[24px] text-adm-ink">{TASK_SHORT[t]}</span>
          <span className="text-[14px] leading-[20px] text-adm-muted">
            <span className="font-semibold tabular-nums text-adm-ink">{list.length}</span> suppliers
          </span>
        </span>
      </span>
      <span className="text-[15px] leading-[1.45] text-adm-ink-2">{TASK_DOES[t]}</span>
      <span className="mt-auto flex flex-col gap-2 border-t pt-10" style={{ borderColor: tint(c, 22) }}>
        <span className="text-[14px] font-medium leading-[1.45] text-adm-ink" title={dl}>{dl}</span>
        <span className="text-[14px] leading-[1.45] text-adm-muted">{statusLine(list)}</span>
      </span>
    </button>
  )
}

''' + s[b:]
r('className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]"', 'className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-16"')
r('<h2 id="hub-all" className="text-20 font-semibold leading-[1.2] text-adm-ink">All suppliers</h2>', '<h2 id="hub-all" className={READ.h2}>All suppliers</h2>')
r('<p className="text-14 leading-[1.5] text-adm-ink-2">Every supplier we price, by task.', '<p className={READ.body}>Every supplier we price, by task.')
r('<table className="w-full text-left text-14 lg:table-fixed">', '<table className="w-full text-left text-[15px] lg:table-fixed">')
r('className={`w-[14%] px-16 py-10 ${label12} text-adm-muted`}>Task', 'className={`w-[15%] px-20 py-12 ${label12} text-adm-muted`}>Task')
r('className={`w-[25%] px-12 py-10 ${label12} text-adm-muted`}>Supplier', 'className={`w-[28%] px-12 py-12 ${label12} text-adm-muted`}>Supplier')
r('className={`w-[15%] px-12 py-10 ${label12} text-adm-muted`}>Vendor', 'className={`w-[14%] px-12 py-12 ${label12} text-adm-muted`}>Vendor')
r('className={`px-12 py-10 ${label12} text-adm-muted`}>Price', 'className={`px-12 py-12 ${label12} text-adm-muted`}>Price')
r('className={`w-[23%] px-12 py-10 ${label12} text-adm-muted`}>Status', 'className={`w-[22%] px-12 py-12 ${label12} text-adm-muted`}>Status')
r('''                    <td className="hidden px-16 py-10 lg:table-cell">
                      {i === 0 && (
                        <span className="flex items-center gap-8 font-semibold text-adm-ink">
                          <TaskIcon t={t} size="sm" /> {TASK_SHORT[t]}''', '''                    <td className="hidden px-20 py-12 lg:table-cell">
                      {i === 0 && (
                        <span className="flex min-h-32 items-center gap-10 font-semibold text-adm-ink">
                          <TaskIcon t={t} size="md" /> {TASK_SHORT[t]}''')
r('''                    <td className="px-16 py-10 lg:px-12">
                      {i === 0 && (
                        <span className="mb-8 flex items-center gap-8 text-13 font-semibold text-adm-ink lg:hidden">
                          <TaskIcon t={t} size="sm" /> {TASK_SHORT[t]}
                        </span>
                      )}
                      <span className="flex items-start gap-8">
                        <span className="mt-4 lg:hidden"><StatusDot s={e.status} /></span>
                        <span className="flex min-w-0 flex-col">
                          <span className="font-semibold leading-[1.35] text-adm-ink">{e.name}</span>
                          <span className="text-12 leading-[1.4] text-adm-muted lg:hidden">{e.vendor === '—' ? STATUS_TEXT[e.status] : e.vendor} · {e.price}</span>''', '''                    <td className="px-16 py-12 lg:px-12">
                      {i === 0 && (
                        <span className="mb-12 flex items-center gap-10 text-[16px] font-semibold text-adm-ink lg:hidden">
                          <TaskIcon t={t} size="md" /> {TASK_SHORT[t]}
                        </span>
                      )}
                      <span className="flex items-center gap-12">
                        <VendorAvatar e={e} />
                        <span className="flex min-w-0 flex-col gap-2">
                          <span className="font-semibold leading-[1.35] text-adm-ink">{e.name}</span>
                          <span className="flex items-center gap-6 text-[14px] leading-[1.45] text-adm-muted lg:hidden"><StatusDot s={e.status} /><span className="min-w-0">{e.vendor === '—' ? STATUS_TEXT[e.status] : e.vendor} · {e.price}</span></span>''')
r('<td className="hidden px-12 py-10 text-adm-ink-2 lg:table-cell">{e.vendor}</td>', '<td className="hidden px-12 py-12 text-adm-ink-2 lg:table-cell">{e.vendor}</td>')
r('<td className="hidden px-12 py-10 text-13 leading-[1.45] text-adm-ink-2 lg:table-cell">{e.price}</td>', '<td className="hidden px-12 py-12 text-[14px] leading-[1.45] text-adm-ink-2 lg:table-cell">{e.price}</td>')
r('''<td className="hidden px-12 py-10 lg:table-cell">
                      <span className="flex items-start gap-6 text-13 leading-[1.45] text-adm-ink-2"><span className="mt-4"><StatusDot s={e.status} /></span> {STATUS_TEXT[e.status]}</span>''', '''<td className="hidden px-12 py-12 lg:table-cell">
                      <span className="flex items-center gap-8 text-[14px] leading-[1.45] text-adm-ink-2"><StatusDot s={e.status} /> {STATUS_TEXT[e.status]}</span>''')
r('<td className="w-32 py-10 pr-12 text-adm-muted lg:hidden"><ChevronRight size={16} aria-hidden="true" className="mt-2" /></td>', '<td className="w-32 py-12 pr-12 text-adm-muted lg:hidden"><ChevronRight size={18} aria-hidden="true" /></td>')
r("className={`cursor-pointer align-top hover:bg-adm-hover", "className={`cursor-pointer align-middle hover:bg-adm-hover")
r('''              <StatusDot s={e.status} />
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="line-clamp-2 text-15 font-semibold leading-[1.3] text-adm-ink">{e.name}</span>
                <span className="truncate text-13 text-adm-muted">{e.vendor === '—' ? STATUS_TEXT[e.status] : e.vendor}</span>
              </span>''', '''              <VendorAvatar e={e} size={40} />
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="text-[16px] font-semibold leading-[1.35] text-adm-ink">{e.name}</span>
                <span className="flex items-center gap-6 text-[14px] leading-[1.45] text-adm-muted"><StatusDot s={e.status} /><span className="min-w-0">{e.vendor === '—' ? STATUS_TEXT[e.status] : e.vendor}</span></span>
              </span>''')
r('{p.unit && <span className="line-clamp-2 text-12 leading-[1.35] text-adm-muted">{p.unit}</span>}', '{p.unit && <span className="line-clamp-2 text-[13px] leading-[1.4] text-adm-muted">{p.unit}</span>}')
r('<span className="text-24 font-semibold leading-none tabular-nums text-adm-ink">{p.big}</span>', '<span className="text-[22px] font-semibold leading-none tabular-nums text-adm-ink">{p.big}</span>')
r("""  let kicker = ''
  let title = ''""", """  let kicker = ''
  let title = ''
  let icon: ReactNode = null""")
r("""    kicker = `${list.length} suppliers`
    title = TASK_LABEL[view.t]""", """    kicker = `${list.length} suppliers`
    title = TASK_LABEL[view.t]
    icon = <TaskIcon t={view.t} size="xl" />""")
r("""    kicker = TASK_LABEL[e.task]
    title = e.name""", """    kicker = TASK_LABEL[e.task]
    title = e.name
    icon = <VendorAvatar e={e} size={40} />""")
r("""    kicker = 'Our plan · nothing is live'
    title = 'Who uses what'""", """    kicker = 'Our plan · nothing is live'
    title = 'Who uses what'
    icon = <DrawerGlyph Icon={Waypoints} />""")
r("""    kicker = 'What each function uses'
    title = TASK_LABEL[view.t]""", """    kicker = 'What each function uses'
    title = TASK_LABEL[view.t]
    icon = <TaskIcon t={view.t} size="xl" />""")
r("""    kicker = 'Simulation · A47'
    title = 'AI model tournament'""", """    kicker = 'Simulation · A47'
    title = 'AI model tournament'
    icon = <DrawerGlyph Icon={Trophy} />""")
r("<DetailDrawer open={!!view} kicker={kicker} title={title} onClose={close}>", "<DetailDrawer open={!!view} kicker={kicker} title={title} icon={icon} onClose={close}>")
r("""export function ApiHubPage() {""", """/** A neutral 40px icon square for drawers that are not about one task or vendor. */
function DrawerGlyph({ Icon }: { Icon: LucideIcon }) {
  return (
    <span aria-hidden="true" className="flex size-40 items-center justify-center rounded-12 border border-adm-line bg-adm-hover text-adm-ink">
      <Icon size={20} strokeWidth={2} />
    </span>
  )
}

export function ApiHubPage() {""")
r('<h1 className="text-32 font-semibold leading-[1.15] tracking-[-0.015em] text-adm-ink">API Hub</h1>', '<h1 className={READ.h1}>API Hub</h1>')
r('<p className="text-15 leading-[1.5] text-adm-ink-2">Who can do each AI job', '<p className={READ.body}>Who can do each AI job')
open(p, 'w').write(s)
