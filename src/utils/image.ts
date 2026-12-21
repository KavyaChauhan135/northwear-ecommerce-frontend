/** Builds an Unsplash CDN URL for a photo id. */
export const unsplash = (photoId: string, width = 800): string =>
  `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=80`;

/** Neutral inline SVG used when a remote image fails to load. */
export const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#F3F4F6"/><path d="M150 170l30-20h40l30 20 40 25-20 40-25-12v137H155V223l-25 12-20-40z" fill="#D1D5DB"/></svg>`,
  );
