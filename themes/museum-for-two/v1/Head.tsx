/** The drawings of the hairstyles, headscarf, beards and glasses the customer chooses from. */
import type { ReactNode } from 'react';
import type { BEARDS, MEN_HAIR, WOMEN_HAIR } from './texts';

type WomanHair = (typeof WOMEN_HAIR)[number];
type ManHair = (typeof MEN_HAIR)[number];
type Beard = (typeof BEARDS)[number];

const HAIR = '#3b2226';
const PART = <path d="M50 29C39 31 34 41 32 56 26 33 38 23 50 23S74 33 68 56C66 41 61 31 50 29Z" />;
const SIDE = <path d="M31 50C27 25 45 20 57 23 71 25 72 38 69 50 66 40 60 35 54 31 47 37 35 39 31 50Z" />;
const curls = (a: number[][]) => a.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />);

/** Each style: what is behind the head, and what is in front of it. */
const WOMEN: Record<WomanHair, [ReactNode, ReactNode]> = {
  wavy: [<path key="b" d="M28 48C22 16 78 16 72 48 81 60 71 70 80 85 72 94 64 88 63 78L37 78C36 88 28 94 20 85 29 70 19 60 28 48Z" />, SIDE],
  straight: [<path key="b" d="M28 48C24 17 76 17 72 48L75 91 60 91V70H40V91L25 91Z" />, PART],
  curly: [
    curls([[50, 27, 14], [35, 33, 12], [65, 33, 12], [27, 46, 11], [73, 46, 11], [24, 60, 11], [76, 60, 11], [24, 74, 11], [76, 74, 11], [31, 84, 9], [69, 84, 9]]),
    curls([[38, 31, 7], [47, 28, 7], [57, 28, 7], [64, 33, 6]]),
  ],
  shoulder: [<path key="b" d="M28 48C24 17 76 17 72 48 73 60 74 66 80 73 70 79 62 76 61 68H39C38 76 30 79 20 73 26 66 27 60 28 48Z" />, SIDE],
  bob: [<path key="b" d="M27 48C24 16 76 16 73 48L74 68C68 73 62 71 61 66H39C38 71 32 73 26 68Z" />, <path key="f" d="M30 48C28 22 72 22 70 48 62 42 38 42 30 48Z" />],
  ponytail: [<path key="b" d="M60 22C88 15 92 48 80 80 73 68 78 44 62 36Z" />, <path key="f" d="M31 48C28 22 72 20 69 48 64 34 44 31 31 48Z" />],
  bun: [<circle key="b" cx="50" cy="18" r="11" />, PART],
  low: [<circle key="b" cx="50" cy="74" r="15" />, <g key="f">{PART}<path d="M32 50C30 60 29 70 33 79 34 70 34 60 35 48ZM68 50C70 60 71 70 67 79 66 70 66 60 65 48Z" /></g>],
  scarf: [null, null],
};
const MEN: Record<ManHair, [ReactNode, ReactNode]> = {
  swept: [null, <path key="f" d="M31 50C25 24 42 13 60 16 77 19 73 39 69 50 67 37 61 32 50 32S33 38 31 50Z" />],
  side: [null, <path key="f" d="M31 49C28 27 46 19 62 23 72 26 71 40 69 49 68 40 63 37 42 32 37 35 33 40 31 49Z" />],
  fade: [
    null,
    <g key="f">
      <path d="M34 39C33 25 40 23 50 23S67 25 66 39C58 35 42 35 34 39Z" />
      <path opacity=".45" d="M31 51 34 38h3l-3 12ZM69 51 66 38h-3l3 12Z" />
    </g>,
  ],
  curly: [null, curls([[34, 40, 6], [36, 31, 7], [44, 25, 7], [54, 24, 7], [63, 29, 7], [67, 38, 6], [50, 31, 6], [42, 33, 5], [59, 33, 5]])],
  long: [<path key="b" d="M28 48C22 18 78 18 72 48 74 56 72 62 76 68 68 71 66 66 66 60H34C34 66 32 71 24 68 28 62 26 56 28 48Z" />, SIDE],
  tied: [<circle key="b" cx="50" cy="23" r="8" />, <path key="f" d="M31 48C28 23 72 23 69 48 65 34 35 34 31 48Z" />],
  buzz: [null, <path key="f" opacity=".55" d="M31 48C29 25 71 25 69 48 66 37 60 35 50 35S34 37 31 48Z" />],
  bald: [null, null],
};
const JAW = <path d="M31 55C32 71 39 81 50 81S68 71 69 55C67 63 62 65 57 62 53 60 47 60 43 62 38 65 33 63 31 55Z" />;
const LIP = <path d="M39 64C43 58 48 59 50 61 52 59 57 58 61 64 56 65 53 64 50 63 47 64 44 65 39 64Z" />;
const BEARD: Record<Beard, ReactNode> = {
  none: null,
  moustache: LIP,
  stubble: <g opacity=".32">{JAW}</g>,
  goatee: (
    <>
      {LIP}
      <path d="M42 69C45 72 55 72 58 69 59 79 54 81 50 81S41 79 42 69Z" />
    </>
  ),
  short: <path opacity=".85" d="M31 53C32 69 39 78 50 78S68 69 69 53C67 64 62 67 57 63 53 60 47 60 43 63 38 67 33 64 31 53Z" />,
  long: (
    <>
      {JAW}
      <path d="M33 62C33 82 41 96 50 96S67 82 67 62Z" />
    </>
  ),
  full: (
    <>
      {JAW}
      <path d="M34 64C34 80 42 88 50 88S66 80 66 64Z" />
    </>
  ),
};

