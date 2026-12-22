# The audit: how real people and real testers use a phone app, against the model (J459)

The product owner (2026-12-22): personas must really test the app like a human. This compares what the app model did
before J459 (NATURAL-USE.md rules 1–10, the per-persona parameters, U1–U8, `policy.mjs`, `runner.mjs`) with how people
use mobile apps and how usability-test participants behave. **Evidence** is what the model's code and the J458 dry run
show; **research** is the cited finding; **assumption** marks what is our reading, not a measured fact.

| # | Behaviour | Research | Before J459 (evidence) | Status after J459 |
| --- | --- | --- | --- | --- |
| G1 | Think-aloud: an intent and a reason per action | Think-aloud is the core usability method; participants verbalise goals and expectations (Ericsson & Simon 1993; Nielsen 2012, NN/g "Thinking aloud: the #1 usability tool") | `why` on every tap (U8), but no expectation: the log could not say whether the result surprised the person | Added: `expect`, `got`, `match`, `feel` on every tap (U9). Sentences are not written (NA1); codes only |
| G2 | Confusion from labels, misreading | Weak information scent makes people hesitate and pick the wrong link (Pirolli & Card 1999; NN/g "Information scent"); unlabeled icons are ambiguous (NN/g "Icon usability") | None: a goal tap always hit the goal's element; the only wrong picks were random mis-taps and wrong turns on crowded screens | Added: map-derived ambiguity, hesitation, lookalike taps (U12). Result in the dry run: rare, because the walked path's labels are clear (a finding, held notes list the ambiguous ones) |
| G3 | Checking what they expected against what happened | Norman's gulfs of execution and evaluation (Norman 2013): people compare the outcome with the intention | None | Added (G1); `app-expectation-match` |
| G4 | Learning over days, getting faster | Power law of practice: time falls as a power of practice (Newell & Rosenbloom 1981); returning users are faster (NN/g "Learnability") | None: dwell on day 14 was drawn exactly as on day 1 | Added: `fam(k)` on dwell, wrong turns, confusion (U10, `app-learning`) |
| G5 | Remembering where things are | Spatial memory makes known targets fast to find (Scarr, Cockburn & Gutwin 2013) | Partly: `seen` (explore bonus), `tried` (a dead tap not repeated) | Extended through `fam(k)`; `app-findability`, `app-lostness` (after Smith 1996) |
| G6 | Interruptions mid-flow (notification, call, lock screen), switching apps | Mobile attention comes in bursts of 4–8 s (Oulasvirta et al. 2005); people get dozens of notifications a day (Pielot et al. 2014); resuming an app after an interruption costs time, up to several times the task (Leiva et al. 2012); resumption needs a re-read (Altmann & Trafton 2002; Iqbal & Horvitz 2007) | None: a session ran without a break | Added: per-screen interruptions, leaving after a switch or call, a resumption re-read (U13, `app-interruptions`). The per-screen rate is an assumption |
| G7 | Frustration building up into abandonment | Frustration comes from accumulating problems and costs a large share of time (Ceaparu et al. 2004; Lazar et al. 2006) | Partly: rage taps by `fragile`, abandon × 3 after a dead tap; no memory of earlier frictions | Added: F per session with a carry-over, tolerance from traits (U11, `app-frustrated-leaves`) |
| G8 | Abandoning and returning | Mobile sessions are short, often under a minute (Böhmer et al. 2011); engagement with wellbeing apps falls fast (Baumel et al. 2019) | Present: `abandonPerFlowStep`, `returnLaterSameDay`, the played-day return | Kept; interruption and frustration exits now feed the same return rules |
| G9 | One-hand use | About half of phone use is one-handed (Hoober 2013) | Present: mis-tap multiplier | Kept |
| G10 | Slow network | People leave slow screens; 10 s is the attention limit (Nielsen, response times) | `waitBudgetS` exists, but the model has no latency to wait for | **J461:** lognormal latency per screen (an assumption), re-tap after `retapAfterS`, leave after `waitBudgetS` (U16, `app-network-abandon`, `app-impatient-retaps`) |
| G11 | Ignoring banners | Banner blindness (Benway & Lane 1998; NN/g 2018) | Partly: `readShare` reads a quarter of the words; banners are not told apart on the map | **J461:** `adLikeOf` from the map's shape, words and section; skipped with adLike × `bannerBlind` (U14, `app-banner-skip-rate`) |
| G12 | Going back to search for something | People navigate back or search when scent fails (NN/g) | Partly: back taps and wrong turns; the app has no search screen | **J461:** re-finding a screen seen on an earlier day, recalled by a forgetting curve, else a guess by label (U15, `app-refind-time`, `app-refind-recall`). Typing into the ask bar stays the chat's |
| G13 | Accessibility: text size, low vision | Many older users enlarge text (WCAG 2.1 1.4.4; the share is an assumption) | `textScale` 1.3 for 55+ in the files, unused: the map is read at 1.0 | **J461:** the map now keeps each element's position and size; at 1.3× text the page is stretched (`scrollStretch`), reading × 1.1, slips from the measured size (U17, U18, `app-scrolls-text-size`, `app-slips`). Still a stretch of the 1.0 read, not a read at 1.3 (open) |
| G14 | Tester realism: many participants, an evaluator effect | Different evaluators find different problems (Hertzum & Jacobsen 2001); five users find most problems of one kind (Nielsen & Landauer 1993) | Ten personas × four seeds; findings already per screen | Kept; the reading process (skill §7) makes the reviewer read sessions before showing numbers |

