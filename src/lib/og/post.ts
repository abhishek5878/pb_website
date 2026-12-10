/**
 * What a post's share card and link preview say, from the post itself.
 * Used by src/pages/og/[id].png.ts (the card) and src/pages/writing/[id].astro
 * (the description and the card's alt text).
 */
import type { ImageMetadata } from 'astro';
import { firstLine, label, fmtDate, type Post } from '../posts';
import type { CardInput } from './card';
import { roomOfPost, FIELD } from '../rooms';
import { markedLine } from '../../data/threads';

/** WASP Signal issues all open on the same template sentence; their subtitle is the line that differs. */
export const isWasp = (p: Post) => p.raw?.data.publication === 'wasp';

/** The line under the title: the subtitle, else his first line. */
export function shareLine(p: Post): string | undefined {
  return p.subtitle || firstLine(p) || undefined;
}

/** The meta description: his first line, except a WASP issue, which gets its subtitle. */
export const shareDescription = (p: Post): string | undefined => (isWasp(p) && p.subtitle ? p.subtitle : firstLine(p)) || undefined;

/** The card's path on the site. */
export const cardPath = (p: Post) => `/og/${p.id}.png`;

export function cardInput(p: Post): CardInput {
  /* an untitled note is named by its own first words: the line would repeat them */
  /* the card carries the line he marked (a thread's, else his pull line), so it lands on the turn, not mid-opening
     (his ruling, 10 Dec 2026); else the subtitle or first line */
  const line = p.title || p.subject ? markedLine(p.id) ?? p.pull[0] ?? shareLine(p) : undefined;
  /* Astro keeps a content image's file path on the (non-enumerable) fsPath */
  const first = p.images.find((i) => typeof i.src !== 'string')?.src as (ImageMetadata & { fsPath?: string }) | undefined;
  return {
    title: label(p),
    line,
    date: fmtDate(p.date),
    field: (() => { const r = roomOfPost(p); return r ? FIELD[r] : 'board'; })(),
    light: p.light,
    photo: first?.fsPath,
  };
}

/** Alt text for the card: what it says. */
export const cardAlt = (p: Post) => {
  const { title, line } = cardInput(p);
  return [title, line].filter(Boolean).join(' — ');
};
