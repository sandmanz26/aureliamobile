import { ChevronRight, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CoverImage } from '../components/ui/CoverImage'
import { STORIES } from '../lib/journeys'
import type { CoverKey } from '../lib/photos'
import type { V12VariantDef } from '../versions/v12Variants'
import { ConstellationHero } from './ConstellationHero'
import ComposerV12 from './ComposerV12'
import { NumbersList, Photo } from './parts'
import { useScrollTop } from './useScrollTop'
import { HOUR_PHOTO, PEOPLE_COVERS, WAYS } from './photos'
import { ARRIVING } from './store'
import { useToday, type TodayModel } from './useToday'
import './v12.css'

/**
 * Create (Today), design v12 round seven: "Quiet Luxury Editorial".
 *
 * Four genuinely distinct luxury minimalist directions sharing the same honest
 * model (useToday), one disciplined typographic scale, singular burnished gold,
 * and bespoke architectural/still-life photography (zero people on personal
 * surfaces; real people only in Stories):
 *   12.1 Paper         — Honed travertine daylight gallery, floating glass composer
 *   12.2 Night         — Full app-wide obsidian sanctuary, split nocturnal ritual card
 *   12.3 Cover         — Cinema magazine poster of tonight's session, editorial lookbook
 *   12.4 Constellation — Interactive golden stardust network on full obsidian dark
 */
export default function TodayV12({ variant }: { variant: V12VariantDef }) {
  useScrollTop()
  const t = useToday()
  const dark = variant.variant === 2 || variant.variant === 4
  const View = [Paper, Night, Cover, Constellation][variant.variant - 1]
  return (
    <div className={`v12x ${dark ? 'dark' : ''} relative -mt-[30px] pb-[150px] pt-[56px] lg:mt-0`}>
      <div className="mx-auto max-w-[440px] px-20 lg:max-w-[720px] lg:px-24">
        <View t={t} dark={dark} />
      </div>
    </div>
  )
}

type P = { t: TodayModel; dark: boolean }

/* ------------------------------------------------------------ Shared parts */

function Greeting({ t, large = false }: { t: TodayModel; large?: boolean }) {
  return (
    <header className="rise">
      <p className="t-foot ink2">{t.date}</p>
      <h1 className={`${large ? 't-editorial' : 't-display'} mt-8`}>{t.hello}</h1>
      <p className="t-body ink2 mt-10 max-w-[330px]">{t.notice}</p>
    </header>
  )
}

function Composer({ dark, lifted = false }: { dark: boolean; lifted?: boolean }) {
  return (
    <div className={`rise rise-2 relative z-20 ${lifted ? '-mt-[44px]' : 'mt-24'}`}>
      <ComposerV12 tone={dark ? 'dark' : 'light'} title="What would help right now?" />
    </div>
  )
}

/** Tonight's chapter as a full-bleed photographic card with a refined Begin pill. */
function Tonight({ t }: { t: TodayModel }) {
  return (
    <section className="rise rise-3 mt-32" aria-labelledby="v12-tonight">
      <div className="photo h-[310px]">
        {t.session && <CoverImage photo={t.session.photo} gradient={t.session.gradient} width={800} height={600} scrim={false} />}
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-12 p-20 text-white">
          <div className="min-w-0">
            <p id="v12-tonight" className="t-foot text-white/80">{t.when} · chapter {t.chapter}</p>
            <p className="mt-4 text-[24px] font-medium leading-[28px] tracking-[-0.024em]">{t.practice}</p>
            <p className="t-foot mt-4 text-white/78">{t.minutes} min · {t.plan}</p>
          </div>
          <button type="button" onClick={t.begin} className="begin begin-light press shrink-0">
            <Play size={13} fill="currentColor" aria-hidden="true" /> Begin
          </button>
        </div>
      </div>
    </section>
  )
}