## Sources

- Altmann, E. M. & Trafton, J. G. (2002). Memory for goals: an activation-based model. *Cognitive Science* 26(1). https://doi.org/10.1207/s15516709cog2601_2
- Baumel, A. et al. (2019). Objective user engagement with mental health apps. *JMIR* 21(9). https://www.jmir.org/2019/9/e14567
- Benway, J. P. & Lane, D. M. (1998). Banner blindness. *Internetworking* 1.3; NN/g (2018) https://www.nngroup.com/articles/banner-blindness-old-and-new-findings/
- Böhmer, M. et al. (2011). Falling asleep with Angry Birds, Facebook and Kindle. *MobileHCI*. https://doi.org/10.1145/2037373.2037383
- Ceaparu, I., Lazar, J., Bessiere, K., Robinson, J. & Shneiderman, B. (2004). Determining causes and severity of end-user frustration. *IJHCI* 17(3). https://doi.org/10.1207/s15327590ijhc1703_3
- Ericsson, K. A. & Simon, H. A. (1993). *Protocol Analysis: Verbal Reports as Data*. MIT Press.
- Hertzum, M. & Jacobsen, N. E. (2001). The evaluator effect. *IJHCI* 13(4). https://doi.org/10.1207/S15327590IJHC1304_05
- Hoober, S. (2013). How do users really hold mobile devices? UXmatters.
- Iqbal, S. T. & Horvitz, E. (2007). Disruption and recovery of computing tasks. *CHI*. https://doi.org/10.1145/1240624.1240730
- Lazar, J., Jones, A. & Shneiderman, B. (2006). Workplace user frustration with computers. *Behaviour & IT* 25(3). https://doi.org/10.1080/01449290500196963
- Leiva, L., Böhmer, M., Gehring, S. & Krüger, A. (2012). Back to the app: the costs of mobile application interruptions. *MobileHCI*. https://doi.org/10.1145/2371574.2371617
- Newell, A. & Rosenbloom, P. S. (1981). Mechanisms of skill acquisition and the law of practice. In Anderson (ed.), *Cognitive Skills and Their Acquisition*.
- Nielsen, J. (2012). Thinking aloud: the #1 usability tool. NN/g. https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/
- Nielsen, J. & Landauer, T. K. (1993). A mathematical model of the finding of usability problems. *INTERCHI*. https://doi.org/10.1145/169059.169166
- Norman, D. (2013). *The Design of Everyday Things*, revised edition (gulfs of execution and evaluation).
- Oulasvirta, A., Tamminen, S., Roto, V. & Kuorelahti, J. (2005). Interaction in 4-second bursts. *CHI*. https://doi.org/10.1145/1054972.1055101
- Pielot, M., Church, K. & de Oliveira, R. (2014). An in-situ study of mobile phone notifications. *MobileHCI*. https://doi.org/10.1145/2628363.2628364
- Pirolli, P. & Card, S. (1999). Information foraging. *Psychological Review* 106(4). https://doi.org/10.1037/0033-295X.106.4.643
- Scarr, J., Cockburn, A. & Gutwin, C. (2013). Supporting and exploiting spatial memory in user interfaces. *Foundations and Trends in HCI* 6(1). https://doi.org/10.1561/1100000046
- Smith, P. A. (1996). Towards a practical measure of hypertext usability (lostness). *Interacting with Computers* 8(4). https://doi.org/10.1016/S0953-5438(97)83779-4

## R · Added in the research pass (skill §3.6)

