/** The two swans of room 10 as the owner drew them, and the picture of them to keep (1080 x 1350, drawn in the browser). */
import { FONT, SERIF, writeFitted } from './pixels';

export type P2 = readonly [number, number];
/** One swan's stars (the right one; the other is its mirror), beak first, and which of them the wire joins, in its order. */
export const SWAN: readonly P2[] = [
  [0.22, 0.315], [0.526, 0.548], [0.862, 0.424], [0.958, 0.09], [0.646, -0.434], [1.297, -0.668], [1.936, -0.471],
  [2.766, 0.112], [2.091, -0.022], [2.423, 0.439], [2.782, 0.956], [1.759, 0.581], [1.328, 0.094], [1.687, -0.326],
];
export const WIRE: readonly P2[] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 4], [12, 13], [13, 6], [13, 8], [8, 10]];
/** Between friends: two ducks, drawn the same way (an eye no wire reaches). */
export const DUCK: readonly P2[] = [
  [0.3, 0.4], [0.58, 0.56], [0.7, 0.84], [1.05, 1.02], [1.39, 0.84], [1.43, 0.42], [1.96, 0.24], [2.78, 0.62], [2.5, -0.2],
  [2.02, -0.64], [1.18, -0.64], [0.8, -0.24], [0.88, 0.2], [0.58, 0.32], [0.98, 0.66], [2.12, -0.12], [1.36, -0.04], [1.7, -0.36],
];
export const DUCK_WIRE: readonly P2[] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 0], [15, 16], [16, 17], [17, 15]];
/** How big each star is: the beak's, then three brighter ones. */
export const sizeOf = (j: number) => (j === 0 ? 0.179 : [4, 6, 10].includes(j) ? 0.113 : 0.073);

/** A star: its light, four long points and four short ones. */
export function drawStar(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.save();
  g.translate(x, y);
  g.scale(r / 64, r / 64);
  const light = g.createRadialGradient(0, 0, 0, 0, 0, 64);
  for (const [at, colour] of [[0, '#fff'], [0.07, '#fff3d6'], [0.13, '#ffc56a88'], [0.36, '#ff9a3c24'], [1, '#ff8a2000']] as const) light.addColorStop(at, colour);
  g.fillStyle = light;
  g.fillRect(-64, -64, 128, 128);
  for (const [far, w, colour] of [[34, 5, '#ffe9bd'], [19, 4.4, '#fff8ea']] as const) {
    g.fillStyle = colour;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const d = i % 2 ? w : far;
      g.lineTo(Math.sin(a) * d, Math.cos(a) * d);
    }
    g.fill();
    g.rotate(Math.PI / 4);
  }
  g.restore();
}

/** Their sky, to keep: drawn here and nowhere else, never sent. */
export function skyPicture([date, words]: readonly [string, string], dir: 'rtl' | 'ltr', brand: string, ducks = false): HTMLCanvasElement {
  const [stars, wires] = ducks ? [DUCK, DUCK_WIRE] : [SWAN, WIRE];
  const c = document.createElement('canvas');
  [c.width, c.height] = [1080, 1350];
  const g = c.getContext('2d')!;
  const night = g.createLinearGradient(0, 0, 0, 1350);
  for (const [at, colour] of [[0, '#050a24'], [0.55, '#0e2050'], [1, '#1b1d4a']] as const) night.addColorStop(at, colour);
  g.fillStyle = night;
  g.fillRect(0, 0, 1080, 1350);
  let k = 11;
  const chance = () => (k = (k * 16807) % 2147483647) / 2147483647;
  // The river of dust, rising to the right.
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {
    const x = chance() * 1080;
    const y = 640 - (x - 540) * 0.42 + (chance() - 0.5) * 240;
    const r = 90 + chance() * 170;
    const cloud = g.createRadialGradient(x, y, 0, x, y, r);
    cloud.addColorStop(0, ['#3a4fa61e', '#7a4c9a18', '#3f86a816'][i % 3]!);
    cloud.addColorStop(1, '#00000000');
    g.fillStyle = cloud;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 620; i++) {
    const near = i % 2 === 0;
    const x = chance() * 1080;
    const y = near ? 640 - (x - 540) * 0.42 + (chance() + chance() - 1) * 230 : chance() * 1350;
    g.globalAlpha = 0.25 + 0.6 * chance();
    g.fillStyle = i % 5 ? '#dfe8ff' : '#ffd9a0';
    g.beginPath();
    g.arc(x, y, 0.6 + chance() * 1.5, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
  const at = ([x, y]: P2, s: number): P2 => [540 + s * x * 164, 560 - y * 164];
  g.lineCap = 'round';
  for (const [width, colour] of [[13, '#ff9d3c2e'], [3.4, '#ffd99a']] as const) {
    g.lineWidth = width;
    g.strokeStyle = colour;
    g.beginPath();
    for (const s of [-1, 1])
      for (const [a, b] of wires) {
        g.moveTo(...at(stars[a]!, s));
        g.lineTo(...at(stars[b]!, s));
      }
    g.moveTo(...at(stars[0]!, -1));
    g.lineTo(...at(stars[0]!, 1));
    g.stroke();
  }
  for (const s of [-1, 1]) stars.forEach((p, j) => drawStar(g, ...at(p, s), sizeOf(j) * 470));
  g.globalCompositeOperation = 'source-over';
  g.direction = dir;
  if (date) writeFitted(g, date, 540, 860, 900, 82, SERIF, '#ffdc9a');
  if (words) writeFitted(g, words, 540, date ? 960 : 880, 920, 50, SERIF, '#e8f1ff');
  g.fillStyle = '#d9b06a';
  g.fillRect(480, 1150, 120, 2);
  writeFitted(g, brand, 540, 1200, 800, 30, FONT, '#d9b06a');
  g.strokeStyle = '#d9b06a88';
  g.lineWidth = 2;
  g.strokeRect(36, 36, 1008, 1278);
  return c;
}
