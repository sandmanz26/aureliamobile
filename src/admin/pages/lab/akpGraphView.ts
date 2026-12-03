/**
 * Pure view maths for AkpGraph (U190). The pan used to be a state updater that
 * read the live gesture ref (`g.pan!.vx`) when React ran it — later than the
 * pointermove. A pointerup in between cleared `g.pan`, the updater threw, and
 * the route error boundary took the page. The pan start is now captured at
 * the event and the new view computed from it here.
 */
export interface View {
  x: number
  y: number
  k: number
}
export interface PanStart {
  sx: number
  sy: number
  vx: number
  vy: number
}

/** The view after panning from `start` to the box point `b`; the zoom is kept, and a non-finite point leaves the view as it was. */
export function panView(view: View, start: PanStart, b: { x: number; y: number }): View {
  const x = start.vx + b.x - start.sx
  const y = start.vy + b.y - start.sy
  if (!Number.isFinite(x) || !Number.isFinite(y)) return view
  return { ...view, x, y }
}
