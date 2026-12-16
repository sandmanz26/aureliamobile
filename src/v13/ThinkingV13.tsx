import { RotatingStatus } from '../components/chat/RotatingStatus'

const LINES = ['Listening', 'Taking it in', 'Finding what helps']

/**
 * Aurelia thinking (U284). The business owner asked for something as good as
 * the mark that builds a track, but calm. Three bouncing dots say "someone is
 * typing"; this is six petals of light that open and close at the pace of a
 * slow breath, so waiting is already a little of the thing you came for.
 */
export function ThinkingV13() {
  return (
    <div role="status" aria-label="Aurelia is thinking" data-v13-thinking="" className="u-message mt-16 flex items-center gap-14">
      <span aria-hidden="true" className="u-bloom relative block size-44 shrink-0">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="u-bloom-petal" style={{ ['--turn' as string]: `${i * 60}deg` }} />
        ))}
      </span>
      <span aria-hidden="true" className="min-w-0 [&_p]:text-[14px]! [&_p]:leading-[20px]!">
        <RotatingStatus lines={LINES} intervalMs={1600} />
      </span>
    </div>
  )
}
