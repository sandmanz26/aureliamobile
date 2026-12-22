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
| G10 | Slow network | People leave slow screens; 10 s is the attention limit (Nielsen, response times) | `waitBudgetS` exists, but the model has no latency to wait for | **Open** |
| G11 | Ignoring banners | Banner blindness (Benway & Lane 1998; NN/g 2018) | Partly: `readShare` reads a quarter of the words; banners are not told apart on the map | **Open** (needs banner elements marked on the map) |
| G12 | Going back to search for something | People navigate back or search when scent fails (NN/g) | Partly: back taps and wrong turns; the app has no search screen | **Open** (the ask bar is typing, which belongs to the chat) |
| G13 | Accessibility: text size, low vision | Many older users enlarge text (WCAG 2.1 1.4.4; the share is an assumption) | `textScale` 1.3 for 55+ in the files, unused: the map is read at 1.0 | **Open** (needs a map read at 1.3) |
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
