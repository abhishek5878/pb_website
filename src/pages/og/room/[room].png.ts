/**
 * /og/room/<room>.png: a room's share card. Its field and its name, nothing else.
 * The rooms with things in them, and Taste. The card itself: src/lib/og/card.ts.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { openRooms, FIELD, type Field } from '../../../lib/rooms';
import { renderCard } from '../../../lib/og/card';

export const prerender = true;

export const getStaticPaths = (async () => {
  const rooms = (await openRooms()).map((r) => ({ params: { room: r.id }, props: { name: r.name, field: FIELD[r.id] as Field } }));
  return [...rooms, { params: { room: 'taste' }, props: { name: 'Taste', field: 'taste' as Field } }];
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ name: string; field: Field }> = async ({ props }) => {
  const png = await renderCard({ title: props.name, field: props.field, big: true });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
