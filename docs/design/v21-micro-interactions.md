# Design v21: micro-interactions, and two fixes in v20

25 December 2026 · J510 / U392 · staging only (`RELEASES.uiV21`)

v21 is v20 with nothing new asked of the person. What is already on the screen answers a tap, moves for a reason, and is easier to read. The rule for every one: **a movement must tell the person something** (it was taken, it is going away, there is more, time is passing). Decoration was left out.

## Roast of v20

| # | What was weak | Seen where |
|---|---|---|
| R1 | A tap on a word, a time or a night changed colour and nothing else. On a phone it was easy to doubt it was taken. | After a chapter, the reminder, the morning question |
| R2 | The right-now sheet appeared at once, with no sign it could be put away, and Escape did nothing. | Today |
| R3 | Three minutes of practice showed a thin bar. Nothing on the screen helped the breath. | Right now |
| R4 | The week was four lines of text. A week is seven days; people look for the days. | Journey |
| R5 | An answered card stayed on Today all day, saying it had been answered. | The morning question |
| R6 | The reminder question pushed the ask field under the fold. | Today, after chapter 1 |
| R7 | On a short phone the words under "Rest well" were cut with a hard edge, so it did not look scrollable. | After a chapter, 375 × 667 |

## What changed

| # | Change | Answers | Version |
|---|---|---|---|
| M1 | A chosen answer settles with a small pop and a tick; the others step back to half strength. A soft tap can be felt on phones that allow it. | R1 | 21 |
| M2 | The bell rings once when the reminder question appears; the confirmation fades in. | R1 | 21 |
| M3 | The sheet slides up, has a handle, its options arrive one by one; Escape and a tap outside close it. | R2 | 21 (Escape also 20) |
| M4 | The three minutes have a light that breathes, in for four and out for six, inside a ring that fills. Each line fades into the next. | R3 | 21 |
| M5 | The week is seven days, lit one by one, today marked; the words stay under it. | R4 | 21 |
| M6 | An answered card folds away after a moment (at once after Skip). | R5 | 21 |
| M7 | The tab you land on lifts once. | R1 | 21 |
| F1 | The reminder question sits under the ask field and the right-now line. | R6 | 20 and 21 |
| F2 | A soft edge where the after screen can scroll. | R7 | 20 and 21 |

## Rules kept

- Every rule in `src/v21/v21.css` names version 21 (the two fixes name 20 and 21). A test holds that.
- With "reduce motion" set on the phone nothing moves; everything still works. A test holds that every animated class is in the reduce block.
- For someone whose health notes say asthma or breathing, or panic attacks, the light does not breathe: it stays still inside the ring. A pace on the screen is a breathing instruction, and those notes rule one out.
- No new sound, no new words asked, no new stored data.

## What was checked

- Built app, 402 × 874 with motion on: the five screens before (v20) and after (v21), no sideways scroll.
- 1440 and 1024 wide: Today and Journey in v21.
- v19 against the build before, phone and desktop, five screens each: only the commit id in the staging bar differs.
- Tests: `src/v21` (4), and the related folders.

## Weak points, said plainly

- No real person has used v21. Whether the tick and the fold feel right is our judgement.
- The breathing pace (four in, six out) is one pace for everyone.
- The sheet cannot be dragged down with a finger; it closes by a tap outside, the cross or Escape.
- Chromium only. Not tried in a real Safari; the soft edge uses a mask that Safari supports with its prefix, which is included.
