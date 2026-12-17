import { lazy, Suspense } from 'react'
import { RELEASES } from './versions/releases'
import { DailyCheckInGate } from './components/daily/DailyCheckInGate'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { StagingBar } from './versions/StagingBar'
import { AudioPlayerProvider } from './audio/AudioPlayerContext'
import { AuthProvider } from './auth/AuthContext'
import { ChatSessionProvider } from './chat/ChatSessionContext'
import { RequireAuth } from './auth/RequireAuth'
import { SiteLock } from './components/SiteLock'
import { PageSkeleton } from './components/ui/PageSkeleton'
import { ErrorBoundary } from './components/ErrorBoundary'
import { OfflineBanner } from './components/system/OfflineBanner'
import { UpdatePrompt } from './components/system/UpdatePrompt'
import { FeatureFlagsProvider } from './demo/FeatureFlags'
import { ModuleGuard } from './demo/ModuleGuard'
import { AppLayout } from './layouts/AppLayout'
import { NotFoundPage } from './pages/NotFoundPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { SignInPage } from './pages/auth/SignInPage'
import { SignUpPage } from './pages/auth/SignUpPage'
import { ProtoMountV14 } from './v14/proto/ProtoMountV14'

// The consumer app's own pages, lazily — each becomes its own chunk, and
// AppLayout wraps its <Outlet /> in a <Suspense> that shows PageSkeleton
// while one is still downloading. Auth and the demo console stay eager:
// they're either the first thing a cold load needs or a separate
// desktop-only area this doesn't touch.
const ChallengeDetailPage = lazy(() => import('./pages/ChallengeDetailPage').then((m) => ({ default: m.ChallengeDetailPage })))
const ChatPage = lazy(() => import('./pages/ChatPage').then((m) => ({ default: m.ChatPage })))
const ProgressPage = lazy(() => import('./pages/ProgressPage').then((m) => ({ default: m.ProgressPage })))
const RecentPage = lazy(() => import('./pages/RecentPage').then((m) => ({ default: m.RecentPage })))
const HelpPage = lazy(() => import('./pages/HelpPage').then((m) => ({ default: m.HelpPage })))
const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })))
const NotificationsPage = lazy(() => import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage })))
const SessionSettingsPage = lazy(() => import('./pages/SessionSettingsPage').then((m) => ({ default: m.SessionSettingsPage })))
const WellnessPage = lazy(() => import('./pages/WellnessPage').then((m) => ({ default: m.WellnessPage })))
const WellnessAnalysisPage = lazy(() => import('./pages/WellnessAnalysisPage').then((m) => ({ default: m.WellnessAnalysisPage })))
const OnboardingPage = lazy(() => import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })))
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })))
const SeeAllPage = lazy(() => import('./pages/SeeAllPage').then((m) => ({ default: m.SeeAllPage })))
const ExplorePage = lazy(() => import('./pages/ExplorePage').then((m) => ({ default: m.ExplorePage })))
const SessionsPage = lazy(() => import('./pages/SessionsPage').then((m) => ({ default: m.SessionsPage })))
const PlayerPage = lazy(() => import('./pages/PlayerPage').then((m) => ({ default: m.PlayerPage })))
const RecreateRoute = lazy(() => import('./pages/RecreatePage').then((m) => ({ default: m.RecreateRoute })))
const SessionDetailPage = lazy(() => import('./pages/SessionDetailPage').then((m) => ({ default: m.SessionDetailPage })))
const AccountSettingsPage = lazy(() => import('./pages/AccountSettingsPage').then((m) => ({ default: m.AccountSettingsPage })))
const InvitePage = lazy(() => import('./pages/InvitePage').then((m) => ({ default: m.InvitePage })))
const CreditsPage = lazy(() => import('./pages/CreditsPage').then((m) => ({ default: m.CreditsPage })))
const UpgradePage = lazy(() => import('./pages/UpgradePage').then((m) => ({ default: m.UpgradePage })))

const StoryPage = lazy(() => import('./pages/StoryPage').then((m) => ({ default: m.StoryPage })))
const JourneysPage = lazy(() => import('./pages/JourneysPage').then((m) => ({ default: m.JourneysPage })))

