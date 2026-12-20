import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import { findSession } from '../../lib/sessions'
import { FALLBACK_TONE, clock, rgb } from '../../v15/player'
import { CoverImage } from './CoverImage'
import { Scrubber } from './Scrubber'

/**
 * The player's seek bar (U336 / J441), shared by `PlayerPage` (v2–v14) and
 * `PlayerV15`: a 7px track filled with the warm gradient up to the playhead
 * and a 28px white knob to drag. A native `<input type="range">`, so it is a
 * slider to assistive tech, named "Seek", with "0:04 of 0:22" read as its
 * value.
 *
 * **Keyboard:** ← / ↓ move back and → / ↑ forward by `nudge` seconds (5 by
 * default, what both players pass); the input's own `step` is 0.01 s, which
 * is not a seek, so the component handles the arrows itself. Home / End and
 * Page Up / Down stay the browser's own (start, end, a larger step). Focus
 * shows a white ring 6px out, because it sits over a photograph.
 *
 * **Two surfaces, one component.** By default the track is 40% black, which
 * reads over the photograph the v2–v14 player sits on. Inside
 * `[data-v15-player]` (`index.css`) the track is 22% white instead, because
 * v15 puts it on a solid panel in the cover's dark tone where black would
 * vanish. The stories reproduce both wrappers exactly; nothing here restyles
 * the component.
 *
 * Laid out as the players do: a 7px strip, inset 14px either side (the
 * knob's radius) so the knob stays on the track at 0% and at the end, with
 * the 28px control centred over it. Duration is the real
 * `dolphins-frequency` clip (0:22), so 5 s is a visible step.
 */
const session = findSession('dolphins-frequency')!
const DURATION = session.seconds ?? 22

type Surface = 'photo' | 'v15'

function PlayerFrame({ surface, start }: { surface: Surface; start: number }) {
  const [elapsed, setElapsed] = useState(start)
  const seek = (seconds: number) => setElapsed(Math.max(0, Math.min(DURATION, seconds)))
  const shown = Math.min(elapsed, DURATION)

  const controls = (
    <div className="relative px-20 pt-32 pb-28 text-white">
      <div className="relative mx-14 h-7">
        <Scrubber
          className="absolute top-1/2 left-0 -translate-y-1/2"
          shown={shown}
          duration={DURATION}
          elapsed={elapsed}
          seek={seek}
          nudge={5}
          valueText={`${clock(shown)} of ${clock(DURATION)}`}
        />
      </div>
      <div className="mt-12 flex justify-between text-[12px] text-white/80 tabular-nums">
        <span>{clock(shown)}</span>
        {/* v2–v14 show the length; v15 counts down what is left. */}
        <span>{surface === 'v15' ? `-${clock(DURATION - shown)}` : clock(DURATION)}</span>
      </div>
    </div>
  )

  if (surface === 'v15') {
    return (
      <div data-v15-player="" className="w-[360px] overflow-hidden rounded-16" style={{ background: rgb(FALLBACK_TONE) }}>
        {controls}
      </div>
    )
  }
  return (
    <div className="relative w-[360px] overflow-hidden rounded-16 bg-black">
      <CoverImage photo={session.photo} gradient={session.gradient} width={720} height={320} scrim={false} className="absolute inset-0" />
      {controls}
    </div>
  )
}

const meta = {
  title: 'UI/Scrubber',
  component: PlayerFrame,
  tags: ['autodocs'],
  argTypes: {
    surface: {
      control: 'inline-radio',
      options: ['photo', 'v15'],
      description: '`photo`: the v2–v14 player over its cover (40% black track). `v15`: the solid dark panel (22% white track).',
    },
    start: { control: { type: 'range', min: 0, max: DURATION, step: 1 }, description: 'Playhead in seconds when the story mounts.' },
  },
  args: { surface: 'photo', start: 0 },
} satisfies Meta<typeof PlayerFrame>

export default meta
type Story = StoryObj<typeof meta>

/** 0:00 — nothing filled, knob on the left end, still inside the track. */
export const Start: Story = {}

/** Halfway — the gradient runs from #AE4B46 to #FFC500 up to the knob. */
export const Mid: Story = { args: { start: DURATION / 2 } }

/** The end — fully filled, knob on the right end, still inside the track. */
export const End: Story = { args: { start: DURATION } }

/** v15's dark panel (Espresso 950, the tone used when the cover cannot be read): the light track. */
export const V15Start: Story = { name: 'v15 · Start', args: { surface: 'v15', start: 0 } }

export const V15Mid: Story = { name: 'v15 · Mid', args: { surface: 'v15', start: DURATION / 2 } }

export const V15End: Story = { name: 'v15 · End', args: { surface: 'v15', start: DURATION } }

/** Both tracks next to each other, at mid, so the one difference is easy to see. */
export const BothSurfaces: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      <PlayerFrame surface="photo" start={DURATION / 2} />
      <PlayerFrame surface="v15" start={DURATION / 2} />
    </div>
  ),
}

/**
 * The arrow keys move 5 s and stop at the ends. Runs as this story's play
 * function (Interactions panel): focus, → twice (0:00 → 0:10), ← once
 * (0:05), ← twice more (held at 0:00), then → six times (held at 0:22).
 * Only the arrows the component handles are exercised: Home / End are the
 * browser's own, and synthetic key events do not trigger them.
 */
export const Keyboard: Story = {
  args: { start: 0 },
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole('slider', { name: 'Seek' })
    const at = () => Number((slider as HTMLInputElement).value)
    slider.focus()
    await expect(slider).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    await expect(at()).toBe(10)
    await expect(slider).toHaveAttribute('aria-valuetext', '0:10 of 0:22')
    await userEvent.keyboard('{ArrowLeft}')
    await expect(at()).toBe(5)
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    await expect(at()).toBe(0)
    await userEvent.keyboard('{ArrowRight>6/}')
    await expect(at()).toBe(DURATION)
    await expect(slider).toHaveAttribute('aria-valuetext', '0:22 of 0:22')
  },
}
