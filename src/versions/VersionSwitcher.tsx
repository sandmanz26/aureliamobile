import { ChevronDown } from 'lucide-react'
import { UI_VERSION } from './versions'

/** The staging bar's design chip. This branch is v14 only, so it offers one version. */
export function VersionSwitcher({ dark = false }: { dark?: boolean }) {
  return (
    <label
      className={`text-style-caption relative flex items-center gap-4 rounded-full border px-8 py-2 leading-none ${
        dark ? 'border-white/20 text-white/80' : 'border-black/15 text-text-primary'
      }`}
    >
      <span className="sr-only">Design version</span>
      <select value={UI_VERSION} onChange={() => {}} className="cursor-pointer appearance-none bg-transparent pr-12 outline-none">
        <option value={UI_VERSION} className={dark ? 'bg-[#1B1006] text-white' : 'bg-white text-black'}>
          v{UI_VERSION}
        </option>
      </select>
      <ChevronDown size={10} className="pointer-events-none absolute right-6" />
    </label>
  )
}