export default function App() {
  const { pathname } = useLocation()
  return (
    <FeatureFlagsProvider>
      <StagingBar />
      <SiteLock>
      <AuthProvider>
        {/* Above the router on purpose: a session being built has to survive
            leaving /chat to play it and coming back. */}
        <AudioPlayerProvider>
        <ChatSessionProvider>
        {/* Route-level boundary: a crash on one screen shows the fallback
            inside the app (staging bar, providers and the playing session
            survive) and clears when the user navigates elsewhere. The root
            boundary in main.tsx stays as the last resort. */}
        <ErrorBoundary name="route" resetKey={pathname}>
        <Routes>
          <Route path="/login" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          {/* Full-bleed, outside AppLayout: the art runs to the top edge and the
              screen carries its own back/share header, so the shell's status
              band and drawer would both sit on top of the cover. */}
          {/* v4 (U047): first-run onboarding. Full screen, outside the shell
              like the player — it is a step before the app, not a page in it. */}
          <Route
            path="/welcome"
            element={
              <RequireAuth>
                <Suspense fallback={<PageSkeleton />}>
                  <OnboardingPage />
                </Suspense>
              </RequireAuth>
            }
          />
          <Route
            path="/play/:slug"
            element={
              <RequireAuth>
                <ModuleGuard module="player">
                  {/* Full-bleed, outside AppLayout's own Suspense boundary,
                      so it needs one of its own. */}
                  <Suspense fallback={<PageSkeleton />}>
                    <PlayerPage />
                  </Suspense>
                </ModuleGuard>
              </RequireAuth>
            }
          />
          <Route element={<AppLayout />}>
            <Route
              path="/home"
              element={
                <ModuleGuard module="home">
                  <HomePage />
                </ModuleGuard>
              }
            />
            {/* /chat is a new session; /chat/:slug is the conversation that
                made an existing one, which is what a row in Sessions opens. */}
            <Route
              path="/chat"
              element={
                <RequireAuth>
                  <ModuleGuard module="chat">
                    <ChatPage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            <Route
              path="/chat/:slug"
              element={
                <RequireAuth>
                  <ModuleGuard module="chat">
                    <ChatPage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            {/* What a session has done since it was made — Insights in the
                cockpit's menu. The tab lives in the query string. */}
            <Route
              path="/progress/:slug"
              element={
                <RequireAuth>
                  <ModuleGuard module="chat">
                    <ProgressPage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            <Route
              path="/profile"
              element={
                <RequireAuth>
                  <ModuleGuard module="profile">
                    <ProfilePage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            <Route
              path="/settings"
              element={
                <RequireAuth>
                  <ModuleGuard module="settings">
                    <AccountSettingsPage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            <Route
              path="/profile/:person"
              element={
                <RequireAuth>
                  <ModuleGuard module="profile">
                    <ProfilePage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            <Route
              path="/session/:slug"
              element={
                <RequireAuth>
                  <ModuleGuard module="sessionDetail">
                    <SessionDetailPage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            {/* U066 (staging until shipped): personal journeys. */}
            <Route
              path="/journeys"
              element={<RequireAuth>{RELEASES.personalJourneys ? <JourneysPage /> : <Navigate to="/explore" replace />}</RequireAuth>}
            />
            <Route
              path="/journeys/:slug"
              element={<RequireAuth>{RELEASES.personalJourneys ? <StoryPage /> : <Navigate to="/explore" replace />}</RequireAuth>}
            />
            <Route
              path="/recreate/:slug"
              element={
                <RequireAuth>
                  <ModuleGuard module="recreate">
                    <RecreateRoute />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            <Route
              path="/notifications"
              element={
                <RequireAuth>
                  <ModuleGuard module="notifications">
                    <NotificationsPage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            {/* Help is open: someone locked out of their account still needs it. */}
            <Route
              path="/help"
              element={
                <ModuleGuard module="help">
                  <HelpPage />
                </ModuleGuard>
              }
            />
            <Route
              path="/see-all/:shelf"
              element={
                <RequireAuth>
                  <ModuleGuard module="seeAll">
                    <SeeAllPage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            <Route
              path="/challenge/:slug"
              element={
                <RequireAuth>
                  <ModuleGuard module="challenge">
                    <ChallengeDetailPage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            <Route
              path="/invite"
              element={
                <RequireAuth>
                  <ModuleGuard module="invite">
                    <InvitePage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            <Route
              path="/explore"
              element={
                <RequireAuth>
                  <ModuleGuard module="explore">
                    <ExplorePage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            {/* v13 (U276): your conversations with Aurelia; other designs go to Library. */}
            <Route
              path="/recent"
              element={
                <RequireAuth>
                  <ModuleGuard module="chat">
                    <RecentPage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            <Route
              path="/sessions"
              element={
                <RequireAuth>
                  <ModuleGuard module="sessions">
                    <SessionsPage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            <Route
              path="/session-settings"
              element={
                <RequireAuth>
                  <ModuleGuard module="sessionSettings">
                    <SessionSettingsPage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            {/* Where the coin balance goes, on all nine screens that draw it.
                Figma "Profile/Credits" (16658:29260) — and the design says so
                too: the coin pill in the Settings header transitions to this
                frame. */}
            {/* The paywall the cockpit's free limit offers. Its own route
                rather than a sheet: it is the only thing being asked, and a
                sheet would keep the stopped composer in view behind it. */}
            <Route
              path="/upgrade"
              element={
                <RequireAuth>
                  <ModuleGuard module="chat">
                    <UpgradePage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            <Route
              path="/credits"
              element={
                <RequireAuth>
                  <CreditsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/wellness"
              element={
                <RequireAuth>
                  <ModuleGuard module="wellness">
                    <WellnessPage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
            <Route
              path="/wellness/analysis/:id"
              element={
                <RequireAuth>
                  <ModuleGuard module="wellness">
                    <WellnessAnalysisPage />
                  </ModuleGuard>
                </RequireAuth>
              }
            />
          </Route>
          {/* Home is the front door now — a visitor can read it without an account. */}
          <Route path="/" element={<Navigate to="/home" replace />} />
          {/* Catch-all: without this, an unmatched path rendered nothing (no
              route to pick) and `vercel.json` still answers 200, so a dead
              link looked like a blank page that loaded fine instead of a 404. */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </ErrorBoundary>
        {/* Offline note and new-build prompt (U049) — render nothing normally. */}
        <OfflineBanner />
        <UpdatePrompt />
        {/* U068: the daily check-in after each sign-in. */}
        <DailyCheckInGate />
        {/* v14 (U290): the journey prototype's tag and pop-ups; nothing loads until it is started. */}
        <ProtoMountV14 />
        </ChatSessionProvider>
        </AudioPlayerProvider>
      </AuthProvider>
      </SiteLock>
    </FeatureFlagsProvider>
  )
}
