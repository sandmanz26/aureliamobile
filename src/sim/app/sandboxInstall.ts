import { installSandbox } from './sandbox'

/** Imported first by the frame's entry, so the sandbox is in place before any app module runs. */
export const SANDBOXED = installSandbox()
