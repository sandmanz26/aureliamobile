import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { StoryAuthor } from '../../lib/journeys'
import { findSession } from '../../lib/sessions'
import { PageMeta } from '../PageMeta'
import { SessionGridCard } from '../ui/SessionGridCard'
import { JourneyCard } from './JourneyCard'

/**
 * The profile of someone who has told their story but published no session
 * (U282). Their name had a chevron and led nowhere; this is what they have:
 * their stories, and the sessions those stories are about.
 */
export function StoryAuthorProfile({ author }: { author: StoryAuthor }) {
  const navigate = useNavigate()
  const first = author.name.split(' ')[0]
  const sessions = [...new Set(author.stories.map((s) => s.session))].flatMap((slug) => findSession(slug) ?? [])
  return (
    <div data-story-author={author.slug} className="mx-auto max-w-[960px] px-20 py-16 lg:px-24 lg:py-24">
      <PageMeta title={author.name} />
      <header className="u-sticky-top flex items-center gap-12">
        <button
          type="button"
          aria-label="Back"
          onClick={() => navigate(-1)}
          className="flex size-44 shrink-0 items-center justify-center rounded-12 bg-surface-default text-icon-default shadow-sm"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-style-title-large-regular truncate text-text-primary">{author.name}</h1>
      </header>

      <div className="mt-24 flex items-center gap-20">
        <img src={author.avatar} alt={author.name} className="size-88 shrink-0 rounded-full object-cover" />
        <div className="min-w-0">
          <p className="text-style-body text-text-strong">{author.name}</p>
          <p className="text-style-label-regular text-text-secondary">
            {author.stories.length === 1 ? '1 personal journey' : `${author.stories.length} personal journeys`}
          </p>
        </div>
      </div>

      <h2 className="text-style-title mt-32 text-text-primary">{first}’s story</h2>
      <div className="-mx-20 mt-16 flex gap-12 overflow-x-auto px-20 lg:mx-0 lg:px-0">
        {author.stories.map((story) => (
          <JourneyCard key={story.slug} story={story} />
        ))}
      </div>

      {sessions.length > 0 && (
        <>
          <h2 className="text-style-title mt-32 text-text-primary">What helped {first}</h2>
          <div className="mt-16 grid grid-cols-2 gap-12 lg:grid-cols-4">
            {sessions.map((session) => (
              <SessionGridCard key={session.slug} session={session} playOrigin="community" className="aspect-[173/230] w-full" />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
