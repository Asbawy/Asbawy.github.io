export const OPEN_SEARCH_EVENT = "asbawy:open-search";

/** Opens the site search from any button. */
export function openSearch() {
  document.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT));
}
