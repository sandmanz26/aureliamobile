// The Zod mirror of `mini-backend/api/openapi.yaml`. `contracts.test.ts` checks
// that every schema named here exists in the YAML and that the paths agree.

export * from './common.js'
export * from './account.js'
export * from './coach.js'
export * from './media.js'
export * from './admin.js'

/** Schema names in openapi `components.schemas` ↔ the Zod export that mirrors each. */
export const OPENAPI_SCHEMA_MAP = {
  Problem: 'problem',
  HelpRoute: 'helpRoute',
  SafetyOutcome: 'safetyOutcome',
  InviteRedeemRequest: 'inviteRedeemRequest',
  SessionResponse: 'sessionResponse',
  ConsentRequest: 'consentRequest',
  ConsentRecord: 'consentRecord',
  Profile: 'profile',
  ProfilePatch: 'profilePatch',
  Condition: 'condition',
  ExportJob: 'exportJob',
  DeletionRequest: 'deletionRequest',
  DeleteAccountRequest: 'deleteAccountRequest',
  Plan: 'plan',
  SetPlanRequest: 'setPlanRequest',
  ChatTurnRequest: 'chatTurnRequest',
  ChatTurnResponse: 'chatTurnResponse',
  ChapterOffer: 'chapterOffer',
  Chapter: 'chapter',
  PlayRequest: 'playRequest',
  CompleteRequest: 'completeRequest',
  CheckInRequest: 'checkInRequest',
  CheckInResponse: 'checkInResponse',
  MediaRequest: 'mediaRequest',
  MediaJob: 'mediaJob',
  MediaAsset: 'mediaAsset',
  SafetyEvent: 'safetyEvent',
  ReviewItem: 'reviewItem',
  ReviewResolveRequest: 'reviewResolveRequest',
  CostDashboard: 'costDashboard',
  JobRun: 'jobRun',
} as const

/** Every route in openapi.yaml, `METHOD /path`, in file order. */
export const ROUTES = [
  'POST /v1/auth/invite',
  'POST /v1/auth/refresh',
  'POST /v1/auth/sign-out',
  'GET /v1/me/consents',
  'POST /v1/me/consents',
  'GET /v1/me',
  'PATCH /v1/me',
  'DELETE /v1/me',
  'POST /v1/me/export',
  'GET /v1/me/export/{id}',
  'GET /v1/plan',
  'PUT /v1/plan',
  'POST /v1/chat/turns',
  'GET /v1/chat/conversations/{id}/messages',
  'GET /v1/chapters/offer',
  'POST /v1/chapters/play',
  'POST /v1/chapters/{id}/complete',
  'POST /v1/check-ins',
  'POST /v1/media',
  'GET /v1/media/{id}',
  'GET /v1/admin/review-queue',
  'POST /v1/admin/review-queue/{id}/resolve',
  'GET /v1/admin/safety-events',
  'GET /v1/admin/costs',
  'POST /v1/internal/jobs/{job}',
] as const