/** 12.2 Night's bespoke split ritual card: nocturnal photography flowing into obsidian velvet. */
function TonightSanctuary({ t }: { t: TodayModel }) {
  return (
    <section className="rise rise-3 mt-28" aria-labelledby="v12-tonight">
      <div className="card overflow-hidden">
        <div className="relative h-[228px] overflow-hidden">
          {t.session && !PEOPLE_COVERS.includes(t.session.photo) ? (
            <CoverImage photo={t.session.photo} gradient={t.session.gradient} width={800} height={540} scrim={false} />
          ) : (
            <Photo src={HOUR_PHOTO[t.part]} eager />
          )}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,10,9,0.08)_0%,rgba(21,19,17,0.92)_100%)]" />
          <div className="absolute bottom-14 left-20 right-20 z-10 flex items-center justify-between">
            <p id="v12-tonight" className="t-foot text-white/75">{t.when} · chapter {t.chapter}</p>
            <span className="wave" aria-hidden="true"><span /><span /><span /><span /></span>
          </div>
        </div>
        <div className="px-20 pb-20 pt-6">
          <p className="text-[24px] font-medium leading-[29px] tracking-[-0.024em]">{t.practice}</p>
          <p className="t-foot ink2 mt-4">{t.minutes} min · {t.plan}</p>
          <div className="mt-18 flex items-center justify-between gap-12 border-t border-[var(--hair)] pt-16">
            <span className="t-foot ink2">Ready when you are</span>
            <button type="button" onClick={t.begin} className="begin begin-gold press shrink-0">
              <Play size={13} fill="currentColor" aria-hidden="true" /> Begin
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Full-bleed architectural/atmospheric hero photograph with editorial display greeting. */
function HeroPhoto({
  t,
  cover,
  tall = false,
  children,
}: {
  t: TodayModel
  cover?: { photo: CoverKey; gradient: string }
  tall?: boolean
  children?: React.ReactNode
}) {
  return (
    <header className={`hero ${tall ? 'hero-tall' : ''} -mx-20 -mt-[56px] lg:mx-0 lg:mt-0 lg:rounded-[30px]`}>
      {cover ? (
        <CoverImage photo={cover.photo} gradient={cover.gradient} width={900} height={1300} scrim={false} />
      ) : (
        <Photo src={HOUR_PHOTO[t.part]} eager />
      )}
      <div className="absolute inset-x-0 bottom-0 z-10 px-20 pb-[72px] text-white lg:px-28">
        <p className="t-foot rise text-white/78">{t.date}</p>
        <h1 className="hero-title rise mt-8">{t.hello}</h1>
        <p className="t-body rise rise-2 mt-10 max-w-[330px] text-white/84">{t.notice}</p>
        {children}
      </div>
    </header>
  )
}

