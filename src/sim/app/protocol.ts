/**
 * Messages between the Simulation Board and its App phone (/__sim/app.html, U343).
 * Same origin only: both sides check `event.origin` against their own, as the chat phone does.
 *
 * The board owns the clock. It sends the steps once (`load`), then asks for one step at a time
 * (`go`). Going back is a reload of the frame plus a fast replay up to the step, so every step is
 * reached from the same clean start and the result does not depend on how you got there.
 */
import type { ReplayStep } from './replay'

export const APP_FRAME_URL = '/__sim/app.html'
export const APP_READY = 'aurelia-sim-app:ready'
export const APP_LOAD = 'aurelia-sim-app:load'
export const APP_GO = 'aurelia-sim-app:go'
export const APP_DONE = 'aurelia-sim-app:done'

/** Board → frame. `go` runs every step after the frame's current one up to `to`; `fast` skips the tap animation. */
export type ToAppFrame =
  | { type: typeof APP_LOAD; steps: ReplayStep[] }
  | { type: typeof APP_GO; to: number; fast: boolean }

/** Frame → board. `done`: the step it reached, the route on screen, and how each tap was found. */
export type FromAppFrame =
  | { type: typeof APP_READY; sandboxed: boolean }
  | { type: typeof APP_DONE; at: number; route: string; found: 'name' | 'point' | 'missed' | null }

export const isToAppFrame = (d: unknown): d is ToAppFrame =>
  !!d && typeof d === 'object' && ((d as ToAppFrame).type === APP_LOAD || (d as ToAppFrame).type === APP_GO)
export const isFromAppFrame = (d: unknown): d is FromAppFrame =>
  !!d && typeof d === 'object' && ((d as FromAppFrame).type === APP_READY || (d as FromAppFrame).type === APP_DONE)
