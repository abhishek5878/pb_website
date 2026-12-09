/**
 * The real screens of the things he made, for the home page and the AI Lab.
 * Captured on 9 Dec 2026 from each project's public address (projects.json `href`); the files are in
 * public/media/screens/. A project with no entry here shows a plate that holds his line instead.
 * `alt` describes the picture; `path` is where on the project's address it was taken.
 */
export type Shot = { src: string; alt: string; path?: string };
export type Screens = {
  /** a single still */
  still?: Shot;
  /** this site, running inside itself; the still is what shows where a frame is refused */
  self?: boolean;
};

export const SCREENS: Record<string, Screens> = {
  /* the page a visit ends on: it reads at any size (his ruling, 9 Dec 2026: this frame, not the way in) */
  'signal-spark': { still: { src: '/media/screens/ss-fornow.jpg', alt: 'Signal Spark: the page a visit ends on. A figure on a bench under a lamp, and the words: That’s enough for now.', path: '/for-now' } },
  'this-site': { self: true },
  fewwords: { still: { src: '/media/screens/fewwords-readme.jpg', alt: 'The fewwords README on GitHub' } },
};

/**
 * Projects with a public page that is not shown here because it names other companies. Their plate
 * is not announced as having no public screen: that would not be true.
 */
export const NOT_SHOWN = new Set(['apriori']);
