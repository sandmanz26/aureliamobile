/**
 * A soft, slow light behind the top of a page (J550): three blurred shapes in the brand's golds that drift, fading
 * into the page before the first block of content ends. Decoration only: hidden from assistive technology, never
 * under a control's label at more than a tint, still under reduce-motion. Its parent must be `relative isolate`.
 * The look is `.v24-aura` in `src/styles/motion.css`.
 */
export function AuraV24() {
  return (
    <div aria-hidden="true" data-v24-aura="" className="v24-aura">
      <span />
      <span />
      <span />
    </div>
  )
}
