import {
  Bot,
  BellRing,
  ClipboardList,
  Coins,
  CreditCard,
  FileText,
  ListChecks,
  Radio,
  Scale,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Smile,
  Tags,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui'

/**
 * Back office (U158, J213): the eighteen operations modules (users, content,
 * money, AI and platform) used to fill the rail. They are screens for a
 * backend that does not exist yet, so every figure in them is made up. They
 * now live behind one rail entry, grouped by the job they do, and the rail
 * stays about the work the owners actually do: the AI brain and the reports.
 */

interface Module {
  to: string
  label: string
  icon: LucideIcon
  what: string
}

const GROUPS: { title: string; why: string; modules: Module[] }[] = [
  {
    title: 'People and safety',
    why: 'Who has an account, who can do what, and what was reported or changed.',
    modules: [
      { to: '/admin/users', label: 'Users', icon: Users, what: 'Every account and its activity' },
      { to: '/admin/roles', label: 'Roles & permissions', icon: ShieldCheck, what: 'What each staff role may see and change' },
      { to: '/admin/moderation', label: 'Moderation', icon: ShieldAlert, what: 'Reported sessions and comments waiting for a decision' },
      { to: '/admin/compliance', label: 'Compliance', icon: ClipboardList, what: 'Consent, data requests and policy checks' },
      { to: '/admin/audit', label: 'Audit log', icon: FileText, what: 'Who changed what, and when' },
    ],
  },
  {
    title: 'Content',
    why: 'What people listen to and the nudges they receive.',
    modules: [
      { to: '/admin/sessions', label: 'Sessions', icon: ListChecks, what: 'The published session catalogue' },
      { to: '/admin/challenges', label: 'Challenges', icon: Trophy, what: 'Group challenges and their rules' },
      { to: '/admin/notifications', label: 'Notifications', icon: BellRing, what: 'Reminders and messages sent to people' },
      { to: '/admin/outcomes', label: 'Well-being outcomes', icon: Smile, what: 'Check-in results across people' },
    ],
  },
  {
    title: 'Money',
    why: 'What we charge and what comes in.',
    modules: [
      { to: '/admin/revenue', label: 'Revenue', icon: TrendingUp, what: 'Income over time and by plan' },
      { to: '/admin/pricing', label: 'Pricing', icon: Tags, what: 'Plans and prices per market' },
      { to: '/admin/payments', label: 'Payments', icon: CreditCard, what: 'Charges, refunds and failures' },
      { to: '/admin/coins', label: 'Coins & rewards', icon: Coins, what: 'The coin balance and what it buys' },
    ],
  },
  {
    title: 'AI and platform',
    why: 'How the AI behaves and how the app is set up.',
    modules: [
      { to: '/admin/ai', label: 'AI monitoring', icon: Bot, what: 'Requests, cost and errors of the AI suppliers' },
      { to: '/admin/cockpit-rules', label: 'Cockpit rules', icon: SlidersHorizontal, what: 'The rules the session chat follows' },
      { to: '/admin/signal-sources', label: 'Signal sources', icon: Radio, what: 'Wearables and other data connected' },
      { to: '/admin/experiments', label: 'A/B experiments', icon: Scale, what: 'Running tests and their results' },
      { to: '/admin/settings', label: 'Settings', icon: Settings, what: 'Admin-wide settings' },
    ],
  },
]

export function BackOfficePage() {
  return (
    <div className="flex flex-col gap-20">
      <PageHeader
        title="Back office"
        description="The everyday running of the app: accounts, content, money and the AI. These screens are built for a backend that does not exist yet, so every figure in them is sample data. For decisions, use the AI brain and the reports."
      />
      <p className="w-fit rounded-full bg-adm-hover px-10 py-4 text-12 font-medium text-adm-ink-2">Sample data · not real people or money</p>
      <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
        {GROUPS.map((group) => (
          <section key={group.title} className="flex min-w-0 flex-col gap-10 rounded-12 border border-adm-line bg-adm-surface p-16">
            <div>
              <h2 className="text-15 font-semibold text-adm-ink">{group.title}</h2>
              <p className="mt-2 text-13 text-adm-ink-2">{group.why}</p>
            </div>
            <ul className="flex flex-col">
              {group.modules.map(({ to, label, icon: Icon, what }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="flex items-center gap-12 rounded-8 px-8 py-10 outline-none hover:bg-adm-hover focus-visible:ring-2 focus-visible:ring-adm-accent"
                  >
                    <Icon size={18} aria-hidden="true" className="shrink-0 text-adm-ink-2" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-14 font-semibold text-adm-ink">{label}</span>
                      <span className="block text-13 text-adm-ink-2">{what}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
