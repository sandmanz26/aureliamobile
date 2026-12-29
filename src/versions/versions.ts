import { BUILD } from '../lib/build'
import { readString, writeString } from '../lib/storage'
import { PLAYGROUND, playgroundUi } from '../playground/mode'
import { RELEASES } from './releases'
import { V8_FEATURES, featureLine } from './v8Features'
import { V12_VARIANTS } from './v12Variants'

/**
 * Design versions you can switch between on staging.
 *
 * Each version is a set of opt-in changes layered on the same code, keyed by
 * `data-ui-version` on <html>. Version 1 is the app exactly as it ships — no
 * attribute-scoped rule applies to it — so switching back is always a true
 * "before". Production opens on PRODUCTION_VERSION (2 since U020, 4 since
 * U052 — both on request); since U054 it has the picker too, and since U055
 * it offers only PRODUCTION_VERSIONS, numbered for production.
 *
 * To add a version: append an entry here, then scope its rules under
 * `:root[data-ui-version='N']` (see `src/styles/versions.css`). Versions are
 * cumulative: code checks `useUiVersion() >= N`, and v2's CSS applies to every
 * version above 1.
 */
export interface UiVersion {
  id: number
  /** Shown instead of the id where they differ (the v12 explorations: id 121 shows as 12.1). */
  label?: string
  name: string
  summary: string
  /** Grouped so the dialog reads as a summary, not a wall of bullets. */
  changes: { group: string; items: string[] }[]
  /**
   * Before/after screenshots for the "What changes" dialog (U247). `before`
   * is the previous version's screen; the dialog swaps in the screen of the
   * version you are switching from when one was captured (`CAPTURED`).
   */
  previews?: VersionPreview[]
}

export interface VersionPreview {
  /** Same key across versions, so a capture of another version can stand in as "before". */
  key: string
  screen: string
  before: string
  after: string
  caption: string
  /**
   * This screen's own changes, 2–4 short bullets (U250). When every preview of
   * a version has them, the dialog puts them beside each screenshot and drops
   * the grouped list under the carousel.
   */
  changes?: string[]
}

/**
 * Screens captured at 402px per version, in `public/versions/vN/<key>.webp`
 * (onboarding, create, progress, me). A new version ships its own captures.
 */
export const CAPTURED: Record<number, string[]> = {
  7: ['onboarding', 'create', 'progress', 'me'],
  8: ['onboarding', 'create', 'progress', 'me'],
  9: ['onboarding', 'create', 'progress', 'me'],
  10: ['onboarding', 'create', 'chat', 'player', 'settings', 'progress', 'me'],
  11: ['onboarding', 'create', 'player', 'settings', 'progress', 'upgrade'],
  121: ['create', 'player', 'progress'],
  122: ['create', 'player', 'progress'],
  123: ['create', 'player', 'progress'],
  124: ['create', 'player', 'progress'],
  13: ['create', 'library'],
}

/** True when every preview carries its own changes (U250: bullets beside each screenshot, no grouped list). */
export const hasPerScreenChanges = (previews: VersionPreview[] | undefined): boolean =>
  !!previews?.length && previews.every((p) => (p.changes?.length ?? 0) > 0)

const shot = (v: number, key: string) => `/versions/v${v}/${key}.webp`
/** The label a version is shown with: 12.1 for id 121, else its id. */
export const versionLabel = (v: Pick<UiVersion, 'id' | 'label'> | undefined, fallback?: number) => v?.label ?? String(v?.id ?? fallback ?? '')

/**
 * The previews as the dialog shows them: "before" is the version you are on
 * when it has a capture of that screen, otherwise the previous version's.
 */
export function resolvePreviews(previews: VersionPreview[] | undefined, fromUi: number): (VersionPreview & { beforeUi: number | null })[] {
  return (previews ?? []).map((p) =>
    CAPTURED[fromUi]?.includes(p.key) ? { ...p, before: shot(fromUi, p.key), beforeUi: fromUi } : { ...p, beforeUi: null },
  )
}

