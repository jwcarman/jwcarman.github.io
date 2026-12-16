const ROOT_RELATIVE = /\b(href|src)="\/(?!\/)([^"]*)"/g;

/** Feed readers have no base URL, so root-relative links and image sources must name the site. */
export function absolutizeUrls(html: string, site: URL): string {
  return html.replace(ROOT_RELATIVE, (_match, attribute: string, path: string) => `${attribute}="${new URL(`/${path}`, site).toString()}"`);
}
