import type { Preview, Decorator } from '@storybook/react-vite'
import { QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../src/auth/AuthContext'
import { AudioPlayerProvider } from '../src/audio/AudioPlayerContext'
import { ChatSessionProvider } from '../src/chat/ChatSessionContext'
import { FeatureFlagsProvider } from '../src/demo/FeatureFlags'
import { createQueryClient } from '../src/lib/queryClient'
import '../src/index.css'

const queryClient = createQueryClient()

/**
 * Every real screen in this app sits under this same stack (see
 * `src/main.tsx` and `src/App.tsx`): TanStack Query's client (U048), the
 * router, then the feature flags, auth, the audio deck and the cockpit
 * thread, in that order. A component here that reads `useAuth()`, a flag or
 * a query, or does a `<Link>`, would otherwise throw the moment its story
 * tries to render, with an error that names React context and not the actual
 * missing piece. Re-check this against `App.tsx` after every merge from
 * `web_app`: the 2026-12-20 merge found every story blank on "No QueryClient
 * set": U048 had added a provider this stack lacked.
 *
 * `MemoryRouter` rather than `BrowserRouter`: Storybook's own iframe URL is
 * not this app's routing, and a memory router keeps the two from fighting
 * over `window.location`. `StagingBar` and `SiteLock` are left out: they are
 * chrome around the app, not context a component reads.
 */
const withAppProviders: Decorator = (Story) => (
  <QueryClientProvider client={queryClient}>
    <MemoryRouter initialEntries={['/']}>
      <FeatureFlagsProvider>
        <AuthProvider>
          <AudioPlayerProvider>
            <ChatSessionProvider>
              <Story />
            </ChatSessionProvider>
          </AudioPlayerProvider>
        </AuthProvider>
      </FeatureFlagsProvider>
    </MemoryRouter>
  </QueryClientProvider>
)

const preview: Preview = {
  decorators: [withAppProviders],
  parameters: {
    // This is a phone-first design system — see CLAUDE.md's "page gutter is
    // 20, which is what every consumer screen carries at phone width" — so
    // stories default to a phone-shaped canvas rather than Storybook's own
    // full-bleed default, which stretches a card meant for 360px into
    // something nobody who designed it ever saw.
    layout: 'centered',
    backgrounds: {
      options: {
        default: { name: 'default', value: '#F7F5F2' },
        dark: { name: 'dark', value: '#141414' },
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // 'todo' surfaces violations in the addon panel without failing a
      // story — right for a catalogue nobody has audited page by page yet.
      test: 'todo',
    },
    options: {
      storySort: {
        order: ['Foundations', 'UI', 'Chat', '*'],
      },
    },
  },
}

export default preview