export const UI_VERSIONS: UiVersion[] = [
  {
    id: 1,
    name: 'Version 1',
    summary: 'The current app, as it ships.',
    changes: [{ group: 'Baseline', items: ['The screens and motion currently on staging, unchanged.'] }],
  },
  {
    id: 2,
    name: 'Version 2',
    summary: 'A livelier Aurelia: motion on every screen, smoother sheets, a player that follows you, a reordered Home, sharing and filtering — plus a tablet layout.',
    changes: [
      {
        group: 'Everywhere',
        items: [
          'Page changes slide in: forward from the right, back from the left, with a soft blur.',
          'Sections, cards and list rows fade up as you scroll to them; card photos settle in with a slow zoom.',
          'Buttons have a springier press, and a small lift on hover (desktop).',
          'Bottom sheets have a grab handle, follow your finger, and close when dragged down or flicked.',
          'Pull down at the top of a page to refresh it.',
          'A playing session follows you: its mini player floats over every screen except chat, with bottom buttons moved above it.',
          'Coin balances count up to their value.',
        ],
      },
      {
        group: 'Home',
        items: [
          'New order: Quick Start right under the Ask field; Ongoing Live Sessions moves down, above Recreate from Community.',
          'The Ask field types out example prompts while it waits.',
          'Live dots on the Live Sessions map pulse.',
          'Promo banner: the warm glows roam and brighten, and a soft light follows your cursor or finger.',
        ],
      },
      {
        group: 'Chat',
        items: [
          'New chat: a soft warm background drifts behind a breathing orb, and the greeting rises in.',
          'The “+” sheet gets a filter: All, Visual, Sound, Movement, Selected — with counts, a sliding highlight, and a live “N of M selected · ↑ up to X% expected” line.',
          'Voice input: the black button shows Pause / Play, because that is what it does.',
        ],
      },
      {
        group: 'Player',
        items: [
          'The details sheet works like Google Maps: it peeks with the title, stops halfway with the player still visible above it, and opens fully — drag it from anywhere, flick it, or tap it to open.',
          'Share opens a share sheet: WhatsApp, X, Facebook, Telegram, LinkedIn, Email, Copy link, and More for the phone’s own sheet.',
        ],
      },
      {
        group: 'Profile, Credits, Sign-in',
        items: [
          'Profile picture spins in like a coin and flips to a gold coin face when tapped or hovered.',
          'Total Credits counts up on the Credits screen.',
          'Sign-in: “Welcome to Aurelia.” is centred.',
        ],
      },
      {
        group: 'Tablet (640–1023px)',
        items: [
          'Home shows Live Sessions and Quick Start side by side; Sessions is two columns.',
          'Promo cards and the Explore hero are sized for the width; sign-in is a centred card.',
        ],
      },
      {
        group: 'Good to know',
        items: [
          'Switching back to v1 restores the app exactly as before.',
          'Review pins are kept per version, so v2 notes never show on v1.',
          'Anyone with “reduce motion” turned on sees none of the animation.',
        ],
      },
    ],
  },
  {
    id: 3,
    name: 'Version 3',
    summary: 'Everything in v2, plus a clearer way to change a session: a summary of what you will get before you apply, and every build kept in the chat.',
    changes: [
      {
        group: 'Chat',
        items: [
          'The “+” sheet becomes a list you can scan, with a summary at the bottom: which changes are picked, what they are expected to do, and the version it will build.',
          'Each Apply keeps its own result in the conversation — apply three times and you see three versions (v1.2, v1.3, v1.4), the newest playing, the older ones still there to go back to, like replies in an AI chat.',
        ],
      },
      {
        group: 'Good to know',
        items: ['Includes everything in Version 2.', 'Switching to v2 or v1 restores those exactly.'],
      },
    ],
  },
  {
    id: 4,
    name: 'Version 4',
    summary: 'Everything in v3, plus onboarding, a first session built from your own words with a reason to come back, and a simpler app: four tabs for the four core features.',
    changes: [
      {
        group: 'Onboarding',
        items: [
          'After your first sign-in or sign-up on a device: Welcome (how Aurelia works, in three steps) → your goal → how you feel today (optional) → how sessions should sound (pre-filled) → a summary you can edit.',
          'The goal becomes your first session’s objective; everything else becomes your first message to Aurelia, shown word for word before you send it.',
          'Every step has Skip, and Skip keeps what you answered. If you signed in to do something specific, the last step offers “Continue where I was”.',
          'Settings → Replay onboarding runs it again from the start.',
        ],
      },
      {
        group: 'First session and coming back',
        items: [
          'What you typed on Home fills in onboarding and becomes your first message; one button builds your first session, with changes for your goal.',
          'After listening: “How do you feel now?”, then “Chapter 2 is ready tomorrow” with a calendar reminder. Home leads with your next chapter.',
        ],
      },
      {
        group: 'Simpler',
        items: [
          'Four tabs at the bottom — Create, Discover, Progress, Me — instead of the menu.',
          'Create: ask, your next chapter, recent conversations, one community shelf. Discover: community, creators, live, challenge.',
          'Progress: your goals and data sources. Me: Library (created / played), Credits & plan, notifications, invite, settings, help.',
          'The coin balance only in Me (and where coins are earned). Insights is folded into Session details and Analysis.',
          'One list of changes in the chat: the proposals open the “+” sheet, already picked, one score each.',
        ],
      },
      {
        group: 'Good to know',
        items: [
          'Includes everything in Version 3.',
          'Answers are kept on this device only — there are no accounts yet, so a new browser asks again.',
          'To see it again on staging: Settings → Replay onboarding, or clear site data.',
        ],
      },
    ],
  },
  {
    id: 5,
    name: 'Version 5',
    summary: 'Everything in v4, reworked after the first three user interviews: progress in words instead of scores, the reason behind every suggestion, an optional journal, your wearable asked for up front, and a community about stories rather than rankings.',
    changes: [
      {
        group: 'Progress without the scoreboard',
        items: [
          'Progress shows how you have been feeling, in words, from your own check-ins — no percentages, no sample analytics.',
          'A short report every two weeks; the detail (each check-in and what drove it) is one tap away for those who want it.',
          'The player no longer shows analytics at all.',
        ],
      },
      {
        group: 'Tell me why, ask me less',
        items: [
          'Every suggested change has a Why: what it does and what it is based on (your goal, your words, your last check-in).',
          'After a check-in Aurelia says what it will change in the next chapter, so there is nothing to tune unless you want to.',
        ],
      },
      {
        group: 'Your data, asked for properly',
        items: [
          'Onboarding asks which wearable you use (Apple Watch, Whoop, Oura) and says exactly what it would read. Data sources start with only that one on.',
          'A journal: an optional line under each check-in, and notes from Progress on days without a session. Only you see it.',
        ],
      },
      {
        group: 'Community',
        items: [
          'Session cards describe what the session is like instead of percentage claims; tags lose the #.',
          'The challenge is a shared journey: who joined and what they made, no podium or ranking.',
          'Publishing says plainly what others can see and what stays private.',
          'Home for visitors says what Aurelia is in plain words, without the map that read as co-working locations.',
        ],
      },
      {
        group: 'Good to know',
        items: ['Includes everything in Version 4.', 'On production as Version 3, the default since 13 Nov 2026.'],
      },
    ],
  },
  // v6 (U178, J237): staging only (RELEASES.uiV6); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV6
    ? [
        {
          id: 6,
          name: 'Version 6',
          summary: 'Everything in v5, plus Data sources as one simple list you can connect from, and Progress that shows where you are on the way, read from Aurelia’s model.',
          changes: [
            {
              group: 'Data sources',
              items: [
                'One compact list: each app or device with its mark, its name, when it last synced, and a check (connected) or + (connect).',
                'Connect opens “Connect more accounts”: search, pick one or more, Next.',
                'Then “Apple Watch synced”: what was pulled in (sleep, heart rate, steps). These are example readings until Aurelia has a backend.',
                'How Aurelia will ask in a chat before it reads a source: Deny, Allow once or Always allow.',
              ],
            },
            {
              group: 'Progress',
              items: [
                'Your goals opens on one card: Chapter 3 of 42, your sleep score from 25 towards 85, a line with mood faces, solid for chapters done and dashed for what is projected.',
                'This stretch: score, uplift per chapter and check-ins, each with a small bar strip.',
                'Steps X, Y and Z with the chapter each is reached at; what moves first (mood, then habit, then skill); and what helped, with “+N others”.',
                'Every number comes from Aurelia’s model of the sleep StateFlip (the same 42 chapters the team sees). Before your first check-in it says “Example until your first check-ins”.',
                'Your check-ins in words stay underneath, as in v5.',
              ],
            },
            {
              group: 'Good to know',
              items: ['Includes everything in Version 5.', 'Staging only. Switching to v5 restores it exactly.'],
            },
          ],
        },
      ]
    : []),
  // v7 (U182, J241): v6 + the Coach Planner. Staging only (RELEASES.uiV7); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV7
    ? [
        {
          id: 7,
          name: 'Version 7',
          summary: 'Everything in v6, plus the Coach Planner: work on up to three changes at once, each with its own game plan from Aurelia’s model, re-planned after every daily check-in.',
          changes: [
            {
              group: 'Coach Planner (Progress → Plan)',
              items: [
                'Pick up to three needs to work on in parallel, from all 125.',
                'Each gets a Game Plan card: chapters, minutes and days, predicted by Aurelia’s model, and the next chapter to start.',
                'A two-week calendar shows which chapter lands on which day, one colour per plan.',
                'Daily check-in: how you feel (five faces), whether each session helped, and a note.',
                'After each check-in every plan re-plans: predicted vs actual on a small chart, and “Updated after your check-in”.',
              ],
            },
            {
              group: 'Good to know',
              items: ['Includes everything in Version 6.', 'Staging only. Switching to v6 restores it exactly.'],
            },
          ],
        },
      ]
    : []),
  // v8 (U222, J311): v7 + a card-based, simple consumer experience. Staging only (RELEASES.uiV8); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV8
    ? [
        {
          id: 8,
          name: 'Version 8',
          summary: 'Everything in v7, made simple: your progress as a story you tap through, what to do next as cards you swipe, and far fewer words.',
          previews: [
            { key: 'progress', screen: 'Progress', before: shot(7, 'progress'), after: shot(8, 'progress'), caption: 'Your journey leads as a story you tap through.' },
            { key: 'journey', screen: 'Your journey', before: '/admin/versions/v8/before-goals.webp', after: '/admin/versions/v8/after-story-1.webp', caption: 'Full-screen cards, one big number each.' },
            { key: 'plan', screen: 'Plan', before: '/admin/versions/v8/before-plan.webp', after: '/admin/versions/v8/after-plan.webp', caption: 'One headline and big numbers; details behind More.' },
          ],
          changes: [
            {
              group: 'Progress',
              items: [
                '“Your journey”: full-screen cards, one big number each. Tap or swipe to go on.',
                'What helped most is a card you flip. The last card shares your story.',
                'Recommended for you: swipe right to play or add, left to skip.',
              ],
            },
            {
              group: 'Fewer words',
              items: ['Plan and Data sources: one headline, big numbers, details behind More.'],
            },
            ...(RELEASES.proactiveChat
              ? [
                  {
                    group: 'Chat',
                    items: [
                      'Aurelia speaks first: what your connected sources noticed, with small charts and each source’s mark.',
                      'One calm sentence on what it means, then two or three things to play, each with why and how long.',
                      'Quick replies: Play the first one, Not now, Why? No sources yet: a gentle prompt to connect one. Example readings until there is a backend.',
                    ],
                  },
                ]
              : []),
            {
              group: 'Wired to MVP targets (uplifts are assumptions)',
              items: V8_FEATURES.map(featureLine),
            },
            {
              group: 'Good to know',
              items: ['Includes everything in Version 7.', 'Staging only. Switching to v7 restores it exactly.'],
            },
          ],
        },
      ]
    : []),
  // v9 (A93): v8 + simplicity. Staging only (RELEASES.uiV9); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV9
    ? [
        {
          id: 9,
          name: 'Version 9',
          summary: 'Everything in v8, made calmer: fewer words, fewer cards, one thing to do on each screen.',
          previews: [
            { key: 'onboarding', screen: 'Onboarding', before: shot(8, 'onboarding'), after: shot(9, 'onboarding'), caption: 'Three questions, less to read.', changes: ['Three questions', 'Less to read on each step', 'Larger type, more space'] },
            { key: 'create', screen: 'Create', before: shot(8, 'create'), after: shot(9, 'create'), caption: 'Recent and the community shelf, no coins.', changes: ['Recent and community shelf kept', 'No coins', 'Headline: How do you want to feel?'] },
            { key: 'progress', screen: 'Progress', before: shot(8, 'progress'), after: shot(9, 'progress'), caption: 'One view: your journey, then how your shifts are going.', changes: ['One view, your journey first', 'Your shifts as tiles, a ring each', 'One block per chapter; tap for detail', 'Plan and Data sources behind More'] },
            { key: 'me', screen: 'Me', before: shot(8, 'me'), after: shot(9, 'me'), caption: 'Shorter, with no coin balance.', changes: ['Shorter page', 'No coin balance'] },
            { key: 'discover', screen: 'Discover', before: '/admin/versions/v9/before-discover.webp', after: '/admin/versions/v9/after-discover.webp', caption: 'Stories and one shelf for you.', changes: ['Stories first', 'One shelf for you', 'Fewer sections'] },
            { key: 'chat', screen: 'Chat', before: '/admin/versions/v9/before-chat.webp', after: '/admin/versions/v9/after-chat.webp', caption: 'Fewer words in the conversation.', changes: ['Fewer words in the conversation', 'Share only from your journey story'] },
          ],
          changes: [
            {
              group: 'Simpler',
              items: [
                'Onboarding asks three questions.',
                'No coins anywhere.',
                'Progress is one view: your journey, then your shifts as tiles and one block per chapter (a weekly change, a forecast, what helped), with Plan and Data sources behind More.',
                'Create keeps Recent and the community shelf, as in v8.',
                'Discover shows stories and one shelf for you.',
                'Share only from your journey story.',
              ],
            },
            {
              group: 'Fewer words',
              items: ['Less copy on onboarding, Create, Discover, Me, chat and the player.', 'Larger type and more space on phones.'],
            },
            {
              group: 'Good to know',
              items: ['Includes everything in Version 8.', 'Staging only. Switching to v8 restores it exactly.'],
            },
          ],
        },
      ]
    : []),
  // v10 (U261, J350): v9 + the seven approved features on screen. Staging only (RELEASES.uiV10); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV10
    ? [
        {
          id: 10,
          name: 'Version 10',
          summary: 'Everything in v9, plus the seven approved features: a first chapter in three minutes, help when it is needed, a plan for every brief, a check-in that steers, your pace, and a monthly recap.',
          previews: [
            { key: 'onboarding', screen: 'Onboarding', before: shot(9, 'onboarding'), after: shot(10, 'onboarding'), caption: 'Three questions, then your first chapter.', changes: ['How are you, in a sentence?', 'Then strength and minutes', 'An honest wait, real timing', 'Ready-made chapter after 40 s'] },
            { key: 'create', screen: 'Create', before: shot(9, 'create'), after: shot(10, 'create'), caption: 'What you type gets a plan.', changes: ['Your words matched to a plan', 'First chapters in plain words', 'Next for you: one Start button'] },
            { key: 'chat', screen: 'Chat', before: '/versions/v10/before-chat.webp', after: shot(10, 'chat'), caption: 'Aurelia opens with a chapter from your plan.', changes: ['Opens with your plan’s chapter', 'Your plan under your message', 'Get help now, one tap'] },
            { key: 'player', screen: 'Check-in', before: '/versions/v10/before-player.webp', after: shot(10, 'player'), caption: 'One question before and after; one sentence back.', changes: ['Mood 0–10, before and after', 'One sentence on the next chapter', 'Counts as today’s check-in'] },
            { key: 'settings', screen: 'Settings', before: '/versions/v10/before-settings.webp', after: shot(10, 'settings'), caption: 'Your pace and one reminder a day.', changes: ['Standard, short track, carer, shift', 'One reminder, to your calendar', 'Optional health notes'] },
            { key: 'progress', screen: 'Progress', before: shot(9, 'progress'), after: shot(10, 'progress'), caption: 'Your month, in five cards.', changes: ['Your month as the story', 'Five cards, one to share', 'Example until you have a month'] },
            { key: 'me', screen: 'Me', before: shot(9, 'me'), after: shot(10, 'me'), caption: 'Get help now, always in reach.', changes: ['Get help now in Me', 'Helplines for your country'] },
          ],
          changes: [
            {
              group: 'New',
              items: [
                'A first chapter in three minutes: three questions, an honest wait, then play.',
                'A plan for every brief, in plain words, on Create and in chat.',
                'A check-in after each chapter that says what changes next.',
                'Your pace and one daily reminder in Settings; the monthly recap on Progress.',
                'Get help now in Me and chat; safety notes on a session when your health notes apply.',
              ],
            },
            {
              group: 'Good to know',
              items: ['Includes everything in Version 9.', 'Staging only. Switching to v9 restores it exactly.'],
            },
          ],
        },
      ]
    : []),
  // v11: v10 + the market-validation UX. Staging only (RELEASES.uiV11); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV11
    ? [
        {
          id: 11,
          name: 'Version 11',
          summary: 'Everything in v10, plus what brings people back and lets them see it working: your week without guilt, a way back after quiet days, the change after each chapter and why, Plus at the right moment, and safety that hears indirect words.',
          previews: [
            { key: 'create', screen: 'Create', before: shot(10, 'create'), after: shot(11, 'create'), caption: 'Your week, and a way back.', changes: ['Your week as seven dots', 'Chapter 4 of 42', 'Welcome back after quiet days'] },
            { key: 'player', screen: 'Check-in', before: shot(10, 'player'), after: shot(11, 'player'), caption: 'See what the chapter changed.', changes: ['Before and after, side by side', 'Why this change, in words', 'Get help now, always there'] },
            { key: 'upgrade', screen: 'Plus', before: '/versions/v11/before-upgrade.webp', after: shot(11, 'upgrade'), caption: 'Your plan compared, then seven days free.', changes: ['Free and Plus, by your plan', 'Annual chosen, its saving shown', 'Offered after three good chapters', 'A reminder before any charge'] },
            { key: 'settings', screen: 'Settings', before: shot(10, 'settings'), after: shot(11, 'settings'), caption: 'A reminder that learns your hour.', changes: ['Move it to your usual hour', 'Skip two, get three minutes'] },
            { key: 'progress', screen: 'Progress', before: shot(10, 'progress'), after: shot(11, 'progress'), caption: 'Your rhythm on top.', changes: ['Your week before the story', 'No streak to lose'] },
            { key: 'onboarding', screen: 'Safety', before: shot(10, 'onboarding'), after: shot(11, 'onboarding'), caption: 'Indirect words reach help too.', changes: ['“Better off without me” is heard', 'Offline and slow, said honestly'] },
          ],
          changes: [
            {
              group: 'New',
              items: [
                'Your week as seven dots and the chapter you are on, with no streak to lose.',
                'A three-minute way back after three quiet days.',
                'After each chapter: before and after, and why the next one changes.',
                'Plus offered after three chapters that helped, as a 7-day trial with its timeline.',
                'A reminder that moves to the hour you play; indirect crisis words reach help.',
              ],
            },
            {
              group: 'Good to know',
              items: ['Includes everything in Version 10.', 'Staging only. Switching to v10 restores it exactly.'],
            },
          ],
        },
      ]
    : []),
  // v12.1–12.4: four warmth explorations on top of v11, side by side (not cumulative with each other). Staging only (RELEASES.uiV12).
  ...(RELEASES.uiV12
    ? V12_VARIANTS.map((x) => ({
        id: x.id,
        label: x.label,
        name: `Version ${x.label}, ${x.name}`,
        summary: `Everything in v11, made warm: ${x.idea} A welcome by name, a soft close after each chapter, what helped you, gentle milestones, and Plus no longer in the minute after a chapter.`,
        previews: (['create', 'player', 'progress'] as const).map((key) => ({
          key: `${key}`,
          screen: key === 'create' ? 'Create' : key === 'player' ? 'Check-in' : 'Progress',
          before: shot(11, key),
          after: `/versions/v${x.id}/${key}.webp`,
          caption: x.captions[key],
          changes: x.changes[key],
        })),
        changes: [
          { group: 'New', items: [x.idea, 'A welcome by name and time, and “How are you arriving?”.', 'A soft close after each chapter, with tomorrow’s chapter.', 'What helped you, and gentle milestones, on Progress.', 'Plus is offered on Create, never right after a chapter.'] },
          { group: 'Good to know', items: ['Includes everything in Version 11.', 'One of four explorations; staging only.'] },
        ],
      }))
    : []),
  // v13: branched cleanly off v8 (not v9–v12). Staging only (RELEASES.uiV13).
  ...(RELEASES.uiV13
    ? [
        {
          id: 13,
          name: 'Version 13',
          summary:
            'Built on Version 8 (without v9–v12 changes): adds subtle Identity AKP hints in a fixed-height Home hero, real-time Live Sessions & Trusted Creators on Discover, Spotify-style track numbers in Library, and a simplified Progress page with a v1–v4 style switcher.',
          previews: [
            {
              key: 'create',
              screen: 'Create',
              before: shot(8, 'create'),
              after: shot(13, 'create'),
              caption: 'Version 8 with a one-line personal hint and a two-line headline that never move what is below.',
              changes: ['Branched cleanly from v8', 'Personal line clamped to one line; headline always two lines', 'No “Start from a feeling” photo shelf; the feeling chips stay'],
            },
            {
              key: 'library',
              screen: 'Library',
              before: '/versions/v13/before-library.webp',
              after: shot(13, 'library'),
              caption: 'Spotify-style track numbers with a live playing indicator.',
              changes: ['Track numbers on each row', 'Play indicator on active track', 'Same v8 Library cards'],
            },
            {
              key: 'me',
              screen: 'Me',
              before: '/versions/v13/before-me.webp',
              after: '/versions/v13/me.webp',
              caption: 'The v12 cover layout in Aurelia’s light tone: white surfaces and the gold gradient.',
              changes: ['Cover photo with your avatar on a gold ring', 'This month and Working on cards', 'Gold edit button'],
            },
            {
              key: 'home-recent',
              screen: 'Create · Recent',
              before: '/versions/v13/before-home-recent.webp',
              after: '/versions/v13/home-recent.webp',
              caption: 'Your own conversations: go back to one, or play what it made again.',
              changes: ['Labelled examples until your first conversation', 'Recreated sessions show the original’s cover and creator', 'Tap to go back to it, or play it again', 'See all opens the new Recent page'],
            },
            {
              key: 'recent-page',
              screen: 'Recent',
              before: '/versions/v13/before-home-recent.webp',
              after: '/versions/v13/recent-page.webp',
              caption: 'A page for every conversation, so nothing has to be explained twice.',
              changes: ['Grouped by day, with play on the ones that made something', 'Search anything you said', 'Edit removes a conversation, with Undo'],
            },
            {
              key: 'chat-summary',
              screen: 'Chat · Summary',
              before: '/versions/v13/before-chat-summary.webp',
              after: '/versions/v13/chat-summary.webp',
              caption: 'Every chat has a Summary: what you asked, what Aurelia made, how you felt, the journey and the next step.',
              changes: ['In the chat header and on each conversation in Recent', 'Honest lines when there is no check-in yet', 'Continue this chat, and Play when a session exists'],
            },
            {
              key: 'journey-week',
              screen: 'Progress · Journey',
              before: '/versions/v13/before-plan.webp',
              after: '/versions/v13/journey-week.webp',
              caption: 'Plan is now the week at the top of Journey: three tabs, not four.',
              changes: ['Each day says minutes or rest', 'Where is this going? opens three plain steps', 'Change it in a chat'],
            },
            {
              key: 'journey-popup',
              screen: 'Progress · Journey',
              before: '/versions/v13/before-journey.webp',
              after: '/versions/v13/journey-popup.webp',
              caption: 'Journeys open in a pop-up instead of unfolding in the list.',
              changes: ['Mood in plain words, chapters, what helped', 'Talk about this in chat, pre-filled', 'Same for When you tend to dip and Full trajectory'],
            },
            {
              key: 'discover',
              screen: 'Discover',
              before: '/versions/v13/before-discover-hero.webp',
              after: '/versions/v13/discover-hero.webp',
              caption: 'The hero card now plays the business owner’s film, with their image as the poster.',
              changes: ['Film plays inline on tap, with sound', 'Poster image until then', 'Same card size, radius and play button'],
            },
            {
              key: 'discover-chapter',
              screen: 'Discover',
              before: '/versions/v13/discover-hero.webp',
              after: '/versions/v13/discover-chapter.webp',
              caption: 'The hero takes turns: tonight’s chapter one day, the film the next.',
              changes: ['The same chapter Progress offers tonight', 'Begin opens it in one tap', 'It never swaps during the day'],
            },
            {
              key: 'session-detail',
              screen: 'Session details',
              before: '/versions/v13/session-detail.png',
              after: '/versions/v13/session-detail-simple.webp',
              caption: 'The date is a small tag beside the maker; the Details section is gone.',
              changes: ['Published date in words', 'Play and heart beside the counts', 'No publishing, version or lineage cards'],
            },
            {
              key: 'progress',
              screen: 'Progress',
              before: '/versions/v13/before-progress-overview.webp',
              after: '/versions/v13/overview-full.webp',
              caption: 'Your month, what Aurelia noticed, your numbers, then a place to ask.',
              changes: ['Three insights: when it works, what works, what gets in the way, each with one action', 'Your numbers moved here from Create', 'Ask about your progress closes the page'],
            },
          ],
          changes: [
            {
              group: 'Create & Home',
              items: [
                '“Your numbers” moved to Progress → Overview; Need someone now? and Explore other sessions still close the page.',
                'Subtle Identity AKP personalized heading hints when signed in (e.g. “Adam, your evening suggestions”).',
                'A fixed-height hero: the personal line is one line with an ellipsis and the headline is always two lines, signed in or out, so nothing below jumps (U273). The “Start from a feeling” photo shelf was removed; the feeling chips stay.',
                '“Recent” lists your last three conversations with Aurelia: tap to go back, or play what it made again. See all opens /recent: every conversation by day, with search, and Edit to remove one (with Undo).',
              ],
            },
            {
              group: 'Discover & Library',
              items: [
                'The hero alternates by day between the film and tonight’s chapter, with Begin.',
                'Session details is shorter: a date tag beside the maker, icons on Played and Recreated, no Details section for now.',
                'Real-time Ongoing Live Sessions & Trusted Creators preserved and polished under Discover.',
                'Spotify-style sequential track numbers on Library and Recent rows, switching to a play icon while playing.',
              ],
            },
            {
              group: 'Me',
              items: ['A cover photo with your avatar on a gold ring, this month’s chapters and minutes, and what you are working on, in white and Aurelia gold.'],
            },
            {
              group: 'Progress (v1–v4 switcher)',
              items: [
                'Simplified Journey, Plan, and Data sources tabs with an in-page v1–v4 switcher (Clarity, Sanctuary, Focus, Nocturne).',
                'Journey items (each journey, When you tend to dip, Full trajectory & check-ins) open a pop-up with the details and Talk about this in chat, instead of an accordion.',
                'Overview: the calm four-week picture, three insights with labelled evidence and one action each (set a reminder, play it, plan for a harder day), Your numbers, tonight, and Ask about your progress at the end.',
              ],
            },
            {
              group: 'Good to know',
              items: ['Branched directly from Version 8 — does not inherit v9–v12 changes.', 'Staging only. Switching to v8 restores it exactly.'],
            },
          ],
        },
      ]
    : []),
  ...(RELEASES.uiV14
    ? [
        {
          id: 14,
          name: 'Version 14',
          summary: 'Version 13 with a new Progress (one answer, one thing to do, three quiet rows) and one ask bar docked above the tabs on every menu.',
          previews: [
            {
              key: 'ask-create',
              screen: 'Create',
              before: '/versions/v14/before-ask-create.webp',
              after: '/versions/v14/ask-create.webp',
              caption: 'Scroll past the composer and it waits above the tabs.',
              changes: ['Appears once the composer scrolls away', 'Same bar on every menu', 'Gold mic to speak instead'],
            },
            {
              key: 'ask-progress',
              screen: 'Progress',
              before: '/versions/v14/before-ask-progress.webp',
              after: '/versions/v14/progress.webp',
              caption: 'Ask about your progress moved from the page to the bar.',
              changes: ['One way to ask, not two', 'Always in reach, never in the way'],
            },
            {
              key: 'ask-discover',
              screen: 'Discover',
              before: '/versions/v14/before-ask-discover.webp',
              after: '/versions/v14/ask-discover.webp',
              caption: 'On Discover it offers to find something for tonight.',
              changes: ['Words follow the menu', 'Search and filters stay as they were'],
            },
            {
              key: 'ask-me',
              screen: 'Me',
              before: '/versions/v14/before-ask-me.webp',
              after: '/versions/v14/ask-me.webp',
              caption: 'On Me, ask Aurelia anything.',
              changes: ['The last row stays clear of it', 'Hidden while typing or in a sheet'],
            },
            {
              key: 'ask-chat',
              screen: 'Chat',
              before: '/versions/v14/before-ask-progress.webp',
              after: '/versions/v14/ask-chat.webp',
              caption: 'The chat opens with the same words, ready to type.',
              changes: ['Knows which menu you asked from', 'The caret is already in the field'],
            },
            {
              key: 'progress',
              screen: 'Progress',
              before: '/versions/v13/overview-full.webp',
              after: '/versions/v14/progress.webp',
              caption: 'Everything on one page became one sentence, one line and one thing to do.',
              changes: ['One sentence over your four weeks', 'Tonight, with the reason for it', 'Ask, then three quiet rows', 'No tabs, no figures to measure up to'],
            },
            {
              key: 'progress-works',
              screen: 'Progress · What works for you',
              before: '/versions/v13/overview-full.webp',
              after: '/versions/v14/progress-works.webp',
              caption: 'The insights and your numbers, one tap away.',
              changes: ['A screen of its own, with a way back', 'Same insights and numbers as Version 13'],
            },
            {
              key: 'journey-intro',
              screen: 'Try the journey (prototype)',
              before: '/versions/v14/progress.webp',
              after: '/versions/v14/journey-intro.webp',
              caption: 'A labelled prototype of the whole journey, from a first open to the StateFlip.',
              changes: ['“Try the journey” on Create and Me', 'Says it is simulated, with no backend', 'Reset and exit at any time'],
            },
            {
              key: 'journey-coach',
              screen: 'Create · Aurelia speaks first',
              before: '/versions/v14/progress.webp',
              after: '/versions/v14/journey-coach.webp',
              caption: 'Each morning and evening, Aurelia’s message for that moment sits on Create and Progress.',
              changes: ['Coach card with Reply', 'The same moment opens the chat with quick replies', 'Skip time from the card'],
            },
            {
              key: 'journey-choice',
              screen: 'After chapter 1',
              before: '/versions/v14/progress.webp',
              after: '/versions/v14/journey-choice.webp',
              caption: 'Choices with set outcomes drive what happens next.',
              changes: ['Two to four choices per moment', 'What Aurelia does, one tap away', 'Back one step'],
            },
            {
              key: 'journey-milestone',
              screen: 'Milestone moment',
              before: '/versions/v14/progress.webp',
              after: '/versions/v14/journey-milestone.webp',
              caption: 'First calm night, three in a row, halfway, it feels easier, flipped, kept.',
              changes: ['A short, warm full-screen moment', 'Chapter counts from the AI brain’s plan'],
            },
          ],
          changes: [
            { group: 'Progress', items: ['One sentence, the line of your four weeks, and tonight ready to play with the reason for it.', 'What works for you, Your journeys and Data sources each open from a quiet row.'] },
            { group: 'Asking', items: ['One ask bar docked above the tabs on Create (once you scroll past the composer), Discover, Progress and Me, with words that fit each menu; it opens the chat with the same words.', 'Hidden while you type, while a sheet is open and in the chat itself.'] },
            { group: 'Journey prototype', items: ['Try the journey (Create, Me): a predefined scenario from a first open to the StateFlip and four weeks on, with choice pop-ups, Aurelia speaking first, milestone moments, time skips, a rough week, the route to care and a journey log. Simulated, no backend.'] },
            { group: 'Good to know', items: ['Apart from Progress, the ask bar and the journey prototype, this is Version 13.', 'Chosen from five concepts read by our simulated personas; not tested with real people.', 'Staging only.'] },
          ],
        },
      ]
    : []),
  // v15: v14 + guided journeys. Staging only (RELEASES.uiV15); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV15
    ? [
        {
          id: 15,
          name: 'Version 15',
          summary: 'Version 14 with guided journeys: a clear start to your first plan, five milestones with what your check-ins show, Aurelia reaching out at the right moments, Progress in Version 14’s look filled from your plan (and Others below), Data sources on Me, and the ask as one floating button.',
          previews: [
            {
              key: 'v15-create',
              screen: 'Create',
              before: '/versions/v14/ask-create.webp',
              after: '/versions/v15/create-start.webp',
              caption: 'Nothing started yet: the hero stays the one first thing, with a quiet way in under it.',
              changes: ['New here? Start with two questions', 'No demo name for someone new', 'Two questions, then chapter 1'],
            },
            {
              key: 'v15-kick-goal',
              screen: 'Start · 1 of 3',
              before: '/versions/v14/ask-create.webp',
              after: '/versions/v15/kick-goal.webp',
              caption: 'What would you most like to change? Four plain choices.',
              changes: ['One tap per answer', 'Something else goes to the chat'],
            },
            {
              key: 'v15-kick-plan',
              screen: 'Start · your plan',
              before: '/versions/v14/ask-create.webp',
              after: '/versions/v15/kick-plan.webp',
              caption: 'One plan, why, what it takes, and Begin.',
              changes: ['Minutes a night and weeks, from the plan', 'Five milestones on the way', 'Begin plays chapter 1'],
            },
            {
              key: 'v15-progress',
              screen: 'Progress',
              before: '/versions/v14/progress.webp',
              after: '/versions/v15/progress-path.webp',
              caption: 'Version 14’s Progress, filled from your plan: where you are, your own line, tonight’s chapter.',
              changes: ['One sentence for where you are', 'The next chapter in plain words', 'The next milestone; your path one tap behind it'],
            },
            {
              key: 'v15-moment',
              screen: 'Milestone',
              before: '/versions/v14/progress.webp',
              after: '/versions/v15/moment.webp',
              caption: 'A short, warm moment when a milestone is reached.',
              changes: ['What changed', 'One sentence from your check-ins', 'What is next'],
            },
            {
              key: 'v15-coach',
              screen: 'Create · coach',
              before: '/versions/v14/ask-create.webp',
              after: '/versions/v15/coach-missed.webp',
              caption: 'Aurelia reaches out at the right moment, without guilt.',
              changes: ['After a missed night: no catching up', 'Before tonight: why it matters', 'After a streak, or when it stalls'],
            },
            {
              key: 'v15-chat',
              screen: 'Chat',
              before: '/versions/v14/ask-chat.webp',
              after: '/versions/v15/chat-opener.webp',
              caption: 'The same moment as Aurelia’s first message in the chat.',
              changes: ['One action, two quick replies'],
            },
            {
              key: 'v15-player',
              screen: 'Player',
              before: '/versions/v14/player.webp',
              after: '/versions/v15/player.webp',
              caption: 'The player in the cover’s own colour, with the line being spoken and the time left.',
              changes: ['One Play/Pause, no skip buttons', 'Big time left, the Version 3 seek bar to drag', 'Paused: Finish, and × Discard'],
            },
            {
              key: 'v15-me-sources',
              screen: 'Me',
              before: '/versions/v14/ask-me.webp',
              after: '/versions/v15/me-sources.webp',
              caption: 'Data sources sits right under Sessions on Me.',
              changes: ['How many are connected', 'Opens Data sources; Back returns to Me'],
            },
            {
              key: 'v15-player-ask',
              screen: 'Player · ask',
              before: '/versions/v14/player.webp',
              after: '/versions/v15/player-ask.webp',
              caption: 'The sparkle flips up a small chat with this chapter as context.',
              changes: ['Context chip: chapter and length', 'Type or speak; it goes to the session’s chat'],
            },
            {
              key: 'v15-ask-fab',
              screen: 'Ask button',
              before: '/versions/v14/ask-discover.webp',
              after: '/versions/v15/ask-fab.webp',
              caption: 'The ask bar is now one floating button; a tap opens the field.',
              changes: ['Same words per menu, focused, with the mic', 'Send goes to the chat with what you typed', 'X, a tap outside or Escape closes it'],
            },
            {
              key: 'v15-others',
              screen: 'Progress · Others',
              before: '/versions/v14/progress.webp',
              after: '/versions/v15/progress-others.webp',
              caption: 'Progress in two parts: You, and Others (how your sessions helped other people).',
              changes: ['Plays, recreations and coins from your shared sessions', 'What people did with them, no ranks', 'Nothing shared yet: See Your Social Impact'],
            },
          ],
          changes: [
            { group: 'Start', items: ['Until a plan has begun, Create keeps its hero first and offers New here? Start with two questions under the composer: two questions, one plan in plain words with why and what it takes, and Begin plays chapter 1. Progress says Start your first plan.'] },
            { group: 'Milestones', items: ['Five milestones from the plan: First calm night, Three nights in a row, It feels easier, Halfway, Arrived. Progress and Create show the next one; Progress → Your path shows them all.', 'Each one reached gets a short moment with one sentence from your own check-ins (labelled Example on sample data).'] },
            { group: 'Player', items: ['The cover fills the top, fading into a panel in the cover’s own colour (darkened so text stays readable). One Play/Pause; the current line of the script over the fade; the time left large, the Version 3 seek bar (the warm fill and a knob to drag; arrow keys move five seconds), the title and the chapter. The sparkle opens a small chat with the chapter as context. Paused, Finish ends the chapter and opens the chat.'] },
            { group: 'Coaching', items: ['A card at the top of Create, a sentence on Progress, and the first message in the chat: after a missed night, before tonight’s chapter, after a few nights in a row, or when it stalls (one change from the plan).'] },
            { group: 'Progress', items: ['Progress opens on Version 14’s view, filled from your plan: one sentence for where you are, your own check-ins as the line, the next chapter in plain words on the dark card, the next milestone under it (your path one tap behind), and the quiet rows; at most one coaching line, when a change is worth trying. Below it, Others (plays, recreations and coins from the sessions you shared, and what people did with them, without ranks). Example figures; See Your Social Impact when nothing is shared. A session’s About → Social Impact stays that one session’s view and links here.'] },
            { group: 'Me', items: ['Data sources sits right under Sessions, with how many are connected; it opens Data sources, and Back returns to Me.'] },
            { group: 'Ask', items: ['The ask bar on Create (after the hero), Discover, Progress and Me is one floating sparkle button above the tab bar. A tap opens the same field with that menu’s words; Send opens the chat with what you typed already sent. It steps aside for the keyboard of another field, sheets and the feeling bar, rises above the floating player and the review pen.'] },
            { group: 'Good to know', items: ['Everything else is Version 14.', 'The Try the journey prototype is not offered in Version 15 (it has its own start).', 'Journey events are recorded in click insights (ids and numbers only) and shown in /__demo/insights.', 'Staging only. Not tested with real people.'] },
          ],
        },
      ]
    : []),
  // v16 (U371, J483): v15 + what the simulations found. Staging only (RELEASES.uiV16); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV16
    ? [
        {
          id: 16,
          name: 'Version 16',
          summary: 'Version 15 changed by what our simulations found: the first question right on Create, tonight’s chapter within thumb reach, Skip at the bottom, one health question with taps, larger tap targets and plainer labels.',
          previews: [
            {
              key: 'v16-create-new',
              screen: 'Create, nothing started',
              before: '/versions/v16/before-create-new.webp',
              after: '/versions/v16/create-new.webp',
              caption: 'Simulated people passed over the “New here?” pill as if it were a banner. The first question is now on the page.',
              changes: ['Four choices as a plain list', 'A tap answers question one', 'The feeling chips step aside'],
            },
            {
              key: 'v16-create-tonight',
              screen: 'Create, with a plan',
              before: '/versions/v16/before-create-tonight.webp',
              after: '/versions/v16/create-tonight.webp',
              caption: 'Play sat at the top, the hardest place for one thumb (89 hard reaches in the app run). It is now docked at the bottom.',
              changes: ['Play docked above the tabs', 'Shows the chapter number', 'The card keeps its words'],
            },
            {
              key: 'v16-welcome',
              screen: 'Welcome',
              before: '/versions/v16/before-welcome.webp',
              after: '/versions/v16/welcome.webp',
              caption: 'Skip was top right: 27 hard reaches and 13 slips. It is now under the main button.',
              changes: ['Skip for now at the bottom', '48px tall', 'The same on Start (Not now)'],
            },
            {
              key: 'v16-health',
              screen: 'Create, after chapter 1',
              before: '/versions/v16/before-health.webp',
              after: '/versions/v16/health.webp',
              caption: 'Asked in chat, three of twenty people never answered the health question. Here it is four taps, once.',
              changes: ['Tap what applies', 'None of these, or Rather not say', 'Kept as the health notes in Settings'],
            },
            {
              key: 'v16-sessions',
              screen: 'Sessions',
              before: '/versions/v16/before-sessions.webp',
              after: '/versions/v16/sessions.webp',
              caption: 'Small targets and one-word labels made people slip and hesitate.',
              changes: ['Made by me, Played by me', 'Chips 44px tall', 'Small buttons get a 44px hit area'],
            },
          ],
          changes: [
            { group: 'Create', items: ['Before a plan: the first question (Sleep better, Feel less stressed, Worry less, Lift a low mood) is a list on the page; a tap goes straight to the second question.', 'With a plan, on a phone: Play is docked above the tabs with the chapter number; it steps aside while you type.', 'After your first chapter: one card asks, with taps, if there is anything to work around. Asked once.'] },
            { group: 'Start and Welcome', items: ['Skip for now and Not now sit at the bottom on a phone.', 'The plan says what a chapter is: one short session you listen to.'] },
            { group: 'Everywhere on a phone', items: ['Chips are 44px tall; small round buttons keep their look and get a 44px hit area.', 'Sessions: Made by me and Played by me.'] },
            { group: 'Good to know', items: ['Every change comes from a simulation finding, listed in docs/design/v16-simulation-insights.md.', 'The findings are from simulated people, not real users.', 'Everything else is Version 15. Staging only.'] },
          ],
        },
      ]
    : []),
  // v17 (U372, J484): a free redesign after a UX audit. Staging only (RELEASES.uiV17); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV17
    ? [
        {
          id: 17,
          name: 'Version 17',
          summary: 'A free redesign after a UX audit, for someone who is tired, worried or low: the home is Tonight, a calm room with one warm light to tap; few, large, kind words; three tabs (Tonight, Journey, Me); help always in the same corner.',
          previews: [
            {
              key: 'v17-tonight',
              screen: 'Tonight, with a plan',
              before: '/versions/v17/before-plan.webp',
              after: '/versions/v17/plan.webp',
              caption: 'The audit: 18 actions and 116 words on the first screen, and the plan was one card among eight blocks. Now one sentence and one Play.',
              changes: ['One warm light that breathes: tap it to play', 'Where you are, in one sentence', 'Not up to it tonight? is offered'],
            },
            {
              key: 'v17-start',
              screen: 'Tonight, nothing started',
              before: '/versions/v17/before-new.webp',
              after: '/versions/v17/new.webp',
              caption: 'The first tab was named for a feature (Create). It is now the first question, in the person’s words.',
              changes: ['Four choices with an icon each', 'There is no wrong answer', 'Or say it in your own words'],
            },
            {
              key: 'v17-tabs',
              screen: 'Navigation',
              before: '/versions/v17/before-tabs.webp',
              after: '/versions/v17/tabs.webp',
              caption: 'Three tabs named for the person. The library is one link from Tonight; the floating ask button is gone.',
              changes: ['Tonight · Journey · Me', 'Your path as five lights', 'Tonight’s chapter is not repeated here'],
            },
            {
              key: 'v17-me',
              screen: 'Me',
              before: '/versions/v17/before-me.webp',
              after: '/versions/v17/me.webp',
              caption: 'The audit: a cover photo of a building, “0 chapters” beside a person on chapter 3, a credit balance with no meaning.',
              changes: ['Get help now comes first', 'What you are working on', 'No counts, no cover photo'],
            },
            {
              key: 'v17-player',
              screen: 'Player',
              before: '/versions/v17/before-player.webp',
              after: '/versions/v17/player.webp',
              caption: 'Used lying down, in the dark. So the room is dim and warm, with one light that breathes while the chapter plays.',
              changes: ['The light is Play and Pause', 'No photograph, a small clock', 'Paused: Finish and say how it felt'],
            },
            {
              key: 'v17-chat',
              screen: 'Chat',
              before: '/versions/v17/before-chat.webp',
              after: '/versions/v17/chat.webp',
              caption: 'The same room. Your own words sit in a soft bubble; Aurelia’s are a little larger.',
              changes: ['A soft bubble, not a bright one', 'Larger words from Aurelia', 'Quiet, round buttons'],
            },
          ],
          changes: [
            { group: 'Tonight (the home)', items: ['With a plan: a greeting for the hour, one sentence from Aurelia, and one warm light to tap. It breathes slowly (four seconds in, six out) and stands still when the phone asks for less motion.', 'Not up to it tonight? opens the chat with a gentler request already written.', 'Before a plan: What would you like to change? with four choices; a tap goes to the second question.', 'A field to ask Aurelia sits above the action. Need someone now? is at the top right.', 'Warm paper across the app, light and large type, gold only for the light and for progress. No counts, ranks or praise on the home.'] },
            { group: 'Journey', items: ['One sentence for how it has been, your own line, and your path as five lights: lit, next, still to come.', 'Tonight’s chapter is not repeated here, and the block about other people is gone.'] },
            { group: 'Me', items: ['Who you are and what you are working on. Get help now comes first; then Yours and Account.', 'No cover photo, no counts, no credit balance.'] },
            { group: 'Welcome and Start', items: ['One onboarding: Let’s begin goes straight to Tonight’s first question.', 'The same warm room and light, large headings.'] },
            { group: 'Player', items: ['The room at night: dim and warm, no photograph. One light is Play and Pause; it breathes while a chapter plays and rests when paused.', 'The clock is small on purpose. Paused: Finish and say how it felt, or Leave without finishing.'] },
            { group: 'Chat', items: ['The same warm room. Your words in a soft bubble, Aurelia’s a little larger, quiet round buttons, a calmer field to type in.'] },
            { group: 'Navigation', items: ['Three tabs: Tonight, Journey (was Progress) and Me.', 'Discover is the Library, one link from Tonight. No floating ask button.'] },
            { group: 'Good to know', items: ['The Library and the detail views behind Journey keep their Version 16 screens on the new paper; desktop keeps its sidebar.', 'From an expert UX audit (docs/design/v17-ux-audit.md), not from real users.', 'Everything else is Version 16. Staging only.'] },
          ],
        },
      ]
    : []),
  // v18 (U376, J489): built on v15 after an audit of v15 alone. Staging only (RELEASES.uiV18); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV18
    ? [
        {
          id: 18,
          name: 'Version 18',
          summary: 'Built on Version 15 after an audit of it: Aurelia as one living light. Motion that shows a state or answers a tap, gentle sound made in the browser (free, one switch), a minute of guided breathing, and the plan’s own moments (the plan, the check-in, the milestone) as things you do, not screens you read.',
          previews: [
            {
              key: 'v18-today',
              screen: 'Today, with a plan',
              before: '/versions/v18/before-today.webp',
              after: '/versions/v18/today.webp',
              caption: 'The audit of Version 15: the plan was one card at the top of a page 1,797px long. Now the page is what Aurelia says, one light to tap, and the plan as a road. 880px, one screen.',
              changes: ['One tap and it plays', 'The title answers how last time was', 'A shorter one, three minutes, always there'],
            },
            {
              key: 'v18-breathe',
              screen: 'One slow minute',
              before: '/versions/v18/before-today.webp',
              after: '/versions/v18/breathe.webp',
              caption: 'New. Version 15 talked about breathing but never did it with you. Six breaths, four seconds in and six out, led by the light and a soft tone.',
              changes: ['The sun grows and settles with the breath', 'Counted, never timed against you', 'That is enough stops it at once'],
            },
            {
              key: 'v18-new',
              screen: 'Today, nothing started',
              before: '/versions/v18/before-new.webp',
              after: '/versions/v18/new.webp',
              caption: 'Version 15 opened on a prompt box and a slogan. Now it opens on one question with four answers.',
              changes: ['Four choices, each warms under the finger', 'There is no wrong answer', 'Or say it in your own words'],
            },
            {
              key: 'v18-plan',
              screen: 'Your plan',
              before: '/versions/v18/before-plan.webp',
              after: '/versions/v18/plan.webp',
              caption: 'The same plan. In Version 15 it appeared as a list; here it is put together in front of you: five lights come on, one note each.',
              changes: ['What it takes, as three plain facts', 'Tap a light to read it', 'Your first practice, named'],
            },
            {
              key: 'v18-health',
              screen: 'One health question',
              before: '/versions/v18/before-plan.webp',
              after: '/versions/v18/health.webp',
              caption: 'New. Version 15 never asked. One question, once, and what they say rules practices out. Not answering means only practices that suit everyone.',
              changes: ['Asthma or heart: no paced breathing', 'Rather not say is allowed', 'It stays on this phone'],
            },
            {
              key: 'v18-player',
              screen: 'Player',
              before: '/versions/v18/before-player.webp',
              after: '/versions/v18/player.webp',
              caption: 'Listened to lying down, eyes mostly closed. Dusk instead of a photograph, a small clock, and one sun that is Play and Pause.',
              changes: ['A guided practice, as long as you chose', 'It ends by itself', 'Close it and carry on later'],
            },
            {
              key: 'v18-feel',
              screen: 'After a chapter',
              before: '/versions/v18/before-finish.webp',
              after: '/versions/v18/feel.webp',
              caption: 'In Version 15, Finish opened the chat with a typed sentence and an offer to apply changes. Now the chapter lands where it was played: one question, one scale.',
              changes: ['Nothing is chosen for you', 'The sun and a soft note answer each step', 'Rather not say tonight is allowed'],
            },
            {
              key: 'v18-after',
              screen: 'What the chapter did',
              before: '/versions/v18/before-finish.webp',
              after: '/versions/v18/after.webp',
              caption: 'New. What you said is answered, the stretch to the next light fills, and the last button is Rest well.',
              changes: ['A hard night is thanked, not graded', 'Help is offered after a heavy one', 'One button: Rest well'],
            },
            {
              key: 'v18-moment',
              screen: 'A milestone',
              before: '/versions/v18/before-moment.webp',
              after: '/versions/v18/moment.webp',
              caption: 'Version 15 used a bottom sheet with a tick, the same shape as any dialog. Now a light comes on: the screen warms, the sun blooms once, five soft notes.',
              changes: ['Warm, not loud: no confetti', 'What we noticed, from your check-ins', 'The next light, in one line'],
            },
            {
              key: 'v18-journey',
              screen: 'Journey',
              before: '/versions/v18/before-journey.webp',
              after: '/versions/v18/journey.webp',
              caption: 'The path was a checklist one tap away. Now it is a trail of five lights that draws itself as far as you have come.',
              changes: ['Tap a light to see what it showed', 'Your own line above it', 'Ask is a field, not a floating button'],
            },
          ],
          changes: [
            { group: 'Today (the home)', items: ['What Aurelia says answers how last time was: after two hard nights the next one is three minutes and says so.', 'One tap on the light and the chapter plays. Under it: which practice, how long. A shorter one is always there.', 'A chapter you slept through is asked about once, the next day.', 'The plan as a road: a dot for each chapter, a light at each milestone.'] },
            { group: 'Start', items: ['Three short questions: what to change, how many minutes, anything to work around. An answer lights up before the next one slides in.', 'The plan is put together in front of you: five lights come on, one note each.'] },
            { group: 'Player', items: ['A chapter is a guided practice, line by line, exactly as long as the minutes you chose. It ends by itself, fades out and asks how you feel. (Until 24 December it looped a 20-second recording and never ended.)', 'Eight practices from the AI brain, without breath holds, chosen by your plan and your health answer.', 'Pause, close, carry on later. The words can be read aloud by the phone’s own voice.', 'No answer for a while means asleep: the screen goes dark. The chapter counts, answered or not.'] },
            { group: 'Safety', items: ['What you type on Today, on Journey, in the player and in the chat is read for risk before anything answers. If it sounds like risk: help first, no session, and no chapter that day.', 'Numbers for the country your phone is set to; if that is not known, no country is named.', 'It does not catch everything, so Need someone now? is always in sight. Not yet reviewed by a clinician.'] },
            { group: 'Milestones and Journey', items: ['A milestone is a light coming on: the screen warms, the sun blooms once, five soft notes. No confetti, no score.', 'Journey: your line, and the path as a trail of five lights that draws itself as far as you have come.'] },
            { group: 'Sound and touch', items: ['Every sound is made in the browser from a few sine waves: no files, no licence, no cost, nothing sent anywhere.', 'A sound only answers your own tap. All notes share one scale, so none can clash. One switch turns sound and touch off.'] },
            { group: 'Navigation', items: ['Four tabs named for the person: Today, Library, Journey, Me. The place you are in is a warm pill that slides.'] },
            { group: 'Good to know', items: ['Built on Version 15: it does not carry Version 16’s or 17’s changes, except the 44px tap targets.', 'Library, Me, the chat and the views behind Journey keep their Version 15 screens. The floating ask button is gone: asking is a field on Today and Journey.', 'From an expert review of Version 15, not from user research (docs/design/v18-ux-audit.md).'] },
          ],
        },
      ]
    : []),
  // v19 (U388, J504): v18 plus the brain's own plan (brain v6), health notes that can be changed, and a StateFlip read from check-ins. Staging only (RELEASES.uiV19); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV19
    ? [
        {
          id: 19,
          name: 'Version 19',
          summary: 'Version 18, with the AI brain behind every night: 40 guided practices instead of 8, the same one a few nights running before it changes, short after hard nights. Health notes can be changed in Me. And the plan no longer ends by counting to 42: it reads from your own check-ins whether the state has changed.',
          previews: [
            {
              key: 'v19-today',
              screen: 'Today',
              before: '/versions/v19/before-today.webp',
              after: '/versions/v19/today.webp',
              caption: 'Version 18 named tonight’s practice. Version 19 also says why this one: a first easy one, the same as last time, one that left you lighter before, or a short one after heavy days.',
              changes: ['The brain picks the practice from what you played and answered', 'One line says why this one', 'The length is the script’s own, never stretched'],
            },
            {
              key: 'v19-health',
              screen: 'Start, the health question',
              before: '/versions/v19/before-health.webp',
              after: '/versions/v19/health.webp',
              caption: 'Version 18 asked about four things, in rows. Version 19 asks about eight, as chips, and says where to change the answer later.',
              changes: ['Eight notes instead of four', 'Walking, panic attacks, hearing and sight have their own lines in the practices', 'Change it any time in Me'],
            },
            {
              key: 'v19-after',
              screen: 'After a chapter',
              before: '/versions/v19/before-after.webp',
              after: '/versions/v19/after.webp',
              caption: 'Version 18 had no way to say a practice does not suit you. Version 19 has one quiet line; that kind then rests for seven chapters.',
              changes: ['“This one is not for me”', 'It rests, it is not deleted', 'Two heavy answers rest it too'],
            },
            {
              key: 'v19-journey',
              screen: 'Journey',
              before: '/versions/v19/before-journey.webp',
              after: '/versions/v19/journey.webp',
              caption: 'Version 18 counted chapters to 42. Version 19 reads the change from your own answers: which of three steps you are on, how many of the last seven chapters left you lighter, what works for you and what is resting.',
              changes: ['Three steps, not a countdown', 'Changed = five of your last seven chapters left you lighter', 'What works for you, by name'],
            },
            {
              key: 'v19-me',
              screen: 'Me',
              before: '/versions/v19/before-me.webp',
              after: '/versions/v19/me.webp',
              caption: 'In Version 18 the health answer could never be changed. Now it is a row in Me that says what is kept, and opens the same question.',
              changes: ['Health notes, in a row', 'The same question, any time', 'Rather not say takes you back to practices that are fine for everyone'],
            },
          ],
          changes: [
            { group: 'The plan for each night', items: ['The practice comes from the AI brain (brain v6): 40 guided practices across the four plans, in three steps, instead of 8 in a fixed rotation.', 'The same practice up to three nights running, then another kind: a practice needs a few tries before you can say if it suits you.', 'A practice that left you lighter twice comes back every third chapter. One that left you heavy twice rests for seven chapters.', 'After two heavy check-ins the next chapters are three minutes and ask nothing of you, and the plan does not move up a step.', 'A chapter is as long as its script can fill: three lines are never stretched to ten minutes.'] },
            { group: 'Health notes', items: ['Eight things to work around instead of four: walking, panic attacks, hearing and low vision are new.', 'The practices have their own lines for each note: hands instead of feet, something to hear instead of something to see.', 'They can be changed or taken back in Me. Until the question is answered you only get practices that are fine for everyone.'] },
            { group: 'Whether it has changed', items: ['Journey shows where the plan stands: step 1, 2 or 3, how many of your last seven chapters left you lighter, what works for you, what is resting.', '“This has changed” is said when five of your last seven chapters left you lighter, and not before the second step. It is never said for counting chapters.', 'After a chapter: “This one is not for me”. That kind rests for seven chapters.'] },
            { group: 'Library', items: ['The page is called Library on the phone too, like its tab.'] },
            { group: 'Good to know', items: ['Everything else is Version 18: the light, the sound, the player, the safety check before anything answers.', 'No AI runs in the app: the brain’s rules and scripts are a file in the app, and a test holds every pick equal to the brain’s own.', 'The sizes (three nights, seven chapters, five of seven) are ours, not from a study, and a clinician has not reviewed them (docs/design/v19-ux-audit.md).', 'The chat still names Version 18’s eight practices. The background sound is still a short loop.'] },
          ],
        },
      ]
    : []),
  // v20 (U391, J506): v19 plus what the evidence and other apps do well. Staging only (RELEASES.uiV20); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV20
    ? [
        {
          id: 20,
          name: 'Version 20',
          summary: 'Version 19, after a look at what other apps do and what the studies say keeps people: a reminder in one tap, something for right now, a word for the feeling, the night asked about in the morning, the week in words, and three nights in a week instead of three in a row.',
          previews: [
            {
              key: 'v20-today',
              screen: 'Today',
              before: '/versions/v20/before-today.webp',
              after: '/versions/v20/today.webp',
              caption: 'Version 19 offered tonight’s chapter or nothing. Version 20 adds one quiet line: something for right now, three minutes, inside your health notes.',
              changes: ['Something for right now, three minutes', 'The next light is three nights in a week, not in a row', 'In the morning after a sleep chapter: how was the night?'],
            },
            {
              key: 'v20-now',
              screen: 'Right now',
              before: '/versions/v20/before-today.webp',
              after: '/versions/v20/now.webp',
              caption: 'Three short helps that fit your plan. They are not chapters: nothing is counted, nothing is asked after.',
              changes: ['Cannot sleep, thoughts racing, tense, feeling low', 'From the brain’s own scripts', 'A breathing exercise is never offered against a health note'],
            },
            {
              key: 'v20-after',
              screen: 'After a chapter',
              before: '/versions/v20/before-after.webp',
              after: '/versions/v20/after.webp',
              caption: 'Version 19 kept a number from 1 to 5. Version 20 offers six words that fit your answer; one tap, or none.',
              changes: ['A word for the feeling', 'Only you see it', 'It shows up in your week'],
            },
            {
              key: 'v20-journey',
              screen: 'Journey',
              before: '/versions/v20/before-journey.webp',
              after: '/versions/v20/journey.webp',
              caption: 'Version 19 showed the whole plan. Version 20 adds this week, in words: chapters, nights, the words you chose, what left you lighter.',
              changes: ['This week, in four lines at most', 'A quiet week is said plainly', 'What helped is named only when it did twice'],
            },
            {
              key: 'v20-reminder',
              screen: 'The reminder',
              before: '/versions/v20/before-reminder.webp',
              after: '/versions/v20/reminder.webp',
              caption: 'Version 19 had no reminder in the journey. Version 20 asks once, after the first chapter: four times, one tap, a calendar file your phone keeps.',
              changes: ['Asked once, after chapter 1', 'Your phone’s own calendar rings: no account', 'Change it in Me'],
            },
          ],
          changes: [
            { group: 'Coming back', items: ['A reminder in one tap, asked once after the first chapter. It is a calendar file: your own phone rings, nothing is sent from a server. Change it in Me.', 'The second light is three nights in a week, not three in a row. A missed night takes nothing back and is never announced.'] },
            { group: 'Right now', items: ['One line on Today opens three short helps that fit your plan (cannot sleep, thoughts racing, tense, feeling low), three minutes each, line by line.', 'They come from the brain’s scripts and stay inside your health notes; before you answer the health question, only what is fine for everyone.', 'They are not chapters: nothing is counted and nothing is asked after.'] },
            { group: 'Being heard', items: ['After the scale, six words that fit your answer. One tap, or none.', 'In the morning after a sleep chapter: How was the night? Rough, Okay, Good.', 'Journey has This week, in words: chapters, nights, your words, and what left you lighter when it did so twice.'] },
            { group: 'Saying what it is', items: ['The plan says it once: this is practice, not treatment, and Need someone now? is on every screen.', 'The chat names the practice Today will play.'] },
            { group: 'Good to know', items: ['Everything else is Version 19.', 'From desk research and an expert review, not from user research: the sources are in docs/design/v20-research-and-roast.md.', 'No pets, points or streaks to break: in 79 trials, reminders and human support went with more engagement and gamification did not.', 'A clinician has not reviewed the words or the three-minute helps.'] },
          ],
        },
      ]
    : []),
  // v21 (U392, J510): v20 plus micro-interactions. Staging only (RELEASES.uiV21); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV21
    ? [
        {
          id: 21,
          name: 'Version 21',
          summary: 'Version 20, where every tap answers back: a chosen answer settles with a tick, the sheet slides up and can be flicked away, the three minutes breathe with you, and the week is seven days you can see.',
          previews: [
            { key: 'v21-now', screen: 'Right now', before: '/versions/v21/before-now.webp', after: '/versions/v21/now.webp', caption: 'Version 20 showed a thin bar. Version 21 gives the three minutes a light that breathes with you, inside a ring that fills.', changes: ['A light that breathes: in for four, out for six', 'A ring shows how far you are', 'Each line fades into the next'] },
            { key: 'v21-sheet', screen: 'The sheet', before: '/versions/v21/before-sheet.webp', after: '/versions/v21/sheet.webp', caption: 'The sheet slides up from the bottom, with a handle. Tap outside or press Escape and it goes.', changes: ['Slides up, options arrive one by one', 'A handle that says it can be put away', 'Escape closes it'] },
            { key: 'v21-after', screen: 'After a chapter', before: '/versions/v21/before-after.webp', after: '/versions/v21/after.webp', caption: 'The word you choose settles with a tick; the others step back.', changes: ['A tick on what you chose', 'The other words fade back', 'A soft edge where there is more to scroll'] },
            { key: 'v21-journey', screen: 'Journey', before: '/versions/v21/before-journey.webp', after: '/versions/v21/journey.webp', caption: 'Version 20 told the week in words. Version 21 also shows it: seven days, the ones you practised lit.', changes: ['Seven days, lit one by one', 'Today is marked', 'The words stay'] },
            { key: 'v21-today', screen: 'Today', before: '/versions/v21/before-today.webp', after: '/versions/v21/today.webp', caption: 'The reminder question now sits under the ask field, so the field stays in view. Once answered it folds away.', changes: ['Ask field stays in view', 'The bell rings once', 'An answered card folds away by itself'] },
          ],
          changes: [
            { group: 'Taps that answer', items: ['A chosen time, word or night settles with a small tick and a soft tap you can feel on phones that allow it.', 'What you did not choose steps back, so the choice is plain.'] },
            { group: 'Things that move for a reason', items: ['The right-now sheet slides up and its options arrive one by one.', 'The three minutes have a light that breathes in for four and out for six, inside a ring that fills.', 'A card that has been answered folds away after a moment.'] },
            { group: 'Easier to read', items: ['The week on Journey is seven days you can see, with the words under it.', 'On Today the ask field stays in view; the reminder question moved under it (also in Version 20).'] },
            { group: 'Good to know', items: ['If your phone is set to reduce motion, nothing moves; everything still works.', 'Everything else is Version 20.'] },
          ],
        },
      ]
    : []),
  // v22 (U398, J521): v21 plus what the blind comparison with design 8 showed. Staging only (RELEASES.uiV22); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV22
    ? [
        {
          id: 22,
          name: 'Version 22',
          summary: 'Version 21, with the next thing to do written on a button: on Today, on Journey and in the chat. Its four own colours are now part of the design system.',
          previews: [
            { key: 'v22-today', screen: 'Today', before: '/versions/v22/before-today.webp', after: '/versions/v22/today.webp', caption: 'Version 21 showed a light with an arrow and a word under it. Version 22 puts the words on a button: Play chapter 4.', changes: ['A button that names the chapter', 'The light still works as before'] },
            { key: 'v22-journey', screen: 'Journey', before: '/versions/v22/before-journey.webp', after: '/versions/v22/journey.webp', caption: 'Journey had nothing to press at the top. Version 22 offers tonight’s chapter there, when one is waiting.', changes: ['The next chapter can be started from Journey', 'Nothing is shown when nothing is owed today'] },
            { key: 'v22-chat', screen: 'Chat', before: '/versions/v22/before-chat.webp', after: '/versions/v22/chat.webp', caption: 'Seven answers looked the same. Version 22 gives the coach’s own next step one filled button; the answers stay as they were.', changes: ['One filled button for the next step', 'It is 52px tall, easy to tap'] },
          ],
          changes: [
            { group: 'The next thing to do', items: ['On Today the button says what it does: Play chapter 4, Carry on with chapter 4, or the coach’s own words.', 'Journey offers tonight’s chapter at the top when one is waiting, and nothing when nothing is owed.', 'In the chat the coach’s next step is the one filled button.', 'On a day when something you typed read as risk, the button is Talk to someone now, everywhere.'] },
            { group: 'Under the surface', items: ['The four colours of this look (the dark brown, the soft brown and two creams) are now named colours of the design system, used by Versions 18 to 22. Nothing looks different because of it.'] },
            { group: 'Good to know', items: ['Text sizes and spacing that are off the design system’s scale are not changed yet.', 'Everything else is Version 21.'] },
          ],
        },
      ]
    : []),
  // v23 (U399, J522): design 8 again, in its own style and design system, plus what was asked for by screenshot.
  // Standing rule (the product owner, 29 Dec 2026): the UI style and design system of v23 and v24 stay with design 8.
  // Staging only (RELEASES.uiV23); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV23
    ? [
        {
          id: 23,
          name: 'Version 23',
          summary: 'Version 8, in the same style, with the changes that were asked for: the film on Discover, a calm Progress with You and Others, the new player, a floating ask button, and Sessions and Data sources in Me.',
          previews: [
            { key: 'v23-progress', screen: 'Progress', before: '/versions/v23/before-progress.webp', after: '/versions/v23/progress.webp', caption: 'Version 8 opened on a story card and a deck, with Journey and Plan as tabs. Version 23 is one calm page: one sentence, your own line, the next chapter, then Others.', changes: ['One sentence over your own check-ins', 'Journey, the plan and Data sources one tap behind', 'Others: what your shared sessions did'] },
            { key: 'v23-discover', screen: 'Discover', before: '/versions/v23/before-discover.webp', after: '/versions/v23/discover.webp', caption: 'The hero card plays the film, with both eyes in view. A sparkle button opens the ask field on every menu.', changes: ['The film in the hero card', 'A floating ask button'] },
            { key: 'v23-player', screen: 'Player', before: '/versions/v23/before-player.webp', after: '/versions/v23/player.webp', caption: 'The cover fills the top and fades into its own colour. One Play, the line being spoken, the time left, and the same seek bar as before.', changes: ['The cover and its colour', 'The seek bar you can drag', 'Finish asks how you feel'] },
            { key: 'v23-me', screen: 'Me', before: '/versions/v23/before-me.webp', after: '/versions/v23/me.webp', caption: 'Library is called Sessions, and Data sources sits right under it.', changes: ['Sessions, not Library', 'Data sources under Sessions'] },
          ],
          changes: [
            { group: 'Progress', items: ['One calm page: a sentence in plain words over your own check-ins, and the next chapter.', 'Your journey and Data sources are one tap behind; the plan is inside the journey, not beside it.', 'Others: what the sessions you shared did for other people (example figures until sessions are shared for real).'] },
            { group: 'Playing a session', items: ['The new player: the cover, one Play, the line being spoken and the time left.', 'The seek bar from before, to drag.', 'Finish on your own chapter asks how you feel now.'] },
            { group: 'Everywhere', items: ['A sparkle button opens the ask field on Create, Discover, Progress and Me.', 'Discover opens with the film.', 'Library is called Sessions; Data sources sits under it in Me.', 'While Aurelia thinks: six petals at the pace of a slow breath.', 'The word "plan" where it said StateFlip.'] },
            { group: 'Good to know', items: ['The look is Version 8’s: the same colours, text sizes, cards and buttons.', 'Not here: the guided start, milestones and coach messages of Versions 15 to 22.'] },
          ],
        },
      ]
    : []),
  // v24 (U400, J523): v23 plus what the simulations and evaluations found, drawn in design 8's style.
  // Standing rule (the product owner, 29 Dec 2026): the UI style and design system of v23 and v24 stay with design 8.
  // Staging only (RELEASES.uiV24); not in PRODUCTION_VERSIONS.
  ...(RELEASES.uiV24
    ? [
        {
          id: 24,
          name: 'Version 24',
          summary: 'Version 23, in the same style, with what testing found: help comes first when your words sound heavy, Welcome ends on your first chapter, the chapter is a real practice that ends on time and is chosen around your health notes, and there is something short for right now.',
          previews: [
            { key: 'v24-welcome', screen: 'Welcome', before: '/versions/v24/before-welcome.webp', after: '/versions/v24/welcome.webp', caption: 'Welcome ends on your first chapter, not on an empty chat. Skip is at the bottom, where a thumb is.', changes: ['See my first chapter', 'Skip for now, at the bottom'] },
            { key: 'v24-create', screen: 'Create', before: '/versions/v24/before-create.webp', after: '/versions/v24/create.webp', caption: 'Play sits above the tabs, in thumb reach. Nothing floats over it.', changes: ['Play chapter N, docked', 'Something for right now', 'No invented rows or counts'] },
            { key: 'v24-now', screen: 'Right now', before: '/versions/v24/before-create.webp', after: '/versions/v24/now.webp', caption: 'Three minutes for this moment. It does not count as a chapter.', changes: ['Cannot sleep, thoughts racing, tense', 'Three minutes, line by line'] },
            { key: 'v24-progress', screen: 'Progress', before: '/versions/v24/before-progress.webp', after: '/versions/v24/progress.webp', caption: 'The next chapter names its practice, says why this one, and plays in one tap. A shorter one sits under it.', changes: ['Play chapter N, on a button', 'Shorter · 3 min', 'This week, in words', 'Need someone now?'] },
            { key: 'v24-chapter', screen: 'Your chapter', before: '/versions/v24/before-chapter.webp', after: '/versions/v24/chapter.webp', caption: 'Your own chapter is a guided practice with its own clock. It ends by itself and then asks how you feel.', changes: ['One line at a time', 'The time left', 'Stop and carry on later'] },
            { key: 'v24-after', screen: 'After a chapter', before: '/versions/v24/before-after.webp', after: '/versions/v24/after.webp', caption: 'After the check-in: a word for the feeling if you like, a reminder asked once, and once, anything to work around.', changes: ['A word, only if you like', 'A reminder, asked once', 'Health notes by tapping'] },
            { key: 'v24-me', screen: 'Me', before: '/versions/v24/before-me.webp', after: '/versions/v24/me.webp', caption: 'Health notes and the reminder can be changed here, and help is one tap away.', changes: ['Health notes', 'Reminder', 'Need someone now?'] },
          ],
          changes: [
            { group: 'Safety first', items: ['Whatever you type on Create, in the ask button, in the chat or in the line after a chapter is read first. If it sounds like you are at risk, help comes before anything else, and no chapter is offered that day.', 'Need someone now? is one tap away on Create, Progress and Me, and in the chat’s menu.', 'Health notes, by tapping: they only change which practices you are offered.'] },
            { group: 'Your chapter', items: ['Welcome ends on your first chapter.', 'A real practice, chosen for your goal and your health notes, with one line of why.', 'Play is in thumb reach on Create.', 'It ends by itself at the minutes shown, then asks how you feel.', 'A shorter one is always one tap away. One left half-way can be carried on.'] },
            { group: 'Between chapters', items: ['Something for right now: three minutes that do not count as a chapter.', 'A reminder, asked once after your first chapter. You can change it in Me.', 'A word for the feeling after a chapter, only if you like.', 'How was the night? the morning after, on the sleep plan.', 'This week, in words, from your own answers.'] },
            { group: 'Good to know', items: ['Nothing invented is shown as yours or as a fact: no sample rows, play counts or example figures.', 'The look is Version 8’s: the same colours, text sizes, cards and buttons.', 'Everything else is Version 23.'] },
          ],
        },
      ]
    : []),
]

