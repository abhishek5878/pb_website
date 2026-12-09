/**
 * A share card sits on the field its page sits on: the room's colour, the ink the
 * site sets on it (src/styles/site.css), and the piece's own light where it has one.
 */
import type { Field } from '../rooms';

export type CardLight = { bg: string; ink: string; dim: string; hot: string; scrim: (alpha: number) => string };

const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/* the same values as site.css; --hot is the loud colour, for display type only */
const FIELDS: Record<Field | 'hospital', { bg: string; ink: string; dim: string; hot: string }> = {
  board: { bg: '#efe9ec', ink: '#0b0a0a', dim: '#5b5558', hot: '#2a5fa0' },
  study: { bg: '#efe9ec', ink: '#0b0a0a', dim: '#5b5558', hot: '#2a5fa0' },
  studio: { bg: '#e0609e', ink: '#0b0a0a', dim: '#0b0a0a', hot: '#fff' },
  lab: { bg: '#143d2c', ink: '#fff', dim: '#a9b8b1', hot: '#ec80b2' },
  desk: { bg: '#2d5bd6', ink: '#fff', dim: '#dde4fb', hot: '#fff' },
  taste: { bg: '#050404', ink: '#fff', dim: '#a09a9c', hot: '#e0609e' },
  hospital: { bg: '#cbeced', ink: '#001415', dim: '#325456', hot: '#001415' },
};

export function cardLight(field: Field = 'board', light?: string): CardLight {
  const f = light === 'hospital' ? FIELDS.hospital : FIELDS[field];
  return { ...f, scrim: (a) => rgba(f.bg, a) };
}
