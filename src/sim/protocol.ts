/**
 * Messages between the admin Simulation Board and its phone frame (/__sim/chat.html, U294).
 * Same origin only: both sides check `event.origin` against their own.
 */
import type { SimScreen } from '../admin/data/simulation/toThread'

export const SIM_SCREEN = 'aurelia-sim:screen'
export const SIM_READY = 'aurelia-sim:ready'
export const SIM_OPEN = 'aurelia-sim:open'
export const SIM_FRAME_URL = '/__sim/chat.html'

export type ToFrame = { type: typeof SIM_SCREEN; screen: SimScreen }
export type FromFrame = { type: typeof SIM_READY } | { type: typeof SIM_OPEN; ch: number }

export const isToFrame = (d: unknown): d is ToFrame => !!d && typeof d === 'object' && (d as ToFrame).type === SIM_SCREEN && !!(d as ToFrame).screen
export const isFromFrame = (d: unknown): d is FromFrame =>
  !!d && typeof d === 'object' && ((d as FromFrame).type === SIM_READY || (d as FromFrame).type === SIM_OPEN)
