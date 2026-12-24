import { useEffect, useState, type ReactNode, type Ref } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import '../../v18/v18.css'
import type { CardData, Id, Option } from '../registry'
import type { World } from '../state'
import type { Doc } from '../make'
import { canShare, draw, pdfFile, save, share, type Drawn } from '../paper'

export interface CardProps {
  id: Id
  data: CardData
  world: World
  /** Remembered with the message in the thread. */
  patch: (d: Partial<CardData>) => void
  run: (o: Option) => void
  go: (path: string) => void
  begin: (minutes?: number) => void
}

export const INK = 'text-[#331B04]'
export const SOFT = 'text-[#6B5A49]'
export const Box = ({ children, name, ref }: { children: ReactNode; name: string; ref?: Ref<HTMLDivElement> }) => (
  <div ref={ref} data-interaction={name} data-insights-label={`Chat card: ${name}`} className={`v18-card u-message mt-10 w-full max-w-[420px] rounded-24 p-16 text-left ${INK}`}>{children}</div>
)
export const Go = ({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) => (
  <button type="button" disabled={disabled} onClick={onClick} className="v18-primary u-press min-h-[48px] rounded-full px-20 text-[16px] font-medium leading-[22px] disabled:opacity-40">{children}</button>
)
export const Quiet = ({ children, onClick, label }: { children: ReactNode; onClick: () => void; label?: string }) => (
  <button type="button" aria-label={label} onClick={onClick} className={`u-press min-h-[44px] rounded-full px-8 first:-ml-8 text-[15px] font-medium leading-[20px] underline decoration-[#D9C7A8] underline-offset-4 ${SOFT}`}>{children}</button>
)
export const Row = ({ children }: { children: ReactNode }) => <div className="mt-14 flex flex-wrap items-center gap-x-12 gap-y-8">{children}</div>
export const Said = ({ children }: { children: ReactNode }) => <p role="status" className="text-[16px] leading-[24px]">{children}</p>
export const Small = ({ children }: { children: ReactNode }) => <p className={`mt-8 text-[14px] leading-[20px] ${SOFT}`}>{children}</p>
export const Pill = ({ on, children, onClick }: { on: boolean; children: ReactNode; onClick: () => void }) => (
  <button type="button" aria-pressed={on} onClick={onClick} className="v18-choice min-h-[44px] rounded-full border border-[#F1E4CC] bg-white px-16 text-[15px] leading-[20px]">{children}</button>
)
export const Tick = ({ on, children, onClick }: { on: boolean; children: ReactNode; onClick: () => void }) => (
  <button type="button" role="checkbox" data-insights-label="A part of the page" aria-checked={on} onClick={onClick} className="flex min-h-[44px] w-full items-center gap-12 text-left text-[15px] leading-[21px]">
    <span aria-hidden="true" className={`flex size-24 shrink-0 items-center justify-center rounded-8 border text-[14px] font-bold ${on ? 'v18-gold border-[#F2B705]' : 'border-[#D9C7A8] bg-white'}`}>{on ? '✓' : ''}</span>
    <span className="min-w-0">{children}</span>
  </button>
)
export function Field({ label, value, onChange, rows = 1, placeholder, max = 200 }: { label: string; value: string; onChange: (v: string) => void; rows?: number; placeholder?: string; max?: number }) {
  return (
    <label className="block">
      <span className={`text-[14px] leading-[20px] ${SOFT}`}>{label}</span>
      <span className="v18-field mt-4 block rounded-16 border border-[#E8D9BC] bg-white">
        <textarea rows={rows} maxLength={max} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="block w-full resize-none bg-transparent px-14 py-10 text-[16px] leading-[24px] outline-none placeholder:text-[#8A7863]" />
      </span>
    </label>
  )
}
/* ------------------------------------------------------------------ the page: preview, then save or share */
export function PaperButton({ doc, label = 'See it as a page', quiet, onMade }: { doc: () => Doc | null; label?: string; quiet?: boolean; onMade?: () => void }) {
  const Button = quiet ? Quiet : Go
  const [open, setOpen] = useState<Doc | null>(null)
  return (
    <>
      <Button onClick={() => setOpen(doc())}>{label}</Button>
      {open && <Paper doc={open} onClose={() => setOpen(null)} onMade={onMade} />}
    </>
  )
}

function Paper({ doc, onClose, onMade }: { doc: Doc; onClose: () => void; onMade?: () => void }) {
  const [drawn, setDrawn] = useState<Drawn[] | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [said, setSaid] = useState('')
  useEffect(() => {
    let gone = false
    draw(doc)
      .then(async (d) => {
        if (gone) return
        setDrawn(d)
        const f = await pdfFile(doc, d)
        if (!gone) setFile(f)
      })
      .catch(() => !gone && setSaid('This browser could not draw the page. Nothing was saved.'))
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => {
      gone = true
      window.removeEventListener('keydown', key)
    }
  }, [doc, onClose])
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${doc.title}, preview`} className={`fixed inset-0 z-[90] flex flex-col bg-[#F3EADB] ${INK}`}>
      <div className="flex items-center justify-between gap-12 px-16 py-10">
        <p className="min-w-0 text-[15px] font-medium leading-[21px]">This is the whole page. Nothing else goes with it.</p>
        <button type="button" autoFocus aria-label="Close the page" onClick={onClose} className="flex size-44 shrink-0 items-center justify-center rounded-full bg-white"><X size={19} /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-16 pb-16">
        {!drawn && !said && <p className={`py-40 text-center text-[15px] ${SOFT}`}>Drawing the page</p>}
        {drawn?.map(({ page, canvas }, i) => (
          <img key={i} src={canvas.toDataURL('image/png')} alt={page.ops.filter((o) => o.t === 'text').map((o) => o.text).join(' ')} className="mx-auto mb-16 block w-full bg-white shadow-[0_10px_30px_-18px_rgba(51,27,4,0.5)]" style={{ maxWidth: page.w * 1.15 }} />
        ))}
      </div>
      <div className="flex flex-col items-center gap-8 border-t border-[#E5D7BE] bg-[#FFFDF8] px-16 pb-[max(16px,env(safe-area-inset-bottom))] pt-12">
        {said && <p role="status" className="text-[15px] leading-[21px]">{said}</p>}
        <div className="flex flex-wrap items-center justify-center gap-12">
          <Go disabled={!file} onClick={() => { save(file!); setSaid(`Saved as ${file!.name}`); onMade?.() }}>Save as PDF</Go>
          {file && canShare(file) && <Quiet onClick={() => void share({ files: [file] }).then((ok) => { if (ok) { setSaid('Handed to your phone. You choose who gets it.'); onMade?.() } })}>Send or print</Quiet>}
        </div>
      </div>
    </div>,
    document.body,
  )
}
