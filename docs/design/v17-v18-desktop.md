# Design v17 and v18 on a computer (J503, U384)

The product owner asked for a better desktop UI in the last two design versions, because the work so far was for the
phone, and the phone must not break. The last two are **v17 and v18**. Staging only; production does not offer either.

All of it is `src/styles/desktop.css` plus a few hooks in the markup and three small files in `src/desktop/`. Every
picture below is before on the left, after on the right, at 1440 × 900.

## What was wrong (measured at 1440 × 900, before)

| Screen | Finding |
| --- | --- |
| Today, Tonight, Start, player, Welcome | 32 to 38% of the width used: a phone column in an empty field. |
| Tonight (v17), with the health question | 1,099px tall: the play light sat at the bottom edge of the screen, its label cut off. |
| Start (v18) | The page scrolled 664px into nothing: the drifting glow hung below it. |
| Journey | The path sat under the trail, below the fold (1,385px tall in v18). |
| Your path, Session details, chat | Lines of 135, 131 and 109 characters. About 65 is comfortable. |
| Library | The film filled the screen; every shelf ran off the right edge with no hint that it scrolls. |
| Sessions, Session details | One button stretched about 960px wide. |
| Sidebar | v17 still said Create, Discover, Progress while its phone tabs say Tonight, Journey, Me. |
| Player | No keyboard: Space did nothing and Esc did not leave. |

## Before and now, per screen

| Screen | Now |
| --- | --- |
| Today / Tonight | Words, question and ask field on the left, the light on the right. In v18 the whole road runs along the bottom and is seen whole for the first time. |
| Before a plan | The question on the left, the four answers beside it. |
| Start | A card of up to 1,000px: the question left, the answers right. No empty scroll. |
| Player | Dusk fills the room, controls in the corners, larger words. Space plays and pauses, Esc leaves, one quiet line says so. |
| Check-in, after (v18) | The answers sit with the question instead of at the bottom edge. |
| Journey | How it went on the left, the path as a card beside it. |
| Your path | The five milestones side by side, read from left to right. |
| Library | A real grid of four, two rows a shelf, "See All" for the rest; the film is at most 400px tall; the page title says Library, like the sidebar. |
| Me (v17) | Two groups side by side. v18's Me keeps its order, wider. |
| Sessions, Settings, Session details | A grid that fits, 720px settings, lines of about 65 characters, buttons of normal width. |
| Chat | A 720px column with lines of about 65 characters; from 1,280px the plan stands beside it, with the next chapter one click away. That click is not offered on a day that began with something heavy (J498). |
| Everywhere | Sidebar names per version, a gold active state, hover on every row, a visible focus ring. |

![Today, v18](v17-v18-desktop/v18-today.webp)
![Tonight, v17](v17-v18-desktop/v17-tonight.webp)
![Start, v18](v17-v18-desktop/v18-start.webp)
![Check-in, v18](v17-v18-desktop/v18-check-in.webp)
![Journey, v18](v17-v18-desktop/v18-journey.webp)
![Library, v18](v17-v18-desktop/v18-library.webp)
![Chat, v18](v17-v18-desktop/v18-chat.webp)
![Me, v17](v17-v18-desktop/v17-me.webp)
![Sessions, v18](v17-v18-desktop/v18-sessions.webp)

Measured again at 1440 × 900: home uses 85% of the width (was 38%), Start 65% (33%), Journey 77% and fits one screen,
chat and Session details about 65 characters a line (109 and 131), Start no longer scrolls. No screen scrolls sideways
at 1,024, 1,280, 1,440 or 1,920.

## The phone did not change

`src/styles/desktop.test.ts` fails when a rule in `desktop.css` is outside a `min-width` query of at least 1,024px, or
does not name version 17 or 18. The plan beside the chat is not rendered below 1,280px (tested).

The same script photographed the build before and after (motion off, fixed clock, same commit id in the bar) and
ImageMagick counted the pixels that differ:

| Compared | Pictures | Pictures that differ |
| --- | --- | --- |
| 402px, v15, v17 and v18, every screen above | 67 | 0 (one chat picture differed by 22 pixels once, the blinking text cursor, and by 0 in three repeats) |
| 768px, v17 and v18 | 46 | 0 (one chat picture differed by 2 pixels once, and by 0 when repeated) |
| 1,440px, v15 and v16 (must stay as they were) | 42 | 0 (three differed by 19 to 52 pixels once, and by 0 when repeated) |

The first set of "before" pictures at 402px held two frames caught in the middle of a fade (24 and 101 pixels). The
same build photographed twice shows the same two differences, so they belong to the camera, not to this change; the
table uses the second set.

## Roast log

| Seen after building | Done |
| --- | --- |
| v17's health question lay on top of the headline | Both were sections in the same grid row; each has its own row now. |
| "Not up to it tonight?" was alone at the bottom edge | It follows the ask field. |
| Journey, Settings and Sessions had a header in another colour, a band across the page | One paper colour; the header melts into it. |
| An orange glow was cut off by that header | The glow is off on the desktop. |
| The Library grid showed 23, 12 and 8 cards: a page 5,700px tall | Two rows a shelf. |
| Search chips stretched into the grid | They are chips again. |
| v18's "Nothing to work around" was wider than its own button | The button takes the column. |
| Check-in: the scale was 300px below the question | Kept together. |
| Chat had two dark Play buttons | The one in the plan panel is an outline. |
| At 1,024px the Start card touched both edges | It keeps 32px on each side. |
| Start scrolled into empty glow | The sky is clipped to the page. |

## What is still weak

- **Nobody has used it.** This is an audit and a set of measurements, not a test with people.
- On 1,920px the home and Library stop at 1,160px and the rest is calm paper. That is a choice, but Me and Sessions
  leave the lower half of the screen empty.
- v17's Tonight with the health question is the fullest screen: six things on the left. It is gone once answered.
- Welcome is still the 520px card, and v17's help page is one plain column.
- The plan panel starts at 1,280px. Between 1,024 and 1,280 the chat has no plan beside it.
- The Library still shows invented play counts and "87k people" (audit F11), now larger. On the phone its title is
  still "Discover" while the tab says Library; changing that is a phone change, so it was left alone.
- The staging bar's own version picker shows no focus ring; it is not part of the app.
