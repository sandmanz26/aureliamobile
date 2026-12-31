import { forwardRef } from 'react'
import type { IconWeight } from '@phosphor-icons/react'
import type { LucideIcon, LucideProps } from 'lucide-real'
import { useIconState, type IconSet } from './set'

const WEIGHT: Partial<Record<IconSet, IconWeight>> = {
  phosphor: 'regular',
  'phosphor-light': 'light',
  'phosphor-bold': 'bold',
  'phosphor-duotone': 'duotone',
  'phosphor-fill': 'fill',
}

/** A class that fills a Lucide outline (a gold star, a solid play) asks for the solid drawing in the other family. */
const FILLS = /(^|\s)fill-(?!none|transparent)/
const NO_FILL = /(^|\s)fill-(none|transparent)(?=\s|$)/g

/**
 * One Lucide icon, able to be drawn from another set (J550). With Lucide chosen it is the Lucide icon and nothing
 * else. Every icon in the app comes through here because Vite resolves 'lucide-react' to `./lucide.tsx`.
 */
export function swap(Lucide: LucideIcon, name: string): LucideIcon {
  const Swapped = forwardRef<SVGSVGElement, LucideProps>(function Swapped(props, ref) {
    const { set, phosphor } = useIconState()
    if (set === 'lucide') return <Lucide ref={ref} {...props} />
    if (set === 'lucide-light') return <Lucide ref={ref} strokeWidth={1.5} {...props} />
    const Other = phosphor?.[name]
    // Not loaded yet (or it failed): the Lucide drawing, so nothing is ever missing.
    if (!Other) return <Lucide ref={ref} {...props} />
    const { strokeWidth: _line, absoluteStrokeWidth: _abs, fill, size, className, ...rest } = props
    const solid = (fill && fill !== 'none') || (className && FILLS.test(className))
    return (
      <Other
        ref={ref}
        size={size ?? 24}
        weight={solid ? 'fill' : WEIGHT[set]}
        className={className?.replace(NO_FILL, '$1')}
        data-icon-set="phosphor"
        {...rest}
      />
    )
  })
  Swapped.displayName = name
  return Swapped as unknown as LucideIcon
}
