// Series B · Iteration 1: the data sources each persona has connected. ASSUMPTION: ours, read from each persona's
// written start and traits in ../../v4/personas.mjs; nobody was asked. Ids are the registry's
// (src/admin/data/sourceRegistry.ts). Only the sources personaSignals.ts can simulate are used: Apple Health,
// Health Connect, Garmin (wearable hubs), Todoist and Google Calendar. `consent` is per source; anything not listed is
// not connected. `syncGap` is a sync pattern we assume (readings dropped on those days).
export const SOURCES = {
  maya: { sources: ['todoist', 'google-calendar'], consent: { todoist: 'connected', 'google-calendar': 'connected' }, why: 'Product designer with “no wearable”; her mind races about work, so her task list and work calendar are what she would connect.' },
  tomas: { sources: ['apple-health', 'google-calendar'], consent: { 'apple-health': 'connected', 'google-calendar': 'connected' }, why: '“Apple Watch connected” in his traits, read through Apple Health; a sales manager’s calendar is his day.' },
  siti: { sources: ['google-calendar'], consent: { 'google-calendar': 'connected' }, why: 'No wearable; a part-time accountant who runs the family on a shared calendar (the kids’ bedtime block is on it).' },
  ken: { sources: [], consent: {}, why: 'Retired, prefers voice, the radio and long walks; nothing in his story says he owns a device to connect.' },
  lina: { sources: ['health-connect'], consent: { 'health-connect': 'connected' }, syncGap: 'shift-weeks', why: '“Oura ring” in her traits, into Health Connect on her phone; she only opens the app to sync on day-shift weeks, so night-shift weeks have no readings.' },
  arjun: { sources: ['apple-health'], consent: { 'apple-health': 'connected' }, why: 'Data lover who checks his Oura score every morning; the ring writes to Apple Health, which he connects.' },
  sofia: { sources: ['google-calendar'], consent: { 'google-calendar': 'paused' }, why: '“Wants control”, no wearable: she connected her school calendar, then paused it on day 1. Paused gives the brain nothing.' },
  budi: { sources: ['todoist', 'google-calendar'], consent: { todoist: 'connected', 'google-calendar': 'connected' }, why: 'Tech-native founder in a fundraise: lives in Todoist and a calendar full of investor calls.' },
  grace: { sources: [], consent: {}, why: 'Low energy and struggles to start things; connecting an app is one more thing to start, and no device is in her story.' },
  hana: { sources: ['google-calendar'], consent: { 'google-calendar': 'connected' }, why: 'Master’s student: her classes and library hours are in her university calendar; no wearable in her story.' },
}
