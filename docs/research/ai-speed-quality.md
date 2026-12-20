# AI speed and quality appendix (A32, O25)

The business owner's ask: a personal session generated in **30–60 seconds**,
at **"Spotify-level" quality**. This note is the reasoning behind
Admin → Integrations → AI speed and quality (staging, `RELEASES.aiSpeedQuality`).
The model is `src/admin/data/aiSpeedQuality.ts`, pinned by
`aiSpeedQuality.test.ts`. Every number on the page is read from that module.

Status: **modelled**. Nothing generates a session yet and no supplier API is
called. Latencies are either a vendor's own claim (cited below) or our
assumption, and are labelled so. Costs come from the Cost report's model
through the API Hub (`mediaCostWith`, a 10-minute chapter at the Balanced
personalisation), never a second price list.

## 1 · The pipeline per session

```
brief → script → voice ┐
brief → music ─────────┴→ mix ┐
brief → image ────────────────┴→ deliver        (video: off, audio-first)
```

| Step | What it does | Waits for |
| --- | --- | --- |
| Brief | Check-in → StateFlip chapter → AKPs → the one production prompt | — |
| Script | LLM writes ~1,300 words (~1,800 tokens) for 10 minutes | Brief |
| Voice | TTS in about eight chunks rendered in parallel | Script |
| Music | Cached bed (lookup) or a new generation | Brief |
| Image | Cover image | Brief |
| Mix | Ducking, fades, loudness to target, encode | Voice, Music |
| Deliver | Store, sign URL, push | Mix, Image |

Session time is the **critical path**, not the sum: music and image run beside
the script. P50 adds the medians along the critical path; P95 adds the medians
plus the root of the summed squared tails (steps treated as independent: an
approximation, stated on the page). The share of renders past 60 s uses a
normal spread with σ = (P95 − P50) ÷ 1.645.

## 2 · Result (computed)

| Configuration | Suppliers (API Hub tiers) | P50 | P95 | First audio P50 | Past 60 s | Cost / session |
| --- | --- | --- | --- | --- | --- | --- |
| **Fast (recommended)** | small LLM tier, low-latency TTS, cached licensed beds, fast image, no video; first segment streamed; 20% whole-session cache hits | 23.0 s | 33.7 s | 3.7 s | < 0.1% | $0.21 |
| Balanced | mid LLM tier, low-latency TTS, generated music with 60% bed cache hits, better image; 10% cache hits | 33.0 s | 50.5 s | 4.9 s | 0.5% | $0.41 |
| Premium, no cache | large LLM tier, expressive TTS, full music generation, top image; nothing cached | 57.0 s | 86.1 s | 57.0 s | 43% | $1.37 |

The critical path is the same in all three: brief → script → voice → mix →
deliver. **Script and voice are the budget.** Music matters only when it is
generated fresh with a slow model; with beds it leaves the path. The
recommended configuration is inside 30–60 s at P95 and the person hears audio
in under 6 s at P95 because the arrival segment is streamed. Premium without
cache misses the ceiling for roughly four renders in ten, so it needs either
caching or the fallback.

## 3 · Suppliers per step

The page lists every API Hub supplier per media, fastest first, with its cost
per 10-minute chapter. Vendor claims we found:

- **Low-latency TTS (ElevenLabs Flash):** about 75 ms model inference to first
  audio; the vendor says this is inference only and excludes network and
  application overhead. Our full-render figure (6 s P50 for 10 minutes in
  parallel chunks) is an assumption. Source: <https://elevenlabs.io/blog/meet-flash>,
  <https://elevenlabs.io/docs/eleven-api/concepts/latency>.
- **Generated music (Stable Audio 2.5):** the vendor claims tracks up to three
  minutes in under two seconds on an H100 (eight sampling steps); we found no
  independent benchmark, so we add queue and network (4 s P50, 10 s P95).
  Source: <https://stability.ai/news/stability-ai-introduces-stable-audio-25-the-first-audio-model-built-for-enterprise-sound-production-at-scale>.

Assumptions (to replace with measured timings): LLM throughput by tier (small
~150, mid ~80, large ~50 output tokens a second), the other TTS models, the
image models (4–15 s P50), the in-house brief, mix and deliver steps.

## 4 · Parallelisation and caching

1. **Pre-generated music beds** per phase × mood × tempo: music leaves the
   critical path.
2. **Stream the first segment**: write and voice the arrival segment first.
3. **Cache by AKP combination**: key renders by StateFlip chapter + AKP set +
   voice; a repeat listen costs nothing and starts at once.
4. **Parallel steps**: music and image from the brief; voice in chunks.
5. **Pre-render the next chapter** after each check-in, so most sittings wait
   for nothing.

## 5 · Quality bars ("Spotify-level")

- **Loudness:** integrated −16 LUFS ±1 (ITU-R BS.1770). Spotify normalises
  playback to −14 LUFS; spoken word sits a little under music so it is never
  pushed up. Source: <https://support.spotify.com/us/artists/article/loudness-normalization/>.
- **True peak:** ≤ −2 dBTP. Spotify's help pages advise −1 or −2 dBTP for lossy
  transcoding; we take the stricter one (same source).
- **Loudness range** 4–8 LU; **noise floor** below −60 dBFS in pauses (ours).
- **Sample rate / bitrate:** master 48 kHz / 24-bit; deliver AAC 256 kbps
  stereo, 160 kbps on cellular (ours; we did not find an official streaming
  bitrate statement in this search).
- **Mix:** music 12–18 dB under the voice while speaking, 2–3 s fades,
  50–70 BPM for calming chapters, no lyrics under the voice (ours).
- **Voice rubric:** naturalness (MOS-style 1–5, pass 4.2), pace 110–140 words a
  minute, prosody, pronunciation, consistency across chunks.
- **QA checklist** (eight checks, automatic except a 1-in-20 human spot-check).

## 6 · Fallback

If a session is not ready in 60 s, play the closest pre-made session (same
StateFlip phase, same voice) and keep the personal one for the next sitting. At
45 s prepare it; on a supplier error retry once on the next supplier for that
step, then fall back.

## 7 · Goal it moves

`AI_SPEED_QUALITY_GOAL` in `productGoals.ts`: primary **finishes their own
first session**, secondary **cost per StateFlip**. Done when 95% of pilot
sessions are ready within 60 s with first audio within 10 s, every render
passes the QA checklist, the voice scores ≥ 4.2, and first-session completion
reaches the goal's target.

## Limits

No supplier is integrated, so no latency here is measured. Vendor claims are
the vendors' own. The P95 combination assumes independent steps. Quality bars
marked "ours" are our proposal for the business owner to confirm.
