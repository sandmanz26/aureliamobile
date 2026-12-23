// Role-based access control: deny by default.
//
// Three roles (security/THREAT-MODEL.md, "admin"):
// - `user`: a participant. Reaches only their own data, only through the API.
// - `clinician_reviewer`: the safety reviewer role the clinical lead names. Reads safety events and the
//   review queue and resolves items. Cannot read costs or run jobs.
// - `admin`: operations. Reads costs and the review queue, runs jobs. Does NOT read safety-event text
//   (that is the reviewer's job), so a compromised ops account does not expose crisis messages.
//
// Every route names exactly one permission (src/security/routes.ts). A permission missing from a
// role's list is denied. Admin and reviewer permissions additionally need a second factor or an
// allowlisted network (src/auth/adminGate.ts): a role alone is never enough for staff routes.

export const ROLES = ['user', 'clinician_reviewer', 'admin'] as const
export type Role = (typeof ROLES)[number]

export const PERMISSIONS = [
  'auth:public', // invite redemption: no principal yet, rate limited instead
  'self:read',
  'self:write',
  'self:delete',
  'chat:turn',
  'review:read',
  'review:resolve',
  'safety:read',
  'costs:read',
  'jobs:run', // the cron secret, never a person
] as const
export type Permission = (typeof PERMISSIONS)[number]

const GRANTS: Record<Role, readonly Permission[]> = {
  user: ['self:read', 'self:write', 'self:delete', 'chat:turn'],
  clinician_reviewer: ['review:read', 'review:resolve', 'safety:read'],
  admin: ['review:read', 'costs:read'],
}

/** Permissions that are staff-only: they need a second factor or an allowlisted network as well as the role. */
export const STAFF_PERMISSIONS: ReadonlySet<Permission> = new Set(['review:read', 'review:resolve', 'safety:read', 'costs:read'])

export interface Principal {
  kind: 'user' | 'staff' | 'cron' | 'anonymous'
  /** usr_… for a participant, a staff id for staff; never an email. */
  id: string
  roles: readonly Role[]
  /** Authentication methods in this session, e.g. ['invite'], ['sso', 'totp']. */
  amr: readonly string[]
}

export const ANONYMOUS: Principal = { kind: 'anonymous', id: 'anonymous', roles: [], amr: [] }

export type AuthzDecision = { allowed: true } | { allowed: false; reason: 'unauthenticated' | 'forbidden' | 'second_factor_required' }

/**
 * May this principal use this permission? Deny by default: unknown roles, unknown permissions, and a
 * participant token on a staff route are all refused. `secondFactorOk` comes from adminGate.
 */
export function authorize(p: Principal, permission: Permission, secondFactorOk = false): AuthzDecision {
  if (!(PERMISSIONS as readonly string[]).includes(permission)) return { allowed: false, reason: 'forbidden' }
  if (permission === 'auth:public') return { allowed: true }
  if (permission === 'jobs:run') return p.kind === 'cron' ? { allowed: true } : { allowed: false, reason: p.kind === 'anonymous' ? 'unauthenticated' : 'forbidden' }
  if (p.kind === 'anonymous' || p.kind === 'cron') return { allowed: false, reason: p.kind === 'anonymous' ? 'unauthenticated' : 'forbidden' }
  // A participant can never hold a staff role, whatever a token claims (staff tokens have their own audience).
  const roles = p.kind === 'user' ? p.roles.filter((r) => r === 'user') : p.roles.filter((r) => r !== 'user')
  const granted = roles.some((r) => (ROLES as readonly string[]).includes(r) && GRANTS[r].includes(permission))
  if (!granted) return { allowed: false, reason: 'forbidden' }
  if (STAFF_PERMISSIONS.has(permission) && !secondFactorOk) return { allowed: false, reason: 'second_factor_required' }
  return { allowed: true }
}

/** Object-level check (OWASP API1): a participant may only touch rows whose owner is themselves. */
export function ownsResource(p: Principal, ownerId: string | null | undefined): boolean {
  return p.kind === 'user' && typeof ownerId === 'string' && ownerId.length > 0 && ownerId === p.id
}
