export const OPEN_SEARCH_EVENT = "asbawy:open-search";

/** Opens the site search from any button, with some words already typed if you pass them. */
export function openSearch(query = "") {
  document.dispatchEvent(new CustomEvent<string>(OPEN_SEARCH_EVENT, { detail: query }));
}
