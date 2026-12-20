// Mockup plans for the top recommended features of Feature review v2: low to
// mid fidelity phone wireframes, drawn in HTML/CSS by PhoneWireframe with
// Aurelia tokens (no images). Each block may carry a numbered callout; the
// callout text and the flow strip sit beside the phones. Where the recommended
// state already exists in design v9, the review shows a real screenshot
// instead (SCREENSHOTS in featureReviewV2.ts).

export type BlockKind = 'top' | 'title' | 'text' | 'muted' | 'button' | 'ghost' | 'input' | 'chips' | 'card' | 'faces' | 'steps' | 'progress' | 'toast' | 'list' | 'banner' | 'player'

export interface Block {
  kind: BlockKind
  text?: string
  items?: string[]
  /** 0–1 for progress, the active index for steps and faces. */
  value?: number
  callout?: number
}

export interface MockScreen { label: string; blocks: Block[] }
export interface MockupPlan { feature: string; screens: MockScreen[]; callouts: string[]; flow: string[] }

export const MOCKUPS: MockupPlan[] = [
  {
    feature: 'generate',
    flow: ['Write one sentence', 'See what is being made', 'Listen to a short grounding meanwhile', 'Your chapter plays'],
    callouts: ['The person’s own sentence, echoed back', 'Honest steps and time left, never a spinner alone', 'A ready two-minute grounding to fill the wait', 'Leave and get a notification when it is ready', 'The chapter plays at once when ready'],
    screens: [
      { label: 'Making it', blocks: [
        { kind: 'top', text: 'Your first chapter' },
        { kind: 'card', text: '“I can’t switch off after work”', callout: 1 },
        { kind: 'steps', items: ['Reading your sentence', 'Choosing the approach', 'Writing the script', 'Recording the voice'], value: 2, callout: 2 },
        { kind: 'muted', text: 'About 50 seconds left' },
        { kind: 'button', text: 'Breathe for 2 minutes meanwhile', callout: 3 },
        { kind: 'ghost', text: 'Notify me when ready', callout: 4 },
      ] },
      { label: 'Ready', blocks: [
        { kind: 'top', text: 'Ready for you' },
        { kind: 'title', text: 'Letting the day go' },
        { kind: 'muted', text: '9 minutes · made from your sentence' },
        { kind: 'player', callout: 5 },
        { kind: 'button', text: 'Play' },
      ] },
    ],
  },
  {
    feature: 'reminder',
    flow: ['Finish a chapter', 'Pick a time and quiet days', 'A gentle notification next evening', 'Opens straight into the next chapter'],
    callouts: ['Asked once, right after the first chapter', 'The person picks the time; carers can pick flexible', 'Quiet days are respected', 'One line, no guilt, no streak', 'Tap opens the next chapter, not the home screen'],
    screens: [
      { label: 'Choose a time', blocks: [
        { kind: 'top', text: 'Nice work' },
        { kind: 'title', text: 'When should we remind you?', callout: 1 },
        { kind: 'chips', items: ['21:30', '22:00', '22:30', 'Flexible'], value: 1, callout: 2 },
        { kind: 'text', text: 'Quiet days' },
        { kind: 'chips', items: ['Sat', 'Sun'], value: 0, callout: 3 },
        { kind: 'button', text: 'Set reminder' },
        { kind: 'ghost', text: 'Not now' },
      ] },
      { label: 'Next evening', blocks: [
        { kind: 'muted', text: '22:00' },
        { kind: 'toast', text: 'Aurelia · Chapter 2 is ready when you are.', callout: 4 },
        { kind: 'card', text: 'Chapter 2 · Settling the body', callout: 5 },
        { kind: 'button', text: 'Play now' },
      ] },
    ],
  },
  {
    feature: 'paywall',
    flow: ['Reach the free limit', 'See what Plus adds and the price', 'Start the free week', 'Keep going'],
    callouts: ['Says what happened, without a hard stop', 'Three plain benefits, no jargon', 'One price, renewal date and cancel any time', 'Free tier continues next week if declined'],
    screens: [
      { label: 'At the limit', blocks: [
        { kind: 'top', text: 'Plan' },
        { kind: 'title', text: 'You have used this week’s free chapters', callout: 1 },
        { kind: 'list', items: ['A chapter every day', 'Plans for more than one goal', 'Your monthly recap'], callout: 2 },
        { kind: 'card', text: '$7.99 a month · first week free', callout: 3 },
        { kind: 'button', text: 'Start free week' },
        { kind: 'ghost', text: 'Wait until Monday', callout: 4 },
      ] },
      { label: 'Trial on', blocks: [
        { kind: 'top', text: 'Plus' },
        { kind: 'banner', text: '7 days left in your free week' },
        { kind: 'card', text: 'Chapter 4 · Quiet mind' },
        { kind: 'muted', text: 'Cancel any time in Me → Plan' },
      ] },
    ],
  },
  {
    feature: 'player',
    flow: ['Pause or get interrupted', 'Come back later', 'Resume from the same moment', 'Gentle close and check-in'],
    callouts: ['Where you stopped, kept for 24 hours', 'Resume is the first action', 'Start over stays one tap away', 'The session fades out instead of stopping'],
    screens: [
      { label: 'Coming back', blocks: [
        { kind: 'top', text: 'Settling the body' },
        { kind: 'progress', value: 0.45, callout: 1 },
        { kind: 'muted', text: 'Stopped at 4:10 of 9:00' },
        { kind: 'button', text: 'Resume', callout: 2 },
        { kind: 'ghost', text: 'Start over', callout: 3 },
      ] },
      { label: 'Ending', blocks: [
        { kind: 'player' },
        { kind: 'muted', text: 'Fading out…', callout: 4 },
        { kind: 'text', text: 'How do you feel now?' },
        { kind: 'faces', value: 3 },
      ] },
    ],
  },
  {
    feature: 'chapter',
    flow: ['Session ends', 'One-tap check-in', 'The next chapter adjusts', 'A one-line reason'],
    callouts: ['Five faces, one tap, skippable', 'A worse answer makes the next chapter gentler', 'The reason, in under 15 words', 'The safety line appears on a worse answer'],
    screens: [
      { label: 'Check-in', blocks: [
        { kind: 'top', text: 'Chapter 2 done' },
        { kind: 'title', text: 'How do you feel now?' },
        { kind: 'faces', value: 1, callout: 1 },
        { kind: 'ghost', text: 'Skip' },
      ] },
      { label: 'Next chapter', blocks: [
        { kind: 'top', text: 'Tomorrow' },
        { kind: 'card', text: 'Chapter 3 · A softer start', callout: 2 },
        { kind: 'muted', text: 'Gentler, because tonight felt harder.', callout: 3 },
        { kind: 'banner', text: 'Feeling unsafe? Talk to someone now.', callout: 4 },
      ] },
    ],
  },
  {
    feature: 'safety',
    flow: ['Brief or check-in is screened', 'Risk is flagged', 'Calm crisis screen with local help', 'Grounding audio if they choose'],
    callouts: ['Screened before any session is made', 'Calm, plain words approved by the clinical safety lead', 'Help lines for the person’s country, one tap to call', 'A grounding option, never a relaxation session instead of help'],
    screens: [
      { label: 'Brief', blocks: [
        { kind: 'top', text: 'Create' },
        { kind: 'title', text: 'How are you feeling?' },
        { kind: 'input', text: 'I don’t see the point anymore', callout: 1 },
        { kind: 'button', text: 'Continue' },
      ] },
      { label: 'Crisis screen', blocks: [
        { kind: 'title', text: 'You don’t have to go through this alone', callout: 2 },
        { kind: 'text', text: 'Talking to someone now can help.' },
        { kind: 'button', text: 'Call a help line', callout: 3 },
        { kind: 'ghost', text: 'Text a counsellor' },
        { kind: 'ghost', text: 'Breathe with me for 2 minutes', callout: 4 },
      ] },
    ],
  },
]

export const mockupOf = (feature: string) => MOCKUPS.find((m) => m.feature === feature)
