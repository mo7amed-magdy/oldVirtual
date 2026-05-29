/**
 * App shell layout — sidebar, topbar, nav config, search, toasts.
 */

export { Sidebar } from "./sidebar"
export { Topbar } from "./topbar"
export {
  NAV_SECTIONS,
  getSectionForPage,
  getPageLabel,
  getSubsectionForPage,
  PAGE_PARENTS,
  sortedItems,
  type NavSection,
  type NavSubItem,
} from "./nav-sections"
export { PageSearchProvider, usePageSearch } from "./page-search-context"
export { GlobalSearchBar } from "./global-search-bar"
export { AuthErrorToastHost } from "./auth-error-toast-host"
export { NotifyToastHost } from "./notify-toast-host"
