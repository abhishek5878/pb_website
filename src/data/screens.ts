/**
 * The real screens of the things he made, for the home page and the AI Lab.
 * Captured on 9 Dec 2026 from each project's public address (projects.json `href`); the files are in
 * public/media/screens/. A project with no entry here shows a plate that holds his line instead.
 *
 * `caption` is a line from the project's own work page (src/content/work/<slug>/index.md); a page
 * shows it only while it is still there word for word. `alt` describes the picture.
 */
export type Shot = { src: string; alt: string; path?: string; caption?: string };
export type Screens = {
  /** one tall capture the frame travels down */
  strip?: Shot;
  /** the product's pages, side by side */
  shots?: Shot[];
  /** a single still */
  still?: Shot;
  /** this site, running inside itself; the still is what shows where a frame is refused */
  self?: boolean;
};

export const SCREENS: Record<string, Screens> = {
  'signal-spark': {
    strip: { src: '/media/screens/ss-strip.jpg', alt: 'Signal Spark, live: its way in, the page that says what it keeps, and the page a visit ends on' },
    shots: [
      { src: '/media/screens/ss-login.jpg', alt: 'Signal Spark: the page you come in by', path: '/login', caption: 'The way in.' },
      { src: '/media/screens/ss-notice.jpg', alt: 'Signal Spark: the page that lists what it keeps', path: '/notice', caption: 'What we keep, in plain words' },
      { src: '/media/screens/ss-fornow.jpg', alt: 'Signal Spark: the page a visit ends on. It reads: That’s enough for now.', path: '/for-now', caption: 'Where every visit is allowed to end.' },
    ],
  },
  'this-site': { self: true },
  fewwords: { still: { src: '/media/screens/fewwords-readme.jpg', alt: 'The fewwords README on GitHub' } },
};

/**
 * Projects with a public page that is not shown here because it names other companies. Their plate
 * carries no "No public screen" tag: that would not be true.
 */
export const NOT_SHOWN = new Set(['apriori']);
