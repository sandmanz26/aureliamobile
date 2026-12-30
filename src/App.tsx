import { lazy, Suspense } from 'react'
import { useV18 } from './v18/useV18'
import { useV24 } from './v24/useV24'
import { RELEASES } from './versions/releases'
import { DailyCheckInGate } from './components/daily/DailyCheckInGate'
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { StagingBar } from './versions/StagingBar'
import { PLAYGROUND } from './playground/mode'
import { PlaygroundBridge } from './playground/PlaygroundBridge'
import { AdminLayout } from './admin/AdminLayout'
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
import { DemoAnnotator } from './demo/annotations/DemoAnnotator'
import { ClickTracker } from './demo/insights/ClickTracker'
import { AppLayout } from './layouts/AppLayout'
import { DemoControlPage } from './pages/DemoControlPage'
import { InsightsPage } from './pages/InsightsPage'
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
const AboutLayoutPage = lazy(() => import('./pages/dev/AboutLayoutPage').then((m) => ({ default: m.AboutLayoutPage })))
const GalleryLayoutPage = lazy(() => import('./pages/dev/GalleryLayoutPage').then((m) => ({ default: m.GalleryLayoutPage })))

// The admin CMS's own pages, lazily for the same reason — 18 modules shipped
// in the same chunk as the shell meant every admin visitor downloaded all of
// them to see the Dashboard. AdminLayout wraps its own <Outlet /> in a
// <Suspense> the same way AppLayout does.
const DashboardPage = lazy(() => import('./admin/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const UsersPage = lazy(() => import('./admin/pages/UsersPage').then((m) => ({ default: m.UsersPage })))
const UserDetailPage = lazy(() => import('./admin/pages/UserDetailPage').then((m) => ({ default: m.UserDetailPage })))
const ExperimentationPage = lazy(() => import('./admin/pages/ExperimentationPage').then((m) => ({ default: m.ExperimentationPage })))
const ExperimentationV2Page = lazy(() => import('./admin/pages/ExperimentationV2Page').then((m) => ({ default: m.ExperimentationV2Page })))
const StoryPage = lazy(() => import('./pages/StoryPage').then((m) => ({ default: m.StoryPage })))
const JourneysPage = lazy(() => import('./pages/JourneysPage').then((m) => ({ default: m.JourneysPage })))
const GuidePage = lazy(() => import('./guides/GuidePage').then((m) => ({ default: m.GuidePage })))
const GuideIndexPage = lazy(() => import('./guides/GuidePage').then((m) => ({ default: m.GuideIndexPage })))
const ExperimentationParticipantPage = lazy(() => import('./admin/pages/ExperimentationPage').then((m) => ({ default: m.ExperimentationParticipantPage })))
const OutcomesPage = lazy(() => import('./admin/pages/OutcomesPage').then((m) => ({ default: m.OutcomesPage })))
const RolesPage = lazy(() => import('./admin/pages/RolesPage').then((m) => ({ default: m.RolesPage })))
const AdminSessionsPage = lazy(() => import('./admin/pages/SessionsPage').then((m) => ({ default: m.SessionsPage })))
const AdminChallengesPage = lazy(() => import('./admin/pages/ChallengesPage').then((m) => ({ default: m.ChallengesPage })))
const ModerationPage = lazy(() => import('./admin/pages/ModerationPage').then((m) => ({ default: m.ModerationPage })))
const AiMonitoring = lazy(() => import('./admin/pages/AiMonitoring').then((m) => ({ default: m.AiMonitoring })))
const CockpitRulesPage = lazy(() => import('./admin/pages/CockpitRulesPage').then((m) => ({ default: m.CockpitRulesPage })))
const RevenuePage = lazy(() => import('./admin/pages/RevenuePage').then((m) => ({ default: m.RevenuePage })))
const PricingPage = lazy(() => import('./admin/pages/PricingPage').then((m) => ({ default: m.PricingPage })))
const PaymentsPage = lazy(() => import('./admin/pages/PaymentsPage').then((m) => ({ default: m.PaymentsPage })))
const CoinsPage = lazy(() => import('./admin/pages/CoinsPage').then((m) => ({ default: m.CoinsPage })))
const ExperimentsPage = lazy(() => import('./admin/pages/ExperimentsPage').then((m) => ({ default: m.ExperimentsPage })))
const AdminNotificationsPage = lazy(() => import('./admin/pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage })))
const CompliancePage = lazy(() => import('./admin/pages/CompliancePage').then((m) => ({ default: m.CompliancePage })))
const SignalSourcesPage = lazy(() => import('./admin/pages/SignalSourcesPage').then((m) => ({ default: m.SignalSourcesPage })))
const AuditPage = lazy(() => import('./admin/pages/AuditPage').then((m) => ({ default: m.AuditPage })))
const SettingsPage = lazy(() => import('./admin/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const UserJourneyPage = lazy(() => import('./admin/pages/UserJourneyPage').then((m) => ({ default: m.UserJourneyPage })))
const BusinessFunnelPage = lazy(() => import('./admin/pages/BusinessFunnelPage').then((m) => ({ default: m.BusinessFunnelPage })))
const SourceImpactPage = lazy(() => import('./admin/pages/SourceImpactPage').then((m) => ({ default: m.SourceImpactPage })))
const SourceDetailPage = lazy(() => import('./admin/pages/SourceImpactPage').then((m) => ({ default: m.SourceDetailPage })))
const BrainDataSourcesPage = lazy(() => import('./admin/pages/BrainDataSourcesPage').then((m) => ({ default: m.BrainDataSourcesPage })))
const CausalAiPage = lazy(() => import('./admin/pages/CausalAiPage').then((m) => ({ default: m.CausalAiPage })))
const AdminPilotPage = lazy(() => import('./admin/pages/PilotPage').then((m) => ({ default: m.PilotPage })))
const PilotPage = lazy(() => import('./pilot/PilotPage'))
const PilotCheckInPage = lazy(() => import('./pilot/PilotCheckInPage'))
const AppExplorationPage = lazy(() => import('./admin/pages/AppExplorationPage').then((m) => ({ default: m.AppExplorationPage })))
const Simulation9bPage = lazy(() => import('./admin/pages/Simulation9bPage').then((m) => ({ default: m.Simulation9bPage })))
const Simulation9cPage = lazy(() => import('./admin/pages/Simulation9cPage').then((m) => ({ default: m.Simulation9cPage })))
const Simulation9dPage = lazy(() => import('./admin/pages/Simulation9dPage').then((m) => ({ default: m.Simulation9dPage })))
const Simulation9Page = lazy(() => import('./admin/pages/Simulation9Page').then((m) => ({ default: m.Simulation9Page })))
const Simulation11Page = lazy(() => import('./admin/pages/Simulation11Page').then((m) => ({ default: m.Simulation11Page })))
const Simulation10Page = lazy(() => import('./admin/pages/Simulation10Page').then((m) => ({ default: m.Simulation10Page })))
const InteraksiPage = lazy(() => import('./admin/pages/InteraksiPage').then((m) => ({ default: m.InteraksiPage })))
const SimulationPersonasPage = lazy(() => import('./admin/pages/SimulationPersonasPage').then((m) => ({ default: m.SimulationPersonasPage })))
const SimulationBoardPage = lazy(() => import('./admin/pages/SimulationBoardPage').then((m) => ({ default: m.SimulationBoardPage })))
const WellnessSimPage = lazy(() => import('./admin/pages/WellnessSimPage').then((m) => ({ default: m.WellnessSimPage })))
const PredictionsPage = lazy(() => import('./admin/pages/brain/PredictionsPage').then((m) => ({ default: m.PredictionsPage })))
const ProductGoalsPage = lazy(() => import('./admin/pages/ProductGoalsPage').then((m) => ({ default: m.ProductGoalsPage })))
const JourneyGraphPage = lazy(() => import('./admin/pages/JourneyGraphPage').then((m) => ({ default: m.JourneyGraphPage })))
const WhatsNextPage = lazy(() => import('./admin/pages/WhatsNextPage').then((m) => ({ default: m.WhatsNextPage })))
const FeatureReviewPage = lazy(() => import('./admin/pages/FeatureReviewPage').then((m) => ({ default: m.FeatureReviewPage })))
const MarketValidationPrintPage = lazy(() => import('./admin/pages/MarketValidationPrintPage').then((m) => ({ default: m.MarketValidationPrintPage })))
const FeatureReviewPrintPage = lazy(() => import('./admin/pages/FeatureReviewPrintPage').then((m) => ({ default: m.FeatureReviewPrintPage })))
const RoadmapPrintPage = lazy(() => import('./admin/pages/RoadmapPrintPage').then((m) => ({ default: m.RoadmapPrintPage })))
const RoadmapPage = lazy(() => import('./admin/pages/RoadmapPage').then((m) => ({ default: m.RoadmapPage })))
const BrainDashboardPage = lazy(() => import('./admin/pages/BrainDashboardPage').then((m) => ({ default: m.BrainDashboardPage })))
const CommandCenterPage = lazy(() => import('./admin/pages/CommandCenterPage').then((m) => ({ default: m.CommandCenterPage })))
const AiSpeedQualityPage = lazy(() => import('./admin/pages/AiSpeedQualityPage').then((m) => ({ default: m.AiSpeedQualityPage })))
const ChampionsPage = lazy(() => import('./admin/pages/ChampionsPage').then((m) => ({ default: m.ChampionsPage })))
const ApiHubPage = lazy(() => import('./admin/pages/ApiHubPage').then((m) => ({ default: m.ApiHubPage })))
const AkpExplorerPage = lazy(() => import('./admin/pages/brain/AkpExplorerPage').then((m) => ({ default: m.AkpExplorerPage })))
const KickstartV15 = lazy(() => import('./v15/KickstartV15'))
// v18 (J489): the same two questions as a short conversation, and a plan that is put together in front of you.
const HelpV18 = lazy(() => import('./v18/HelpV18'))
const StartV18 = lazy(() => import('./v18/StartV18'))
const AkpInsightsPage = lazy(() => import('./admin/pages/brain/AkpInsightsPage').then((m) => ({ default: m.AkpInsightsPage })))
const BigPicturePage = lazy(() => import('./admin/pages/BigPicturePage').then((m) => ({ default: m.BigPicturePage })))
const DictionaryPage = lazy(() => import('./admin/pages/DictionaryPage').then((m) => ({ default: m.DictionaryPage })))
const Akp3Page = lazy(() => import('./admin/pages/brain/Akp3Page').then((m) => ({ default: m.Akp3Page })))
const AkpsPage = lazy(() => import('./admin/pages/lab/AkpsPage').then((m) => ({ default: m.AkpsPage })))
const BackOfficePage = lazy(() => import('./admin/pages/BackOfficePage').then((m) => ({ default: m.BackOfficePage })))
const AiBrainPage = lazy(() => import('./admin/pages/AiBrainPage').then((m) => ({ default: m.AiBrainPage })))
const BuyerResultsPage = lazy(() => import('./admin/pages/BuyerResultsPage').then((m) => ({ default: m.BuyerResultsPage })))
const BuyerAgentReportPage = lazy(() => import('./admin/pages/reports/BuyerAgentReportPage').then((m) => ({ default: m.BuyerAgentReportPage })))
const SessionBuilderPage = lazy(() => import('./admin/pages/lab/SessionBuilderPage').then((m) => ({ default: m.SessionBuilderPage })))
const TherapeuticFunnelPage = lazy(() => import('./admin/pages/lab/TherapeuticFunnelPage').then((m) => ({ default: m.TherapeuticFunnelPage })))
const AkpProposalPage = lazy(() => import('./admin/pages/lab/AkpProposalPage').then((m) => ({ default: m.AkpProposalPage })))
const ChangelogPage = lazy(() => import('./admin/pages/ChangelogPage').then((m) => ({ default: m.ChangelogPage })))
const V6BeforeAfterPage = lazy(() => import('./admin/pages/V6BeforeAfterPage').then((m) => ({ default: m.V6BeforeAfterPage })))
const V7BeforeAfterPage = lazy(() => import('./admin/pages/V7BeforeAfterPage').then((m) => ({ default: m.V7BeforeAfterPage })))
const V8BeforeAfterPage = lazy(() => import('./admin/pages/V8BeforeAfterPage').then((m) => ({ default: m.V8BeforeAfterPage })))
const V9BeforeAfterPage = lazy(() => import('./admin/pages/V9BeforeAfterPage').then((m) => ({ default: m.V9BeforeAfterPage })))
const V10BeforeAfterPage = lazy(() => import('./admin/pages/V10BeforeAfterPage').then((m) => ({ default: m.V10BeforeAfterPage })))
const V13BeforeAfterPage = lazy(() => import('./admin/pages/V13BeforeAfterPage').then((m) => ({ default: m.V13BeforeAfterPage })))
const V13BeforeAfterPrintPage = lazy(() => import('./admin/pages/V13BeforeAfterPrintPage').then((m) => ({ default: m.V13BeforeAfterPrintPage })))
const HelpNowPageV10 = lazy(() => import('./v10/HelpNowPageV10'))
const HelpV24 = lazy(() => import('./v24/HelpV24'))
const ChatsPageV24 = lazy(() => import('./v24/ChatsPageV24'))
const NextHubPage = lazy(() => import('./admin/next/pages/NextHubPage').then((m) => ({ default: m.NextHubPage })))
const NamingV2Page = lazy(() => import('./admin/next/pages/NamingV2Page').then((m) => ({ default: m.NamingV2Page })))
const ChaptersExplainedPage = lazy(() => import('./admin/next/pages/ChaptersExplainedPage').then((m) => ({ default: m.ChaptersExplainedPage })))
const FeaturesV21Page = lazy(() => import('./admin/next/pages/FeaturesV21Page').then((m) => ({ default: m.FeaturesV21Page })))
const BuyersV3Page = lazy(() => import('./admin/next/pages/BuyersV3Page').then((m) => ({ default: m.BuyersV3Page })))
const AkpProposal21Page = lazy(() => import('./admin/pages/lab/AkpProposal21Page').then((m) => ({ default: m.AkpProposal21Page })))
const AkpProposal2Page = lazy(() => import('./admin/pages/lab/AkpProposal2Page').then((m) => ({ default: m.AkpProposal2Page })))
const ChaptersPage = lazy(() => import('./admin/pages/lab/ChaptersPage').then((m) => ({ default: m.ChaptersPage })))
const StateFlipsPage = lazy(() => import('./admin/pages/lab/StateFlipsPage').then((m) => ({ default: m.StateFlipsPage })))
const TherapeuticMapPage = lazy(() => import('./admin/pages/lab/TherapeuticMapPage').then((m) => ({ default: m.TherapeuticMapPage })))
const HealingMapPage = lazy(() => import('./admin/pages/lab/HealingMapPage').then((m) => ({ default: m.HealingMapPage })))
const B2b2cReportPage = lazy(() => import('./admin/pages/reports/B2b2cReportPage').then((m) => ({ default: m.B2b2cReportPage })))
const ReportMetricsPage = lazy(() => import('./admin/pages/reports/ReportMetricsPage').then((m) => ({ default: m.ReportMetricsPage })))
const CostReportPage = lazy(() => import('./admin/pages/reports/CostReportPage').then((m) => ({ default: m.CostReportPage })))
const ReportsOverviewPage = lazy(() => import('./admin/pages/reports/ReportsOverviewPage').then((m) => ({ default: m.ReportsOverviewPage })))
const UxFeedbackReportPage = lazy(() => import('./admin/pages/reports/UxFeedbackReportPage').then((m) => ({ default: m.UxFeedbackReportPage })))
const CompetitorsReportPage = lazy(() => import('./admin/pages/reports/CompetitorsReportPage').then((m) => ({ default: m.CompetitorsReportPage })))
const CompetitorResearchPage = lazy(() => import('./admin/pages/reports/CompetitorResearchPage').then((m) => ({ default: m.CompetitorResearchPage })))
const CompetitorResearchPrintPage = lazy(() => import('./admin/pages/reports/CompetitorResearchPrintPage').then((m) => ({ default: m.CompetitorResearchPrintPage })))
const CombinationReportPage = lazy(() => import('./admin/pages/reports/CombinationReportPage').then((m) => ({ default: m.CombinationReportPage })))
// Retreat landing wireframes (U167): own chunks, outside every layout.
const Landing1 = lazy(() => import('./landing/Landing1').then((m) => ({ default: m.Landing1 })))
const Landing2 = lazy(() => import('./landing/Landing2').then((m) => ({ default: m.Landing2 })))
const Landing3 = lazy(() => import('./landing/Landing3').then((m) => ({ default: m.Landing3 })))
const Landing4 = lazy(() => import('./landing/Landing4').then((m) => ({ default: m.Landing4 })))
// /simulator (U210): own chunk, outside every layout, unlinked.
const SimulatorPage = lazy(() => import('./simulator/SimulatorPage').then((m) => ({ default: m.SimulatorPage })))
const PersonasPage = lazy(() => import('./admin/pages/PersonasPage').then((m) => ({ default: m.PersonasPage })))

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
          {/* Unlisted presenter console — see src/demo/modules.ts */}
          <Route path="/__demo" element={<DemoControlPage />} />
          <Route path="/__demo/insights" element={<InsightsPage />} />
          {/* Team documents (admin guideline, PRD overview, API contract): inside
              the site lock, outside sign-in, on every site. */}
          <Route path="/wiki" element={<Suspense fallback={null}><GuideIndexPage /></Suspense>} />
          <Route path="/wiki/:doc" element={<Suspense fallback={null}><GuidePage /></Suspense>} />
          <Route path="/wiki/:doc/:page" element={<Suspense fallback={null}><GuidePage /></Suspense>} />
          {/* Retreat landing wireframes (U167): full-bleed, no app chrome, inside the site lock. */}
          {RELEASES.retreatLanding && (
            <>
              <Route path="/landing1" element={<Suspense fallback={null}><Landing1 /></Suspense>} />
              <Route path="/landing2" element={<Suspense fallback={null}><Landing2 /></Suspense>} />
              <Route path="/landing3" element={<Suspense fallback={null}><Landing3 /></Suspense>} />
              {/* v4 (U173): staging only until asked. */}
              {RELEASES.retreatLandingV4 && <Route path="/landing4" element={<Suspense fallback={null}><Landing4 /></Suspense>} />}
            </>
          )}
          {/* How Aurelia works (U210): reachable by URL only, inside the site lock, outside sign-in. */}
          {RELEASES.simulator && <Route path="/simulator" element={<Suspense fallback={null}><SimulatorPage /></Suspense>} />}
          {/* /guide was the wiki's address until U083; shared links keep working. */}
          <Route path="/guide" element={<LegacyGuideRedirect />} />
          <Route path="/guide/:doc" element={<LegacyGuideRedirect />} />
          {/* The design system is a wiki tab since U083. */}
          <Route path="/designsystem" element={<LegacyGuideRedirect to="/wiki/design-system" />} />

          {/* Unlisted layout probes — dummy business, no Aurelia content, not
              linked from anywhere in the app. See src/pages/dev/. */}
          <Route
            path="/__about"
            element={
              <Suspense fallback={<PageSkeleton />}>
                <AboutLayoutPage />
              </Suspense>
            }
          />
          <Route
            path="/__about/gallery"
            element={
              <Suspense fallback={<PageSkeleton />}>
                <GalleryLayoutPage />
              </Suspense>
            }
          />

          {/* Feature review report: a portal outside the admin shell, staging only (RELEASES). */}
          {RELEASES.featureReview && <Route path="/admin/feature-review/print" element={<Suspense fallback={<PageSkeleton />}><FeatureReviewPrintPage /></Suspense>} />}

          {/* U263: simulated market validation report, same approach, staging only (RELEASES.dashValidation). */}
          {RELEASES.dashValidation && <Route path="/admin/brain-dashboard/market-validation/print" element={<Suspense fallback={<PageSkeleton />}><MarketValidationPrintPage /></Suspense>} />}

          {/* Roadmap report: same approach, staging only (RELEASES.roadmap). */}
          {RELEASES.roadmap && <Route path="/admin/roadmap/print" element={<Suspense fallback={<PageSkeleton />}><RoadmapPrintPage /></Suspense>} />}

          {/* Competitor research A4 PDF export: rendered through portal outside AdminLayout. */}
          {RELEASES.competitorsReport && <Route path="/admin/reports/competitor-research/print" element={<Suspense fallback={<PageSkeleton />}><CompetitorResearchPrintPage /></Suspense>} />}

          {/* Design v13 visual before/after A4 PDF export: rendered through portal outside AdminLayout. */}
          {RELEASES.uiV13 && <Route path="/admin/versions/v13/print" element={<Suspense fallback={<PageSkeleton />}><V13BeforeAfterPrintPage /></Suspense>} />}

          {/* Super-admin CMS — its own shell, outside the consumer app layout */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={
              <ModuleGuard module="admin">
                <DashboardPage />
              </ModuleGuard>
            } />
            <Route path="users" element={
              <ModuleGuard module="adminUsers">
                <UsersPage />
              </ModuleGuard>
            } />
            <Route path="users/:id" element={
              <ModuleGuard module="adminUsers">
                <UserDetailPage />
              </ModuleGuard>
            } />
            <Route path="experimentation" element={
              <ModuleGuard module="adminExperimentation">
                <ExperimentationPage />
              </ModuleGuard>
            } />
            {/* U129: the latest feedback group is Reports → UX feedback report where Reports exist. */}
            <Route path="experimentation/v2" element={
              RELEASES.reports ? <Navigate to="/admin/reports/ux-feedback" replace /> : (
                <ModuleGuard module="adminExperimentation">
                  <ExperimentationV2Page />
                </ModuleGuard>
              )
            } />
            <Route path="experimentation/:pid" element={
              <ModuleGuard module="adminExperimentation">
                <ExperimentationParticipantPage />
              </ModuleGuard>
            } />
            <Route path="outcomes" element={
              <ModuleGuard module="adminOutcomes">
                <OutcomesPage />
              </ModuleGuard>
            } />
            <Route path="roles" element={
              <ModuleGuard module="adminRoles">
                <RolesPage />
              </ModuleGuard>
            } />
            <Route path="user-journey" element={
              <ModuleGuard module="adminUserJourney">
                <UserJourneyPage />
              </ModuleGuard>
            } />
            {RELEASES.personas && (
              <Route path="personas" element={
                <ModuleGuard module="adminPersonas">
                  <PersonasPage />
                </ModuleGuard>
              } />
            )}
            {RELEASES.businessFunnel && (
              <Route path="business-funnel" element={
                <ModuleGuard module="adminBusinessFunnel">
                  <BusinessFunnelPage />
                </ModuleGuard>
              } />
            )}
            {RELEASES.therapeuticMaps && (
              <Route path="therapeutic-map" element={
                <ModuleGuard module="adminTherapeuticMap">
                  <TherapeuticMapPage />
                </ModuleGuard>
              } />
            )}
            {RELEASES.therapeuticMaps && (
              <Route path="healing-map" element={
                <ModuleGuard module="adminHealingMap">
                  <HealingMapPage />
                </ModuleGuard>
              } />
            )}
            {/* U140 (J202): staging only (RELEASES). */}
            {/* U148 (J206): with StateFlips (RELEASES). */}
            {RELEASES.stateFlips && (
              <Route path="session-builder" element={
                <ModuleGuard module="adminSessionBuilder">
                  <SessionBuilderPage />
                </ModuleGuard>
              } />
            )}
            {RELEASES.stateFlips && (
              <Route path="therapeutic-funnel" element={
                <ModuleGuard module="adminTherapeuticFunnel">
                  <TherapeuticFunnelPage />
                </ModuleGuard>
              } />
            )}
            {/* U158 (J213): the sample-data operations modules, grouped. */}
            <Route path="back-office" element={<BackOfficePage />} />
            {/* U159 (J215): the AKP catalogue on its own page. */}
            <Route path="akps" element={<AkpsPage />} />
            {/* U163 (J217): plain meanings of the words, before the Overview. */}
            {/* U198 (J271, A49): staging only (RELEASES). */}
            {RELEASES.brainDashboard && <Route path="brain-dashboard" element={<BrainDashboardPage />} />}
            {RELEASES.roadmap && <Route path="roadmap" element={<RoadmapPage />} />}
            {RELEASES.wellnessSim && <Route path="wellness-simulator" element={<WellnessSimPage />} />}
            {/* U292 (J398): staging only (RELEASES). */}
            {RELEASES.simulationBoard && <Route path="simulation" element={<SimulationBoardPage />} />}
            {/* U355 (J462): the persona directory and layered detail; staging only. */}
            {/* U357 (J466): Iteration 9b, exploratory AI-coach benchmark; staging only. */}
            {RELEASES.simulationBoard && RELEASES.sim9b && <Route path="simulation/9b" element={<Simulation9bPage />} />}
            {/* U362 (J472): Iteration 9c, exploratory: three coaches with personas played by an AI; staging only. */}
            {RELEASES.simulationBoard && RELEASES.sim9c && <Route path="simulation/9c" element={<Simulation9cPage />} />}
            {/* U364 (J474): Iteration 9d, exploratory: prompt-v3 and brain v4 for the AI + brain coach; staging only. */}
            {RELEASES.simulationBoard && RELEASES.sim9d && <Route path="simulation/9d" element={<Simulation9dPage />} />}
            {/* U366, U367 (J477, J478): Iterations 9th and 10th, the AI + brain coach with twenty AI-played people; staging only. */}
            {RELEASES.simulationBoard && RELEASES.sim9 && <Route path="simulation/9" element={<Simulation9Page />} />}
            {RELEASES.simulationBoard && RELEASES.sim11 && <Route path="simulation/11" element={<Simulation11Page />} />}
            {RELEASES.simulationBoard && RELEASES.sim10 && <Route path="simulation/10" element={<Simulation10Page />} />}
            {RELEASES.simulationBoard && RELEASES.personaSheet && <Route path="simulation/personas" element={<SimulationPersonasPage />} />}
            {/* U344 (J451): app exploration preparation, its own page; same staging-only gate. */}
            {RELEASES.interactions && <Route path="interaksi" element={<InteraksiPage />} />}
            {RELEASES.simulationBoard && <Route path="app-exploration" element={<AppExplorationPage />} />}
            {RELEASES.causalAiDoc && <Route path="causal-ai" element={<CausalAiPage />} />}
            {RELEASES.checkinPilot && <Route path="pilot" element={<AdminPilotPage />} />}
            {/* U299: staging only (RELEASES). */}
            {RELEASES.brainDataSources && <Route path="brain-data-sources" element={<BrainDataSourcesPage />} />}
            {RELEASES.sourceImpact && <Route path="source-impact" element={<SourceImpactPage />} />}
            {RELEASES.sourceImpact && <Route path="source-impact/:sourceId" element={<SourceDetailPage />} />}
            {RELEASES.productGoals && <Route path="product-goals" element={<ProductGoalsPage />} />}
            {/* U251 (A51, A1, A5, A59): staging only (RELEASES). */}
            {RELEASES.brainPredict && <Route path="predictions" element={<PredictionsPage />} />}
            {RELEASES.whatsNext && <Route path="whats-next" element={<WhatsNextPage />} />}
            {RELEASES.journeyGraph && <Route path="journey-graph" element={<JourneyGraphPage />} />}
            {RELEASES.featureReview && <Route path="feature-review" element={<FeatureReviewPage />} />}
            {RELEASES.commandCenter && <Route path="command-center" element={<CommandCenterPage />} />}
            {RELEASES.bigPicture && <Route path="big-picture" element={<BigPicturePage />} />}
            {/* U213 (J298): staging only (RELEASES). */}
            {RELEASES.akpInsights && <Route path="akp-insights" element={<AkpInsightsPage />} />}
            {RELEASES.akpExplorer && <Route path="akp-explorer" element={<AkpExplorerPage />} />}
            {/* U223 (J312): AKP 3.0, the final structure after the red team. Staging only (RELEASES.akp3). */}
            {RELEASES.akp3 && <Route path="akp-3" element={<Akp3Page />} />}
            {/* U196 (J269, A48 + A47): staging only (RELEASES). */}
            {RELEASES.apiHub && <Route path="api-hub" element={<ApiHubPage />} />}
            {RELEASES.aiSpeedQuality && <Route path="ai-speed-quality" element={<AiSpeedQualityPage />} />}
            {RELEASES.champions && <Route path="champions" element={<ChampionsPage />} />}
            <Route path="dictionary" element={<DictionaryPage />} />
            {/* U147 (J206): the five functions of the AI brain as one model. */}
            <Route path="ai-brain" element={
              <ModuleGuard module="adminAiBrain">
                <AiBrainPage />
              </ModuleGuard>
            } />
            {RELEASES.stateFlips && (
              <Route path="stateflips" element={
                <ModuleGuard module="adminStateFlips">
                  <StateFlipsPage />
                </ModuleGuard>
              } />
            )}
            {/* U178 (J237): design v6 before / after, for sign-off. Staging only (RELEASES). */}
            {RELEASES.uiV6 && (
              <Route path="versions/v6" element={
                <ModuleGuard module="admin">
                  <V6BeforeAfterPage />
                </ModuleGuard>
              } />
            )}
            {/* U182 (J241): design v7 (Coach Planner) before / after, for sign-off. Staging only (RELEASES). */}
            {RELEASES.uiV7 && (
              <Route path="versions/v7" element={
                <ModuleGuard module="admin">
                  <V7BeforeAfterPage />
                </ModuleGuard>
              } />
            )}
            {/* U222 (J311): design v8 (cards, simple copy, metric targets) before / after, for sign-off. Staging only (RELEASES). */}
            {RELEASES.uiV8 && (
              <Route path="versions/v8" element={
                <ModuleGuard module="admin">
                  <V8BeforeAfterPage />
                </ModuleGuard>
              } />
            )}
            {/* A93: design v9 (simplicity) before / after, for sign-off. Staging only (RELEASES). */}
            {RELEASES.uiV9 && (
              <Route path="versions/v9" element={
                <ModuleGuard module="admin">
                  <V9BeforeAfterPage />
                </ModuleGuard>
              } />
            )}
            {/* U261 (J350): design v10 (the seven approved features) before / after, for sign-off. Staging only (RELEASES). */}
            {RELEASES.uiV10 && (
              <Route path="versions/v10" element={
                <ModuleGuard module="admin">
                  <V10BeforeAfterPage />
                </ModuleGuard>
              } />
            )}
            <Route path="changelog" element={
              <ModuleGuard module="admin">
                <ChangelogPage />
              </ModuleGuard>
            } />
            {RELEASES.uiV15 && <Route path="versions/v15" element={<Navigate to="/admin/changelog?v=v15" replace />} />}
            {RELEASES.uiV13 && (
              <Route path="versions/v13" element={
                <ModuleGuard module="admin">
                  <V13BeforeAfterPage />
                </ModuleGuard>
              } />
            )}
            {/* U174 (J232): the AKP simplification proposal. Staging only (RELEASES). */}
            {RELEASES.akpProposal && (
              <Route path="akp-proposal" element={RELEASES.akp3 ? <Navigate to="/admin/akp-3" replace /> : (
                <ModuleGuard module="adminAkpProposal">
                  <AkpProposalPage />
                </ModuleGuard>
              )} />
            )}
            {/* U179 (J238): AKP proposal 2.0, 1.0 before → 2.0 after. Staging only (RELEASES). */}
            {RELEASES.akpProposal2 && (
              <Route path="akp-proposal-2" element={RELEASES.akp3 ? <Navigate to="/admin/akp-3" replace /> : (
                <ModuleGuard module="adminAkpProposal2">
                  <AkpProposal2Page />
                </ModuleGuard>
              )} />
            )}
            {/* U199 (J275): AKP proposal 2.1, 2.0 before → 2.1 after. Staging only (RELEASES). */}
            {RELEASES.akpProposal21 && (
              <Route path="akp-proposal-2-1" element={RELEASES.akp3 ? <Navigate to="/admin/akp-3" replace /> : (
                <ModuleGuard module="adminAkpProposal21">
                  <AkpProposal21Page />
                </ModuleGuard>
              )} />
            )}
            {/* U211 (J295): Prepared for approval. URL only: no menu entry, no /__demo module. Reads the live data, changes nothing. */}
            {RELEASES.nextPrep && (
              <>
                <Route path="next" element={<NextHubPage />} />
                <Route path="next/naming" element={<NamingV2Page />} />
                <Route path="next/chapters" element={<ChaptersExplainedPage />} />
                <Route path="next/features" element={<FeaturesV21Page />} />
                <Route path="next/buyers" element={<BuyersV3Page />} />
              </>
            )}
            {/* U170 (J226): chapters as the one unit. Staging only (RELEASES). */}
            {RELEASES.chapters && (
              <Route path="chapters" element={
                <ModuleGuard module="adminChapters">
                  <ChaptersPage />
                </ModuleGuard>
              } />
            )}
            {RELEASES.buyerAgent && (
              <Route path="buyer-agent" element={
                <ModuleGuard module="adminBuyerAgent">
                  <BuyerResultsPage />
                </ModuleGuard>
              } />
            )}
            {RELEASES.reports && (
              <>
                <Route path="reports" element={
                  <ModuleGuard module="adminReportsOverview">
                    <ReportsOverviewPage />
                  </ModuleGuard>
                } />
                <Route path="reports/ux-feedback" element={
                  <ModuleGuard module="adminReportUxFeedback">
                    <UxFeedbackReportPage />
                  </ModuleGuard>
                } />
                <Route path="reports/buyer-agent" element={
                  <ModuleGuard module="adminReportBuyerAgent">
                    <BuyerAgentReportPage />
                  </ModuleGuard>
                } />
                <Route path="reports/combination" element={
                  <ModuleGuard module="adminReportCombination">
                    <CombinationReportPage />
                  </ModuleGuard>
                } />
                <Route path="reports/cost" element={
                  <ModuleGuard module="adminReportCost">
                    <CostReportPage />
                  </ModuleGuard>
                } />
                <Route path="reports/b2b2c" element={
                  <ModuleGuard module="adminReportB2b2c">
                    <B2b2cReportPage />
                  </ModuleGuard>
                } />
                {/* U195 (J265, A13): staging only (RELEASES). */}
                {RELEASES.competitorsReport && (
                  <>
                    <Route path="reports/competitors" element={
                      <ModuleGuard module="adminReportCompetitors">
                        <CompetitorsReportPage />
                      </ModuleGuard>
                    } />
                    <Route path="reports/competitor-research" element={
                      <ModuleGuard module="adminReportCompetitors">
                        <CompetitorResearchPage />
                      </ModuleGuard>
                    } />
                  </>
                )}
                {/* U135 (J186): staging only (RELEASES). */}
                {RELEASES.reportMetrics && (
                  <Route path="reports/metrics" element={
                    <ModuleGuard module="adminReportMetrics">
                      <ReportMetricsPage />
                    </ModuleGuard>
                  } />
                )}
              </>
            )}
            {/* Journey tags became tabs of User journey (U092). */}
            <Route path="journey-tags" element={<Navigate to="/admin/user-journey?view=tags" replace />} />
            <Route path="sessions" element={
              <ModuleGuard module="adminSessions">
                <AdminSessionsPage />
              </ModuleGuard>
            } />
            <Route path="challenges" element={
              <ModuleGuard module="adminChallenges">
                <AdminChallengesPage />
              </ModuleGuard>
            } />
            <Route path="moderation" element={
              <ModuleGuard module="adminModeration">
                <ModerationPage />
              </ModuleGuard>
            } />
            <Route path="ai" element={
              <ModuleGuard module="adminAi">
                <AiMonitoring />
              </ModuleGuard>
            } />
            <Route path="cockpit-rules" element={
              <ModuleGuard module="adminCockpitRules">
                <CockpitRulesPage />
              </ModuleGuard>
            } />
            <Route path="revenue" element={
              <ModuleGuard module="adminRevenue">
                <RevenuePage />
              </ModuleGuard>
            } />
            <Route path="pricing" element={
              <ModuleGuard module="adminPricing">
                <PricingPage />
              </ModuleGuard>
            } />
            <Route path="payments" element={
              <ModuleGuard module="adminPayments">
                <PaymentsPage />
              </ModuleGuard>
            } />
            <Route path="coins" element={
              <ModuleGuard module="adminCoins">
                <CoinsPage />
              </ModuleGuard>
            } />
            <Route path="experiments" element={
              <ModuleGuard module="adminExperiments">
                <ExperimentsPage />
              </ModuleGuard>
            } />
            <Route path="notifications" element={
              <ModuleGuard module="adminNotifications">
                <AdminNotificationsPage />
              </ModuleGuard>
            } />
            <Route path="compliance" element={
              <ModuleGuard module="adminCompliance">
                <CompliancePage />
              </ModuleGuard>
            } />
            <Route path="signal-sources" element={
              <ModuleGuard module="adminSignalSources">
                <SignalSourcesPage />
              </ModuleGuard>
            } />
            <Route path="audit" element={
              <ModuleGuard module="adminAudit">
                <AuditPage />
              </ModuleGuard>
            } />
            <Route path="settings" element={
              <ModuleGuard module="adminSettings">
                <SettingsPage />
              </ModuleGuard>
            } />
          </Route>

          <Route path="/login" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          {/* Full-bleed, outside AppLayout: the art runs to the top edge and the
              screen carries its own back/share header, so the shell's status
              band and drawer would both sit on top of the cover. */}
          {/* v4 (U047): first-run onboarding. Full screen, outside the shell
              like the player — it is a step before the app, not a page in it. */}
          {/* v15: Start your first StateFlip, full screen like onboarding (staging only). */}
          {RELEASES.uiV15 && (
            <Route
              path="/start"
              element={
                <RequireAuth>
                  <Suspense fallback={<PageSkeleton />}>
                    <StartSwitch />
                  </Suspense>
                </RequireAuth>
              }
            />
          )}
          {/* U317: the real check-in pilot (staging only). The invite is open, like /help-now: a participant has no
              account, only a random id. The check-in after a chapter is full screen like the player. */}
          {RELEASES.checkinPilot && <Route path="/pilot" element={<Suspense fallback={<PageSkeleton />}><PilotPage /></Suspense>} />}
          {RELEASES.checkinPilot && (
            <Route
              path="/pilot/check-in"
              element={
                <RequireAuth>
                  <Suspense fallback={<PageSkeleton />}>
                    <PilotCheckInPage />
                  </Suspense>
                </RequireAuth>
              }
            />
          )}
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
            {/* U261: "Get help now" (design v10). Open without signing in: help must never sit behind an account. */}
            {RELEASES.uiV10 && <Route path="/help-now" element={<Suspense fallback={null}><HelpSwitch /></Suspense>} />}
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
            {/* J537: every chat the person has had (design 24 links here from Me, Create, Progress and the chat). */}
            <Route
              path="/chats"
              element={
                <RequireAuth>
                  <ChatsPageV24 />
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
        {/* Playground build (U288): no service worker, no review tools, no /api; the bridge instead. */}
        {PLAYGROUND ? <PlaygroundBridge /> : <UpdatePrompt />}
        {/* U068: the daily check-in after each sign-in. */}
        <DailyCheckInGate />
        {/* v14 (U290): the journey prototype's tag and pop-ups; nothing loads until it is started. */}
        <ProtoMountV14 />
        {/* /__demo's "Review annotations" — renders nothing unless switched on there. */}
        {!PLAYGROUND && <DemoAnnotator />}
        {/* /__demo's "Click insights" — records taps; ?heatmap draws them back. */}
        {!PLAYGROUND && <ClickTracker />}
        </ChatSessionProvider>
        </AudioPlayerProvider>
      </AuthProvider>
      </SiteLock>
    </FeatureFlagsProvider>
  )
}

/** Old /guide and /designsystem links land on the same place in /wiki, query and section kept. */
/** `/start`: v18 has its own; every other version from v15 on keeps v15's. */
function HelpSwitch() {
  const v24 = useV24()
  return useV18() ? <HelpV18 /> : v24 ? <HelpV24 /> : <HelpNowPageV10 />
}
function StartSwitch() {
  return useV18() ? <StartV18 /> : <KickstartV15 />
}

function LegacyGuideRedirect({ to }: { to?: string }) {
  const { doc } = useParams()
  const { search, hash } = useLocation()
  return <Navigate to={`${to ?? (doc ? `/wiki/${doc}` : '/wiki')}${search}${hash}`} replace />
}
