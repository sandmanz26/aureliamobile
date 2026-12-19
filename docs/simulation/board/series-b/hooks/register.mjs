// Import this before the engine to load it with the hook points (./points.mjs). See ./loader.mjs.
import { register } from 'node:module'

register('./loader.mjs', import.meta.url)
