/**
 * Public API — import only from this file outside `people/`.
 *
 * ```
 * people/
 * ├── invite/          InviteAcceptForm
 * ├── members/         MembersPage, MemberTreePage, Toggle
 * ├── teams/           TeamsPage
 * └── shared/          internal (hooks, table UI, org field select)
 * ```
 */

export { InviteAcceptForm } from "./invite/invite-accept-form"
export { MembersPage } from "./members/pages/members-page"
export { MemberTreePage } from "./members/pages/member-tree-page"
export { TeamsPage } from "./teams/pages/teams-page"
export { Toggle } from "./members/primitives/toggle"