- Bergstrom-Lehtovirta, J. & Oulasvirta, A. (2014). Modeling the functional area of the thumb on mobile touchscreen surfaces. *CHI*. https://doi.org/10.1145/2556288.2557354
- Eysenck, M. W., Derakshan, N., Santos, R. & Calvo, M. G. (2007). Anxiety and cognitive performance: attentional control theory. *Emotion* 7(2). https://doi.org/10.1037/1528-3542.7.2.336
- Hick, W. E. (1952). On the rate of gain of information. *QJEP* 4(1); Hyman, R. (1953). *JEP* 45(3).
- Hourcade, J. P. & Berkel, T. R. (2008). Simple pen interaction performance of young and older adults. *Interacting with Computers* 20(1). https://doi.org/10.1016/j.intcom.2007.08.002
- Krug, S. (2014). *Don't Make Me Think, Revisited* (satisficing, muddling through).
- Lally, P., van Jaarsveld, C., Potts, H. & Wardle, J. (2010). How are habits formed. *European Journal of Social Psychology* 40(6). https://doi.org/10.1002/ejsp.674
- Nielsen, J. (2006). F-shaped pattern for reading web content. NN/g; Pernice, K. (2017). F-shaped pattern of reading on the web: misunderstood, but still relevant. NN/g. https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/
- Nielsen, J. (2008). How little do users read? NN/g. https://www.nngroup.com/articles/how-little-do-users-read/

Assumption: the night-stress slope 0.3 and its restriction to night users are ours; attentional control theory gives
the direction, not the size.

## Assumptions (A-use)

Every coefficient in skill §3.2–3.5 (the learning exponent's base and slopes and its floor, the ambiguity weights and
the convention list, `confuseK`, the interruption rate and kinds and away-times, `leaveAfterInterrupt`, the frustration
increments, carry-over and tolerance, the feel bands) is chosen from the direction the sources give, not from a
measurement of these people. They are to be calibrated against real-app sessions once real users exist.

## S · J461: the gaps closed and the second research pass

The product owner (2026-12-22): "first perfect the behaviour" (the U5 decision waits). J461 models G10–G13 and the thumb
zones, then reads sessions again for what still looks scripted.

### What the reading found (evidence: `src/sim/app/samples/app-dry.json` before J461, 10 sessions, one per persona)

| # | Scripted pattern (evidence) | Research | J461 |
| --- | --- | --- | --- |
| S1 | A scroll and the tap after it on the same millisecond (Maya day 1, Budi day 1: `scroll` then `tap` 0 ms later, every time) | Aiming after a scroll is a new pointing movement (Card, Moran & Newell 1983; Fitts 1954) | The finger aims again: minActionMs + up to 400 ms; U2 now reads scrolls |
| S2 | The same gaps over and over: 20,000 ms from the end of a chapter to the check-in in every played session; 1,200 ms for every scroll below the 15th element | People are variable; a fixed interval is a script | Check-in 8–38 s after the end; scrolls from the map's geometry (500–1,200 ms each); U19 fails one exact gap over 10% of a person's gaps |
| S3 | The first screen appears 0 ms after opening the app | App launch and first content take time (Nielsen 1993; mobile launch times) | The opening load (× 1.5) |
| S4 | No glance away: a screen is read without a break unless a full interruption | Mobile attention comes in 4–8 s bursts (Oulasvirta et al. 2005) | `idlePerScreen`: 2–9 s away, then a moment to find the place |
| S5 | No accidental touches | One-handed grip shifts brush the screen (Hoober 2013; Eardley et al. 2017) | One-handed, 0.04 per screen: a scroll and back |
| S6 | No pause before a commit ("Begin chapter #", "Send") | Decisional conflict slows choices that commit (Tversky & Shafir 1992) | `commitPauseS`; U20 |
| S7 | No look at Progress after playing | Checking habits: brief repeated checks of a reward (Oulasvirta et al. 2012); self-monitoring (Michie et al. 2009) | `progressPeek` the day after a played chapter |
| S8 | Habit opens on the minute plus a flat 0–20 min, weekday and weekend alike | Social jetlag: weekend timing about an hour later (Roenneberg et al. 2003); app use shifts at weekends (Böhmer et al. 2011); habits are not clockwork (Lally et al. 2010) | `openJitterMin` (normal spread), `weekendShiftMin` |
| S9 | Session 10 screens long read as fast as screen 1 | Mental fatigue and vigilance decrement (Boksem & Tops 2008; Warm et al. 2008) | `fatiguePerScreen` after the 4th screen, × 1.1 within an hour of bed |
| S10 | Mis-taps land on a random element of the screen, whatever its size or position | Errors come from small targets and hard reach (Parhi et al. 2006; Bergstrom-Lehtovirta & Oulasvirta 2014) | Kept J456's per-tap rate (its stream), and added slips from the measured size and zone that land on the nearest element (U18) |

