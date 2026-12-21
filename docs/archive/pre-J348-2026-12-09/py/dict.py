import sys
p = sys.argv[1] + '/src/admin/pages/DictionaryPage.tsx'
s = open(p).read()
old_bb = s[s.index("      { key: 'akp', icon: Blocks"):s.index("      { key: 'chapter', icon: Headphones")]
s = s.replace(old_bb, "      { key: 'akp', icon: Blocks, example: 'One breathing pattern, one calm voice, one piece of music, one picture.', where: { to: '/admin/akps', label: 'AKPs' } },\n")
s = s.replace("""  {
    title: 'Measuring progress',""", """  {
    title: 'How AKP 3.0 is organised',
    intro: 'The path every AKP sits on, and the labels AKP 3.0 gives it.',
    icon: Network,
    words: [
      { key: 'akp-function', icon: Network, example: 'Wellness makes media for the product; Brand makes it for marketing.', where: { to: AKP3_PATH, label: 'AKP 3.0' } },
      { key: 'akp-dimension', icon: GitBranch, example: 'Script, Voice, Music, Image and Video are dimensions of Wellness.', where: { to: AKP3_PATH, label: 'AKP 3.0' } },
      { key: 'akp-layer', icon: Layers, example: '“Longer out-breath” is a Method; “Fall asleep easily” is an Outcome.', where: { to: AKP3_PATH, label: 'AKP 3.0' } },
      { key: 'sub-branch', icon: GitBranch, example: 'Business → Pricing → BD07, or Wellness → Script → breathing.', where: { to: AKP3_PATH, label: 'AKP 3.0' } },
      { key: 'phase', icon: Milestone, example: 'Chapters 1–3 are the Mood phase; later chapters build a Habit.', where: { to: '/admin/session-builder', label: 'How a session is built' } },
      { key: 'universal-id', icon: Search, example: 'WL-MET-PAM-012: Wellness, Method, its group, number 12.', where: { to: AKP3_PATH, label: 'AKP 3.0' } },
      { key: 'tier', icon: Gauge, example: '1,549 core, 1,415 extended and 1,094 dormant AKPs.', where: { to: AKP3_PATH, label: 'AKP 3.0' } },
      { key: 'evidence-level', icon: BadgeCheck, example: 'A breathing AKP citing a 2019 study is evidence-backed.', where: { to: AKP3_PATH, label: 'AKP 3.0' } },
      { key: 'review-status', icon: ListChecks, example: 'A wellness lead signs off a core AKP: it becomes approved.', where: { to: AKP3_PATH, label: 'AKP 3.0' } },
    ],
  },
  {
    title: 'Measuring progress',""", 1)
s = s.replace("import { useMemo, useState } from 'react'", "import { useMemo, useState } from 'react'\nimport { AKP3_PATH } from '../data/akp3/akp3'")
s = s.replace("  ArrowRightLeft,\n", "  ArrowRight,\n  ArrowRightLeft,\n  BadgeCheck,\n")
s = s.replace("  FlaskConical,\n", "  FlaskConical,\n  GitBranch,\n")
s = s.replace("  ListChecks,\n", "  ListChecks,\n  Milestone,\n  Network,\n")
s = s.replace("  Percent,\n", "  Percent,\n  Quote,\n")
s = s.replace("  Users,\n", "  Users,\n  X,\n")
s = s.replace(""" * the link.
 */""", """ * the link.
 *
 * U231 (J320), v2, "not clear enough": each word is a card (term 18px, one
 * plain sentence 16px, the example as a quote), topics are chips with icons
 * in a sticky bar with the search, groups have clear headers (topic or A–Z),
 * the drawer holds the full meaning, the example, where it is used as a
 * button and the related words. The key facts that pushed the search down
 * are gone, and the AKP words follow AKP 3.0 (function, dimension, layer,
 * sub-branch, phase, tier, evidence, review).
 */""")
start = s.index("type Order = 'topic' | 'az'")
s = s[:start] + open(sys.argv[2]).read()
s = s.replace("import { DetailDrawer, DetailList, KeyFact, KeyFacts, Lead, ReadHeader, ReadPage, ScanList, Section } from '../components/read'", "import { DetailDrawer, ReadHeader, ReadPage } from '../components/read'")
open(p, 'w').write(s)
