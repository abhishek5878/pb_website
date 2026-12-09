/**
 * Fonts for the share cards: the site's own face, Vyas Heros (TeX Gyre Heros, drawn to
 * Helvetica's metrics, renamed because its ">" is redrawn; GUST Font License). Satori reads
 * TTF, never WOFF2, so the cards keep TTF copies of public/fonts/heros-*.woff2 beside this file.
 * Tiro Devanagari Hindi stands in for Devanagari glyphs only, for a poem in Hindi.
 */
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

export type CardFont = { name: string; data: Buffer; weight: 400 | 700; style: 'normal' };

const ROOT = process.cwd();
const require = createRequire(join(ROOT, 'package.json'));
const own = (file: string) => readFile(resolve(ROOT, 'src/lib/og/fonts', file));
const pkgFile = (pkg: string, file: string) => readFile(join(dirname(require.resolve(`${pkg}/package.json`)), 'files', file));

let fonts: Promise<CardFont[]> | null = null;

/** Every face a card uses, loaded once per build. */
export function cardFonts(): Promise<CardFont[]> {
  fonts ??= (async () => [
    { name: 'Heros', data: await own('heros-regular.ttf'), weight: 400, style: 'normal' },
    { name: 'Heros', data: await own('heros-bold.ttf'), weight: 700, style: 'normal' },
    { name: 'Tiro Devanagari Hindi', data: await pkgFile('@fontsource/tiro-devanagari-hindi', 'tiro-devanagari-hindi-devanagari-400-normal.woff'), weight: 400, style: 'normal' },
  ])();
  return fonts;
}