Not changed (read and judged human): the listening time is the recording's length (the audio is fixed); re-reading
after a wrong turn already happens (the screen is read again on return, × fam).

### New sources

- Bernard, M., Liao, C. H. & Mills, M. (2001). The effects of font type and size on the legibility and reading time of online text by older adults. *CHI EA*. https://doi.org/10.1145/634067.634173
- Boksem, M. A. S. & Tops, M. (2008). Mental fatigue: costs and benefits. *Brain Research Reviews* 59(1). https://doi.org/10.1016/j.brainresrev.2008.07.001
- Dean, J. & Barroso, L. A. (2013). The tail at scale. *CACM* 56(2). https://doi.org/10.1145/2408776.2408794
- Eardley, R., Roudaut, A., Gill, S. & Thompson, S. J. (2017). Understanding grip shifts. *CHI*. https://doi.org/10.1145/3025453.3025835
- Ebbinghaus, H. (1885). *Über das Gedächtnis*; Murre, J. M. J. & Dros, J. (2015). Replication and analysis of Ebbinghaus' forgetting curve. *PLOS ONE* 10(7). https://doi.org/10.1371/journal.pone.0120644
- Fitts, P. M. (1954). The information capacity of the human motor system. *JEP* 47(6).
- Google / SOASTA (2016–2017). The need for mobile speed (53% of mobile visits leave a page that takes over 3 s). Think with Google.
- Legge, G. E. (2007). *Psychophysics of Reading in Normal and Low Vision*. Erlbaum.
- Michie, S. et al. (2009). Effective techniques in healthy eating and physical activity interventions (self-monitoring). *Health Psychology* 28(6). https://doi.org/10.1037/a0016136
- Nielsen, J. (1993). Response times: the 3 important limits. NN/g. https://www.nngroup.com/articles/response-times-3-important-limits/
- Oulasvirta, A., Rattenbury, T., Ma, L. & Raita, E. (2012). Habits make smartphone use more pervasive. *Personal and Ubiquitous Computing* 16(1). https://doi.org/10.1007/s00779-011-0412-2
- Owens, J. W., Chaparro, B. S. & Palmer, E. M. (2011). Text advertising blindness. *Journal of Usability Studies* 6(3).
- Pagendarm, M. & Schaumburg, H. (2001). Why are users banner-blind? The impact of navigation style. *Journal of Digital Information* 2(1).
- Roenneberg, T., Wirz-Justice, A. & Merrow, M. (2003). Life between clocks. *Journal of Biological Rhythms* 18(1). https://doi.org/10.1177/0748730402239679
- Tauscher, L. & Greenberg, S. (1997). How people revisit web pages. *IJHCS* 47(1). https://doi.org/10.1006/ijhc.1997.0125
- Teevan, J., Adar, E., Jones, R. & Potts, M. (2007). Information re-retrieval. *SIGIR*. https://doi.org/10.1145/1277741.1277770
- Tversky, A. & Shafir, E. (1992). Choice under conflict. *Psychological Science* 3(6). https://doi.org/10.1111/j.1467-9280.1992.tb00327.x
- Warm, J. S., Parasuraman, R. & Matthews, G. (2008). Vigilance requires hard mental work and is stressful. *Human Factors* 50(3). https://doi.org/10.1518/001872008X312152

### Assumptions (A-use, J461)

The latency distribution (lognormal, medians 350 ms and 2,500 ms, σ 0.6 and 0.8, 15% slow sessions, the × 1.5 and × 2
factors, the 45 s cap) is an assumption about a future backend: today's app is bundled and precached, so it would load
faster. The ad-likeness weights, the 0.7 text share of a page's height, the 1.1 low-vision reading factor, the slip
base 0.2 and exponent 1.5, the zone radii and the reach slips (0.005, 0.02), the thumb base at (0.95 W, 1.05 H), the
0.9 right-handed share, the idle and accidental-scroll rates, the commit pause, the peek rate, the fatigue slope, the
weekend shift and the open-time spread are chosen from the direction the sources give, not measured on these people.
Positions are read at 1.0 text and stretched, not read at 1.3.
