/**
 * App shell layout — sidebar, topbar, nav config, search, toasts.
 */

export { Sidebar } from "./components/sidebar/sidebar"
export { Topbar } from "./components/topbar/topbar"
export {
  NAV_SECTIONS,
  getSectionForPage,
  getPageLabel,
  getSubsectionForPage,
  PAGE_PARENTS,
  sortedItems,
  type NavSection,
  type NavSubItem,
  type NavSubSection,
} from "./config/nav-sections"
export { PageSearchProvider, usePageSearch } from "./context/page-search-context"
export { GlobalSearchBar } from "./components/topbar/global-search-bar"
export { AuthErrorToastHost, type AuthErrorToastHostProps } from "./toasts/auth-error-toast-host"
export { NotifyToastHost, type NotifyToastHostProps } from "./toasts/notify-toast-host"
