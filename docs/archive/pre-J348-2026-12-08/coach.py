import sys
p = sys.argv[1]
s = open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a
    s = s.replace(a, b)
rep("import { Check, MessageCircle, Plus, Search, Sparkles, X } from 'lucide-react'", "import { Check, ChevronDown, MessageCircle, Plus, Search, Sparkles, X } from 'lucide-react'")
rep(" * plan re-plans (predictions vs actuals). Nothing here is invented on screen.\n */", " * plan re-plans (predictions vs actuals). Nothing here is invented on screen.\n *\n * `simple` (design v8, U222, J311): the business owner found v7 \"very\n * overwhelming on copy side\". One headline, big numbers, one button; the\n * paragraph, the chart and the re-plan rule move behind More. Same data, same\n * actions.\n */")
rep("export default function CoachPlannerV7() {", "export default function CoachPlannerV7({ simple = false }: { simple?: boolean }) {")
rep('''      <section aria-label="Coach Planner" className="flex flex-col gap-4">
        <p''', '''      {simple ? (
        <h2 className="text-[28px] font-semibold leading-[34px] text-text-primary">Your plan</h2>
      ) : (
      <section aria-label="Coach Planner" className="flex flex-col gap-4">
        <p''')
rep('''        </p>
      </section>

      {views.length === 0 ? (
        <EmptyState onPick={() => setPicking(true)} />''', '''        </p>
      </section>
      )}

      {views.length === 0 ? (
        <EmptyState simple={simple} onPick={() => setPicking(true)} />''')
rep('''<CheckInCard checked={checkedToday} updated={updated} onOpen={() => setChecking(true)} />
          <div className="flex flex-col gap-16 lg:grid lg:grid-cols-2 lg:items-start">
            <PlanCalendar views={views} today={today} selected={selected} onSelect={setSelected} checkIns={state.checkIns} />
            <div className="flex flex-col gap-16">
              {views.map((v) => (
                <GamePlanCard key={v.entry.flipId} v={v} updated={updated} onRemove={() => commit(removePlan(state, v.entry.flipId))} />''', '''<CheckInCard simple={simple} checked={checkedToday} updated={updated} onOpen={() => setChecking(true)} />
          <div className="flex flex-col gap-16 lg:grid lg:grid-cols-2 lg:items-start">
            <div className={simple ? 'order-2' : ''}>
              <PlanCalendar simple={simple} views={views} today={today} selected={selected} onSelect={setSelected} checkIns={state.checkIns} />
            </div>
            <div className="flex flex-col gap-16">
              {views.map((v) => (
                <GamePlanCard key={v.entry.flipId} v={v} simple={simple} updated={updated} onRemove={() => commit(removePlan(state, v.entry.flipId))} />''')
rep('''<Plus size={18} aria-hidden="true" /> Add a need ({views.length} of {MAX_PLANS})''', '''<Plus size={18} aria-hidden="true" /> {simple ? 'Add a need' : `Add a need (${views.length} of ${MAX_PLANS})`}''')
rep('''function EmptyState({ onPick }: { onPick: () => void }) {''', '''function EmptyState({ onPick, simple }: { onPick: () => void; simple: boolean }) {''')
rep('''      <p className="text-[16px] font-light leading-[24px] text-text-primary">
        Pick what''', '''      {simple ? (
        <p className="text-[22px] font-semibold leading-[28px] text-text-primary">What do you want to change?</p>
      ) : (
      <p className="text-[16px] font-light leading-[24px] text-text-primary">
        Pick what''')
rep('''lays them on your calendar.
      </p>''', '''lays them on your calendar.
      </p>
      )}''')
rep('''function CheckInCard({ checked, updated, onOpen }: { checked: boolean; updated: boolean; onOpen: () => void }) {''', '''function CheckInCard({ checked, updated, onOpen, simple }: { checked: boolean; updated: boolean; onOpen: () => void; simple: boolean }) {''')
rep('''          {checked ? (updated ? 'Your plans''', '''          {simple ? (checked ? (updated ? 'Plans updated' : 'Done for today') : '20 seconds') : checked ? (updated ? 'Your plans''')
rep('''function PlanCalendar({ views, today, selected, onSelect, checkIns }: { views: PlanView[]; today: string; selected: string; onSelect: (d: string) => void; checkIns: PlannerState['checkIns'] }) {''', '''function PlanCalendar({ views, today, selected, onSelect, checkIns, simple }: { views: PlanView[]; today: string; selected: string; onSelect: (d: string) => void; checkIns: PlannerState['checkIns']; simple: boolean }) {''')
rep('''        <h3 className="text-[16px] font-medium leading-[22px] text-text-primary">Two weeks</h3>
        <ul className="flex gap-10">''', '''        <h3 className="text-[16px] font-medium leading-[22px] text-text-primary">Two weeks</h3>
        {!simple && (
        <ul className="flex gap-10">''')
rep('''          ))}
        </ul>
      </div>
      <div className="grid grid-cols-7''', '''          ))}
        </ul>
        )}
      </div>
      <div className="grid grid-cols-7''')
rep('''function GamePlanCard({ v, updated, onRemove }: { v: PlanView; updated: boolean; onRemove: () => void }) {
  const { live } = v''', open(sys.argv[2]).read() + '''
function FullPlanCard({ v, updated, onRemove }: { v: PlanView; updated: boolean; onRemove: () => void }) {
  const { live } = v''')
open(p, 'w').write(s)
