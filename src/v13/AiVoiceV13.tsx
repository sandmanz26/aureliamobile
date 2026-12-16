import { Pencil, ThumbsUp } from 'lucide-react'
import { useState } from 'react'
import { buildAiVoice, readVoiceFeedback, writeVoiceFeedback, type VoiceFeedback } from './aiVoice'
import type { WellnessOverviewModel } from './progressSessions'

/**
 * v13 Overview in Aurelia's voice (U274, J370): "What I noticed" with its
 * quiet source lines and a one-tap "Did I get that right?", then "What I'll
 * adjust next" in one sentence. Two blocks on the page; the feedback is kept
 * on this device and rewrites the first insight.
 */
export function AiVoiceV13({ model }: { model: WellnessOverviewModel }) {
  const state = model.demoState
  const [feedback, setFeedback] = useState<VoiceFeedback>(() => readVoiceFeedback(state))
  const [editing, setEditing] = useState(false)
  const voice = buildAiVoice(model, feedback)

  function answer(value: VoiceFeedback) {
    setFeedback(value)
    writeVoiceFeedback(state, value)
    setEditing(false)
  }

  return (
    <>
      <section aria-labelledby="v13-noticed" data-v13-noticed={state} className="rounded-[20px] border border-[#EDE5D9] bg-white p-16">
        <h3 id="v13-noticed" className="text-[13px] font-medium text-[#8A7560]">
          What I noticed
        </h3>
        <ul className="mt-8 flex flex-col gap-12">
          {voice.noticed.map((n) => (
            <li key={n.text}>
              <p className="text-[15px] leading-[22px] text-[#231910]">{n.text}</p>
              <p className="mt-2 text-[12px] text-[#9A8B7A]">{n.source}</p>
            </li>
          ))}
        </ul>

        <div className="mt-12 border-t border-[#EFE8DD] pt-10">
          {voice.confirm ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-8">
                <p className="text-[13px] text-[#5C4D3D]">{voice.confirm.question}</p>
                <div className="flex gap-6">
                  <button
                    type="button"
                    onClick={() => answer('yes')}
                    aria-label="Yes, that’s right"
                    data-v13-noticed-yes=""
                    className="u-press flex size-44 items-center justify-center rounded-full bg-[#FAF5EC] text-[#8A4B08]"
                  >
                    <ThumbsUp size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing((e) => !e)}
                    aria-expanded={editing}
                    aria-label="Not quite, correct it"
                    data-v13-noticed-edit=""
                    className={`u-press flex size-44 items-center justify-center rounded-full ${editing ? 'bg-[#331B04] text-white' : 'bg-[#FAF5EC] text-[#8A4B08]'}`}
                  >
                    <Pencil size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
              {editing && (
                <div className="mt-8 flex flex-col gap-6" role="group" aria-label="What’s closer?">
                  {voice.confirm.corrections.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => answer(c.id)}
                      className="u-press min-h-[44px] rounded-[14px] bg-[#FAF5EC] px-14 text-left text-[14px] text-[#231910]"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="flex flex-wrap items-center gap-x-8 text-[13px] text-[#5C4D3D]" data-v13-noticed-thanks="">
              {voice.thanks}
              <button
                type="button"
                onClick={() => answer(null)}
                className="u-press inline-flex min-h-[44px] items-center font-medium text-[#8A4B08] underline decoration-[#E9C98E] underline-offset-4"
              >
                Change
              </button>
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="v13-adjust" data-v13-adjust="" className="px-4">
        <h3 id="v13-adjust" className="text-[13px] font-medium text-[#8A7560]">
          What I’ll adjust next
        </h3>
        <p className="mt-6 text-[15px] leading-[22px] text-[#231910]">{voice.adjust}</p>
      </section>
    </>
  )
}