const KEY = 'aurelia.ui.version'

/**
 * The design version a production visitor sees until they pick one.
 * v2 since U020; v4 since U052; **v5 since U075** (on request, 2026-11-13).
 */
export const PRODUCTION_VERSION = 5

export const IS_PRODUCTION = BUILD.environment === 'production'

/**
 * Production's own short list, numbered for production and mapped to the
 * staging version each one shows. `ui` is the staging id — what
 * `data-ui-version`, `useUiVersion()` and the stored choice hold.
 * U055: v1 = staging v4, v2 = staging v5. U075 (on request, 2026-11-13):
 * three versions, oldest first — v1 = staging v3, v2 = staging v4,
 * v3 = staging v5 (the default). A stored choice keeps its staging id, so a
 * browser that had picked the old "prod v2" (staging 5) is now on prod v3.
 * Change the mapping here; nothing else knows production's numbers.
 */
export const PRODUCTION_VERSIONS: (UiVersion & { ui: number })[] = [
  {
    id: 1,
    ui: 3,
    name: 'Version 1',
    summary: 'Aurelia before onboarding and the bottom tabs: the drawer menu, the chat with its change summary, and every build kept in the conversation.',
    changes: [{ group: 'Good to know', items: ['The earliest design still offered, kept to compare against.', 'Same as staging v3.'] }],
  },
  {
    id: 2,
    ui: 4,
    name: 'Version 2',
    summary: 'Onboarding, a first session built from your own words, a five-chapter journey, and four tabs at the bottom.',
    changes: [{ group: 'Good to know', items: ['Includes everything in Version 1.', 'Same as staging v4.'] }],
  },
  {
    id: 3,
    ui: 5,
    name: 'Version 3',
    summary:
      'Everything in v2, reworked after the first three user interviews: progress in words instead of scores, the reason behind every suggestion, an optional journal, your wearable asked for up front, and a community about stories rather than rankings.',
    changes: [
      ...(UI_VERSIONS.find((v) => v.id === 5)?.changes ?? []).filter((c) => c.group !== 'Good to know'),
      { group: 'Good to know', items: ['What everyone sees unless they switch.', 'Includes everything in Version 2.', 'Same as staging v5.'] },
    ],
  },
]