export function Head({ man, hair, tone, beard, glasses, colour, scarfColour, skin }: { man: boolean; hair: string; tone: string; beard: string; glasses: boolean; colour: string; scarfColour: string; skin: string }) {
  const scarf = !man && hair === 'scarf';
  const [back, front] = (man ? MEN[hair as ManHair] : WOMEN[hair as WomanHair]) ?? [null, null];
  return (
    <svg viewBox="8 5 84 95" aria-hidden="true">
      <g fill={tone}>{back}</g>
      {scarf ? (
        <path fill={scarfColour} d="M50 17C22 17 24 48 27 64 29 78 21 86 16 100H84C79 86 71 78 73 64 76 48 78 17 50 17Z" />
      ) : (
        <path fill={skin} d="M42 66H58V88H42ZM28 50h6v11h-3ZM72 50h-6v11h3Z" />
      )}
      <path fill={colour} d="M14 100C16 88 32 85 41 83 45 90 55 90 59 83 68 85 84 88 86 100Z" />
      <path fill={skin} d="M31 48C31 24 69 24 69 48 69 68 61 78 50 78S31 68 31 48Z" />
      {scarf ? (
        <>
          <path fill={scarfColour} d="M30 60C36 80 64 80 70 60 78 82 64 95 50 95S22 82 30 60Z" />
          {/* Its folds: a shade darker, whatever the colour. */}
          <path fill="#000" opacity=".14" d="M30 60C36 80 64 80 70 60 78 82 64 95 50 95S22 82 30 60Z" />
        </>
      ) : null}
      <g fill={tone}>{man ? BEARD[beard as Beard] : null}</g>
      <path stroke={HAIR} strokeWidth="2" strokeLinecap="round" fill="none" d="M37 46q4-3 8-1M55 45q4-2 8 1" />
      <g fill={HAIR}>
        <circle cx="41.5" cy="52" r="1.9" />
        <circle cx="58.5" cy="52" r="1.9" />
      </g>
      <path fill="none" stroke="#a8483f" strokeWidth="2" strokeLinecap="round" d="M45 67q5 3 10 0" />
      <g fill={tone}>{front}</g>
      {glasses ? (
        <g fill="none" stroke="#7a5528" strokeWidth="1.8">
          <circle cx="41.5" cy="52" r="6.5" />
          <circle cx="58.5" cy="52" r="6.5" />
          <path d="M48 51q2-1 4 0" />
        </g>
      ) : null}
    </svg>
  );
}
