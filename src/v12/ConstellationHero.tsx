import { useEffect, useRef } from 'react'

type Hero = { destroy: () => void }
declare global {
  interface Window { ParticleHero?: { mount: (el: Element, o: Record<string, unknown>) => Hero } }
}

function loadParticles(): Promise<void> {
  if (window.ParticleHero) return Promise.resolve()
  return new Promise((ok, fail) => {
    const s = document.createElement('script')
    s.src = '/v12/particle-hero.js'
    s.onload = () => ok()
    s.onerror = fail
    document.head.appendChild(s)
  })
}

/**
 * Sculptural Aurelia constellation relief drawn bright-on-black for WebGL
 * particle sampling: concentric golden spiral arcs (echoing the Aurelia mark),
 * orbital filaments, and luminous star nodes — zero human silhouette.
 */
function constellationSource() {
  const W = 720
  const H = 540
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, W, H)

  const cx = W * 0.5
  const cy = H * 0.48

  const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 210)
  halo.addColorStop(0, 'rgba(255, 255, 255, 0.42)')
  halo.addColorStop(0.45, 'rgba(255, 255, 255, 0.14)')
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, W, H)

  const arcs = [
    { r: 176, start: -Math.PI * 0.62, end: Math.PI * 0.88, width: 10, alpha: 0.72 },
    { r: 122, start: -Math.PI * 0.2, end: Math.PI * 1.25, width: 12, alpha: 0.88 },
    { r: 70, start: Math.PI * 0.18, end: Math.PI * 1.68, width: 13, alpha: 0.96 },
  ]
  ctx.lineCap = 'round'
  for (const a of arcs) {
    ctx.beginPath()
    ctx.arc(cx, cy, a.r, a.start, a.end)
    ctx.strokeStyle = `rgba(255, 255, 255, ${a.alpha})`
    ctx.lineWidth = a.width
    ctx.stroke()
  }

  const nodes: [number, number, number][] = [
    [cx - 176, cy - 28, 14],
    [cx - 110, cy - 122, 18],
    [cx + 38, cy - 160, 15],
    [cx + 152, cy - 82, 19],
    [cx + 164, cy + 56, 14],
    [cx + 58, cy + 122, 16],
    [cx - 72, cy + 96, 13],
    [cx, cy, 22],
    [cx - 56, cy - 42, 11],
    [cx + 76, cy - 24, 12],
  ]
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0],
    [1, 8], [8, 7], [7, 9], [9, 3], [6, 7], [2, 9],
  ]
  ctx.lineWidth = 4
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
  for (const [i, j] of edges) {
    ctx.beginPath()
    ctx.moveTo(nodes[i][0], nodes[i][1])
    ctx.lineTo(nodes[j][0], nodes[j][1])
    ctx.stroke()
  }
  for (const [x, y, r] of nodes) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2)
    g.addColorStop(0, 'rgba(255, 255, 255, 1)')
    g.addColorStop(0.45, 'rgba(255, 255, 255, 0.85)')
    g.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, r * 2.2, 0, Math.PI * 2)
    ctx.fill()
  }
  return c
}

/** Shared WebGL golden spiral constellation for 12.4 (signed-out & signed-in Home). */
export function ConstellationHero() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let hero: Hero | null = null
    let gone = false
    loadParticles().then(() => {
      if (gone || !root.current || !window.ParticleHero) return
      hero = window.ParticleHero.mount(root.current, {
        source: () => constellationSource(),
        countMobile: 26000,
        count: 34000,
        threshold: 0.08,
        gamma: 0.65,
        fitWidth: 0.94,
        fitHeight: 0.86,
        size: 3.1,
        titleDim: 0,
        colors: { base: '#d9a841', highlight: '#fff3cc', accent: '#f5c75d' },
        birth: 1.4,
      })
    }).catch(() => undefined)
    return () => {
      gone = true
      hero?.destroy()
    }
  }, [])
  return (
    <div ref={root} className="stars" aria-hidden="true">
      <canvas data-ph-canvas />
    </div>
  )
}
