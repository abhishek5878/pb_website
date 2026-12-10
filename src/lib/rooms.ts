/**
 * The rooms: the parts of him the site is built around, from his Realist Week
 * sheet (Dec 2026). Studio, Study, AI Lab and Desk; Body Lab and Sports Arena
 * exist in the sheet and open here the day their first piece lands.
 *
 * A room shows only what was made in it, never what he plans to do there. Rooms
 * read the collections that already exist; nothing moves URL:
 * - writing by lane: night → Studio, build → AI Lab, signal → Desk
 *   (his mapping, 9 Dec 2026; a local piece with no lane stays only on /writing/, a post fetched
 *   from his own Substack counts as night);
 * - Making (photos, videos, mixes, trips) → Studio;
 * - book posts → Study;
 * - projects → AI Lab, except the investing work (Katha, Kairos) → Desk.
 * Taste stays outside the rooms: it is what he takes in, not what he makes.
 */
import { getPosts, firstLine, homeOf, type Post } from './posts';
import { projects, type Project } from '../data/me';
import { markedLine } from '../data/threads';
import { workEntries, projectHref, isRunning, whenKey, whenISO } from '../pages/work/_work';

export type RoomId = 'studio' | 'study' | 'ai-lab' | 'desk';

export const ROOMS: { id: RoomId; name: string; href: string }[] = [
  { id: 'studio', name: 'Studio', href: '/studio/' },
  { id: 'study', name: 'Study', href: '/study/' },
  { id: 'ai-lab', name: 'AI Lab', href: '/ai-lab/' },
  { id: 'desk', name: 'Desk', href: '/desk/' },
];

/**
 * The field a room is set on (src/styles/site.css): pink, dark green, blue. The Study has no colour of
 * its own yet, so it sits on the board white until he gives it one.
 */
export type Field = 'board' | 'studio' | 'study' | 'lab' | 'desk' | 'taste';
export const FIELD: Record<RoomId, Field> = { studio: 'studio', study: 'study', 'ai-lab': 'lab', desk: 'desk' };

/** The lights a piece can carry (`light` in its frontmatter) that the stylesheet knows how to set. */
const OWN_LIGHTS = new Set(['hospital']);
export const ownLight = (light?: string) => (light && OWN_LIGHTS.has(light) ? light : undefined);

const BY_LANE: Record<string, RoomId> = { night: 'studio', build: 'ai-lab', signal: 'desk' };
const DESK_PROJECTS = new Set(['credit', 'kairos']);

/** One thing made in a room: a piece, a project, a book, a mix. */
export type Thing = {
  kind: string;
  title: string;
  line?: string;
  href: string;
  external?: boolean;
  /** for the order; projects date by `when` */
  sort: number;
  date: string;
  dateISO: string;
  /** projects only */
  status?: Project['status'];
  running?: boolean;
  /** projects only: the slug, his "why" line, and the project's own public address */
  slug?: string;
  why?: string;
  link?: string;
  post?: Post;
};

const KIND: Record<string, string> = {
  essay: 'Essay', poem: 'Poem', note: 'Note', link: 'Link', book: 'Book',
  photo: 'Photos', video: 'Video', mix: 'Mix', listening: 'Listening', trip: 'Trip',
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function roomOfPost(p: Post): RoomId | undefined {
  if (p.source === 'letterboxd') return undefined;
  if ((p as { draft?: boolean }).draft) return undefined;
  const home = homeOf(p).label;
  if (home === 'Books') return 'study';
  if (home === 'Making') return 'studio';
  return p.lane ? BY_LANE[p.lane] : undefined;
}

export const roomOfProject = (p: Project): RoomId => (DESK_PROJECTS.has(p.slug) ? 'desk' : 'ai-lab');

let cache: Map<RoomId, Thing[]> | null = null;

/** Every room's things, newest first; running projects sort by when they started. */
export async function getRooms(): Promise<Map<RoomId, Thing[]>> {
  if (cache) return cache;
  const rooms = new Map<RoomId, Thing[]>(ROOMS.map((r) => [r.id, []]));
  const seen = new Set<string>();

  for (const p of await getPosts()) {
    const room = roomOfPost(p);
    if (!room) continue;
    /* a Substack copy of a post that also lives here counts once */
    const key = (p.title ?? '').toLowerCase().trim();
    if (key && seen.has(key)) continue;
    if (key) seen.add(key);
    rooms.get(room)!.push({
      kind: KIND[p.kind] ?? 'Piece',
      title: p.kind === 'book' ? (p.subject ?? p.title ?? 'Untitled') : (p.title ?? 'Untitled'),
      /* the Desk leads with the line he marked (his ruling, 10 Dec 2026): the one a thread carries, else his
         own pull line, else the opening sentence. The Studio's settings are keyed to opening lines, so it keeps them. */
      line: p.kind === 'book' ? p.by : (room === 'desk' ? markedLine(p.id) ?? p.pull[0] : undefined) ?? (firstLine(p) || undefined),
      href: p.href,
      external: p.source !== 'site',
      sort: p.date.getTime(),
      date: `${p.date.getUTCDate()} ${MONTHS[p.date.getUTCMonth()]} ${p.date.getUTCFullYear()}`,
      dateISO: p.date.toISOString().slice(0, 10),
      post: p,
    });
  }

  const entries = await workEntries();
  for (const p of projects) {
    const k = whenKey(p.when);
    rooms.get(roomOfProject(p))!.push({
      kind: 'Project',
      title: p.name,
      line: p.line,
      href: projectHref(p, entries),
      external: false,
      sort: Date.UTC(Math.floor(k / 12), k % 12, 1),
      date: p.when,
      dateISO: whenISO(p.when),
      status: p.status,
      running: isRunning(p),
      slug: p.slug,
      why: p.why,
      link: p.href,
    });
  }

  for (const list of rooms.values()) {
    list.sort((a, b) => b.sort - a.sort);
    /* a newsletter template can open two issues with the same sentence: show it once, on the oldest */
    const lines = new Map<string, Thing>();
    for (const t of [...list].reverse()) {
      if (!t.line) continue;
      /* the newer issue then carries its own subtitle, which is his too */
      if (lines.has(t.line)) t.line = t.post?.subtitle || undefined;
      else lines.set(t.line, t);
    }
  }
  cache = rooms;
  return rooms;
}

/** The rooms that have something in them, in the sheet's order, with their things. */
export async function openRooms() {
  const rooms = await getRooms();
  return ROOMS.map((r) => ({ ...r, things: rooms.get(r.id) ?? [] })).filter((r) => r.things.length > 0);
}
