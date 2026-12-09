/**
 * The share card: one 1200×630 PNG per post, made at build (src/pages/og/[id].png.ts), and one
 * per room (src/pages/og/room/[room].png.ts).
 *
 * The card is the page in small: the field the post sits in (its room's colour, or its own light),
 * "Abhishek" and the date at the top as the site's captions are set, the title in Heros Bold as
 * large as it fits, set tight, and his subtitle or first line under it in Heros Regular.
 * A post with its own photos shows the first one full-bleed, the title over it on a scrim of the field.
 *
 * No React: satori takes plain { type, props } nodes.
 */
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { cardFonts } from './fonts';
import { cardLight } from './light';
import type { Field } from '../rooms';

export const CARD = { width: 1200, height: 630 } as const;

export type CardInput = {
  title: string;
  /** The subtitle or the first line. */
  line?: string;
  /** Already formatted, "22 Oct 2026". */
  date?: string;
  /** The field the card sits on: the post's room, or a room's own card. */
  field?: Field;
  /** A piece's own light (frontmatter `light`), which wins over its room. */
  light?: string;
  /** A room's card: the name alone, as large as the field allows. */
  big?: boolean;
  /** Absolute path of the post's first photo, if it has one. */
  photo?: string;
};

type Node = { type: string; props: Record<string, unknown> & { style?: Record<string, unknown>; children?: unknown } };
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node => ({
  type,
  props: { style, children, ...extra },
});

const PAD_X = 80;
const MEASURE = CARD.width - PAD_X * 2;

/**
 * Bold advances in em, tracked −0.03 (Switzer's, measured; Heros sets a touch narrower), by kind of letter (measured off
 * rendered cards). Close enough to wrap a title the way satori will.
 */
function advance(ch: string): number {
  if (/[il|.,:;!'’‘`]/.test(ch)) return 0.24;
  if (/[jtfrI()\-]/.test(ch)) return 0.32;
  if (/[mwMW]/.test(ch)) return 0.8;
  if (/[A-Z]/.test(ch)) return 0.64;
  if (/[0-9]/.test(ch)) return 0.56;
  return 0.52;
}

/**
 * The largest title size that sets in two lines (three only when it must), by
 * a greedy wrap on those advances, with a little slack for the estimate.
 */
function titleSize(title: string): number {
  const words = title.split(/\s+/).map((w) => [...w].reduce((s, c) => s + advance(c), 0));
  const lines = (size: number) => {
    let n = 1;
    let w = 0;
    for (const em of words) {
      const ww = em * size;
      if (w && w + 0.24 * size + ww > MEASURE * 0.94) {
        n++;
        w = ww;
      } else w += (w ? 0.24 * size : 0) + ww;
    }
    return n;
  };
  /* two calm lines beat three bigger ones */
  for (const size of [136, 124, 112, 100, 92, 84, 76]) if (lines(size) <= 2) return size;
  for (const size of [76, 68, 60]) if (lines(size) <= 3) return size;
  return 54;
}

/** A line for the card, at a word boundary, never mid-thought without an ellipsis. */
function clip(s: string, n: number): string {
  /* a dash glued to the word before it never starts a line (U+2060 word joiner) */
  const t = s.replace(/\s+/g, ' ').trim().replace(/(\S)([—–])/g, '$1\u2060$2');
  return t.length > n ? t.slice(0, n).replace(/[\s,;:—–-]+\S*$/, '') + '…' : t;
}

async function photoSrc(path: string): Promise<string | null> {
  const type = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png' }[extname(path).toLowerCase()];
  if (!type) return null; /* resvg reads JPEG and PNG; anything else gets the typeset card */
  try {
    return `data:image/${type};base64,${(await readFile(path)).toString('base64')}`;
  } catch {
    return null;
  }
}

export async function renderCard(input: CardInput): Promise<Buffer> {
  const light = cardLight(input.field, input.light);
  const photo = input.photo ? await photoSrc(input.photo) : null;
  /* over a photo the title steps down, so the photo stays the picture */
  const size = input.big ? 260 : photo ? Math.min(titleSize(input.title), 72) : titleSize(input.title);

  const top = h(
    'div',
    { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', width: '100%', fontFamily: 'Heros', fontSize: 26, color: light.ink },
    [
      h('div', { display: 'flex', alignItems: 'baseline' }, [
        h('span', { fontWeight: 700 }, 'Abhishek'),
        input.date ? h('span', { fontWeight: 400, marginLeft: 22, color: photo ? light.ink : light.dim }, input.date) : null,
      ].filter(Boolean)),
      h('span', { fontWeight: 400, color: photo ? light.ink : light.dim }, 'vyas.garden'),
    ]
  );

  const words = h('div', { display: 'flex', flexDirection: 'column', width: '100%' }, [
    h(
      'div',
      {
        display: 'block',
        fontFamily: 'Heros',
        fontWeight: 700,
        fontSize: size,
        lineHeight: size >= 100 ? 0.92 : 1,
        letterSpacing: -0.045 * size,
        color: light.ink,
        maxWidth: MEASURE,
        marginLeft: -0.04 * size /* pinned left: the cap's side bearing sits on the margin */,
      },
      /* tracked this tight, a > or < between figures touches them: give it thin spaces */
      input.title.replace(/(\d)\s*([<>])\s*(\d)/g, '$1\u2009$2\u2009$3')
    ),
    input.line
      ? h(
          'div',
          {
            display: 'block',
            marginTop: size >= 100 ? 30 : 24,
            fontFamily: 'Heros',
            fontWeight: 400,
            fontSize: 34,
            lineHeight: 1.25,
            color: light.ink,
            maxWidth: 960,
            lineClamp: 2,
          },
          clip(input.line, 118)
        )
      : null,
  ].filter(Boolean));

  const frame = { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: `56px ${PAD_X}px 72px` };
  const root = photo
    ? h('div', { display: 'flex', width: '100%', height: '100%', position: 'relative', backgroundColor: light.bg }, [
        h('img', { position: 'absolute', top: 0, left: 0, width: CARD.width, height: CARD.height, objectFit: 'cover' }, undefined, {
          src: photo,
          width: CARD.width,
          height: CARD.height,
        }),
        /* the scrim: the field, rising from the foot so the title reads on any photo */
        h('div', {
          position: 'absolute',
          top: 0,
          left: 0,
          width: CARD.width,
          height: CARD.height,
          backgroundImage: `linear-gradient(180deg, ${light.scrim(0.7)} 0%, ${light.scrim(0)} 24%, ${light.scrim(0)} 36%, ${light.scrim(0.85)} 68%, ${light.scrim(0.96)} 100%)`,
        }),
        h('div', { ...frame, position: 'absolute', top: 0, left: 0, width: CARD.width, height: CARD.height }, [top, words]),
      ])
    : h('div', { ...frame, width: '100%', height: '100%', backgroundColor: light.bg }, [top, words]);

  const svg = await satori(root as never, { ...CARD, fonts: await cardFonts() });
  return new Resvg(svg, { fitTo: { mode: 'width', value: CARD.width } }).render().asPng();
}