/** Real people, in their own words: editorial 3:4 portrait stories. */
function People() {
  return (
    <section className="mt-40" aria-labelledby="v12-people">
      <div className="flex items-baseline justify-between">
        <h2 id="v12-people" className="t-title">From people like you</h2>
        <Link to="/journeys" className="t-foot gold press">All stories</Link>
      </div>
      <div className="-mx-20 mt-16 flex snap-x gap-14 overflow-x-auto px-20 pb-4 [scrollbar-width:none] lg:mx-0 lg:px-0">
        {STORIES.map((s) => (
          <Link key={s.slug} to={`/journeys/${s.slug}`} className="photo photo-deep press relative h-[340px] w-[256px] shrink-0 snap-start">
            <img src={s.photo} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
            <div className="absolute inset-x-0 bottom-0 z-10 p-18 text-white">
              <p className="text-[19px] font-medium leading-[24px] tracking-[-0.018em]">{s.title}</p>
              <p className="t-foot mt-8 text-white/76">{s.author} · {s.minutes} min read</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

/** Three bespoke ways in (Sleep, Breathe, Calm) as a tactile editorial mosaic. */
function WaysIn() {
  const tile = (w: (typeof WAYS)[number], cls: string) => (
    <Link key={w.label} to="/chat" state={{ ask: w.ask }} className={`photo press relative ${cls}`}>
      <Photo src={w.src} />
      <div className="absolute inset-x-0 bottom-0 z-10 p-16 text-white">
        <p className="text-[18px] font-medium leading-[22px] tracking-[-0.018em]">{w.label}</p>
        <p className="t-foot mt-2 text-white/78">{w.line}</p>
      </div>
    </Link>
  )
  return (
    <section className="mt-40" aria-labelledby="v12-ways">
      <div className="flex items-baseline justify-between">
        <h2 id="v12-ways" className="t-title">Or find your own way in</h2>
        <Link to="/explore" className="t-foot gold press">Discover</Link>
      </div>
      <div className="mt-16 grid h-[372px] grid-cols-2 grid-rows-2 gap-12">
        {tile(WAYS[0], 'row-span-2')}
        {tile(WAYS[1], '')}
        {tile(WAYS[2], '')}
      </div>
    </section>
  )
}

function Arriving({ t }: { t: TodayModel }) {
  return (
    <section className="mt-36" aria-labelledby="v12-arriving">
      <p id="v12-arriving" className="t-foot ink2">How are you arriving?</p>
      <div role="radiogroup" aria-labelledby="v12-arriving" className="words mt-6">
        {ARRIVING.map((a) => (
          <button key={a.id} type="button" role="radio" aria-checked={t.arriving === a.id} onClick={() => t.pick(a.id)}>
            {a.label}
          </button>
        ))}
      </div>
      {t.answer && (
        <p className="t-body ink2 rise mt-12 max-w-[340px]" aria-live="polite">{t.answer.reply}</p>
      )}
      {t.answer?.id === 'heavy' && (
        <Link to="/help-now" className="t-body mt-12 inline-block font-medium text-[#d97745] underline underline-offset-4">
          Talk to someone tonight
        </Link>
      )}
    </section>
  )
}

function Numbers({ t }: { t: TodayModel }) {
  return <NumbersList rows={t.numbers} empty={!t.list.length} />
}

function Rows() {
  return (
    <nav className="card mt-24 px-20" aria-label="More">
      <Link to="/help-now" className="hair press flex min-h-[54px] items-center justify-between">
        <span className="t-body">Need someone now?</span>
        <ChevronRight size={17} className="ink3" aria-hidden="true" />
      </Link>
      <Link to="/explore" className="hair press flex min-h-[54px] items-center justify-between">
        <span className="t-body">Explore other sessions</span>
        <ChevronRight size={17} className="ink3" aria-hidden="true" />
      </Link>
    </nav>
  )
}

/* ============================================================ 12.1 Paper */

function Paper({ t, dark }: P) {
  return (
    <>
      <HeroPhoto t={t} />
      <Composer dark={dark} lifted />
      <Tonight t={t} />
      <Arriving t={t} />
      <WaysIn />
      <People />
      <Numbers t={t} />
      <Rows />
    </>
  )
}

/* ============================================================ 12.2 Night */

function Night({ t, dark }: P) {
  return (
    <>
      <div className="pt-8">
        <Greeting t={t} large />
      </div>
      <Composer dark={dark} />
      <TonightSanctuary t={t} />
      <Arriving t={t} />
      <Numbers t={t} />
      <WaysIn />
      <People />
      <Rows />
    </>
  )
}

/* ============================================================ 12.3 Cover */

function Cover({ t, dark }: P) {
  return (
    <>
      <HeroPhoto t={t} tall cover={t.session && !PEOPLE_COVERS.includes(t.session.photo) ? t.session : undefined}>
        <div className="rise rise-3 mt-22 flex items-center gap-14">
          <button type="button" onClick={t.begin} className="begin begin-light press">
            <Play size={13} fill="currentColor" aria-hidden="true" /> Begin
          </button>
          <p className="t-foot text-white/84">{t.practice} · {t.minutes} min</p>
        </div>
      </HeroPhoto>
      <Composer dark={dark} lifted />
      <WaysIn />
      <Arriving t={t} />
      <People />
      <Numbers t={t} />
      <Rows />
    </>
  )
}

/* ==================================================== 12.4 Constellation */

function Constellation({ t, dark }: P) {
  return (
    <>
      <div className="-mt-[28px]"><ConstellationHero /></div>
      <div className="relative -mt-[76px]">
        <Greeting t={t} large />
      </div>
      <Composer dark={dark} />
      <Tonight t={t} />
      <Arriving t={t} />
      <People />
      <WaysIn />
      <Numbers t={t} />
      <Rows />
    </>
  )
}
