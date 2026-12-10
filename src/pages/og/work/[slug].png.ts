/**
 * /og/work/<slug>.png: a project page's share card, on its room's field (AI Lab or Desk),
 * the project's name and his one line for it (projects.json; the page's longer summary is cut short on a card).
 * The card itself: src/lib/og/card.ts.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { sortedProjects } from '../../work/_work';
import { roomOfProject, FIELD, type Field } from '../../../lib/rooms';
import { renderCard } from '../../../lib/og/card';

export const prerender = true;

export const getStaticPaths = (async () => {
  return sortedProjects().map((p) => ({
    params: { slug: p.slug },
    props: { title: p.name, line: p.line, field: FIELD[roomOfProject(p)] as Field },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ title: string; line?: string; field: Field }> = async ({ props }) => {
  const png = await renderCard({ title: props.title, line: props.line, field: props.field });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
