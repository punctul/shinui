/**
 * Server-safe TOC item contract. Defined apart from the client
 * `TableOfContents` so server pages import the type without touching a
 * client module boundary.
 */
export interface TocItem {
  id: string;
  label: string;
}
