import type { InputKind } from '../../data/buyerAgentReport'
import type { SourceLabel } from '../../data/reportSources'
import type { Tone } from '../../components/ui'

/** Edge and dot colour per label; admin series tokens, so both themes work. Shared by the report graphs. */
export const LABEL_STROKE: Record<SourceLabel, string> = {
  measured: 'stroke-adm-good',
  prediction: 'stroke-adm-s1',
  sample: 'stroke-adm-s3',
  estimate: 'stroke-adm-s2',
  document: 'stroke-adm-s4',
  'company-price': 'stroke-adm-good',
  'third-party': 'stroke-adm-muted',
  scenario: 'stroke-adm-critical',
}
export const LABEL_FILL: Record<SourceLabel, string> = {
  measured: 'fill-adm-good',
  prediction: 'fill-adm-s1',
  sample: 'fill-adm-s3',
  estimate: 'fill-adm-s2',
  document: 'fill-adm-s4',
  'company-price': 'fill-adm-good',
  'third-party': 'fill-adm-muted',
  scenario: 'fill-adm-critical',
}

/** Dot colour per buyer-report input (U122). */
export const INPUT_DOT: Record<InputKind, string> = {
  personas: 'bg-adm-s1',
  product: 'bg-adm-s2',
  prd: 'bg-adm-s3',
  ownerDocs: 'bg-adm-s4',
  price: 'bg-adm-good',
}

/** Badge tone per label. */
export const LABEL_TONE: Record<SourceLabel, Tone> = { measured: 'good', prediction: 'info', sample: 'neutral', estimate: 'serious', document: 'warning', 'company-price': 'good', 'third-party': 'neutral', scenario: 'critical' }

/** Editorial SVG chart palette shared by ReportCharts across all Admin Reports. */
export const CHART_PALETTE = [
  '#d98a0f', // Aurelia warm gold
  '#2563eb', // Cobalt
  '#059669', // Sage emerald
  '#7c3aed', // Violet
  '#dc5838', // Terracotta
  '#0891b2', // Cyan-teal
  '#64748b', // Slate
] as const

export const CHART_TONES = {
  gold: '#d98a0f',
  good: '#10b981',
  info: '#3b82f6',
  warning: '#f59e0b',
  critical: '#e05a3a',
  violet: '#8b5cf6',
  slate: '#64748b',
} as const
