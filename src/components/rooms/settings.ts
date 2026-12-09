/**
 * The pieces with a setting of their own in Setting.astro, by post id. The home page reads this
 * so a new post in the plain setting leads the Studio without pushing these off the page.
 * `half`: the setting also fits half the width (beside the poem).
 */
export const OWN_SETTING: Record<string, { half?: boolean }> = {
  '2026-10-22-seven-minutes': {},
  '2026-08-21-4042-forty-is-the-answer-for-everything': { half: true },
  '2026-01-30-thermodynamics-of-social-connections': {},
  '2025-12-17-nothing-pays-as-good-as-what-unemployment': {},
  '2025-09-30-the-less-i-know-the-better': {},
  '2025-09-28-backside-of-your-favourite-notebook': {},
  '2025-09-26-the-desire-to-be-seen': {},
};