/** The versions this site offers, keyed by the staging id they apply. */
export const OFFERED_VERSIONS = IS_PRODUCTION ? PRODUCTION_VERSIONS : UI_VERSIONS.map((v) => ({ ...v, ui: v.id }))

/** The version a browser that never picked one sees: v1 on staging, PRODUCTION_VERSION on production. */
export const DEFAULT_VERSION = IS_PRODUCTION ? PRODUCTION_VERSION : 1

/** Set by the admin Simulation Board's phone frame (U294) so it renders one design version without touching storage. Null everywhere else. */
let forcedVersion: number | null = null
export function forceVersion(id: number | null) {
  forcedVersion = id
}

export function readVersion(): number {
  if (forcedVersion != null) return forcedVersion
  // Playground build (U288): the version is the page's ?ui=13|14, nothing else.
  if (PLAYGROUND) return playgroundUi()
  const raw = Number(readString(KEY))
  // Map temporary 131–134 ids back to single v13 cleanly.
  const n = raw >= 131 && raw <= 134 && OFFERED_VERSIONS.some((v) => v.ui === 13) ? 13 : raw
  return OFFERED_VERSIONS.some((v) => v.ui === n) ? n : DEFAULT_VERSION
}

export function applyVersion(id: number) {
  const root = document.documentElement
  if (id === 1) root.removeAttribute('data-ui-version')
  else root.setAttribute('data-ui-version', String(id))
}

export function storeVersion(id: number) {
  // Private mode: the switch still applies for this tab.
  writeString(KEY, String(id))
  applyVersion(id)
  window.dispatchEvent(new Event('aurelia:ui-version'))
}
