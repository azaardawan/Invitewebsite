import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Ahead } from '../../themes/museum-for-two/v1/engine/ahead';
import { filesOf } from '../../themes/museum-for-two/v1/engine/models';
import { inflate, unpack } from '../../themes/museum-for-two/v1/engine/unpack';

const settle = () => new Promise((r) => setTimeout(r, 20));
const file = gzipSync(Buffer.from('a room'));

/** A server that remembers what was asked for; `broken` answers with an error once. */
function serve(broken = new Set<string>()) {
  const asked: string[] = [];
  vi.stubGlobal('fetch', async (url: string) => {
    asked.push(url);
    if (broken.delete(url)) return new Response('', { status: 503 });
    return new Response(file);
  });
  return asked;
}
afterEach(() => vi.unstubAllGlobals());
const all = (room: number) => Object.values(filesOf(room, 'waltz', 'bear')).flat();

describe('Museum for Two: the next rooms come ahead', () => {
  it('two rooms, in order, and a room that is here is not downloaded again', async () => {
    const asked = serve();
    const files = new Ahead();
    await files.from(2, 'waltz', 'bear');
    expect(asked).toEqual([...all(2), ...all(3)]);
    expect(new TextDecoder().decode(await files.model(all(2)[0]!))).toBe('a room');
    expect(asked).toHaveLength(all(2).length + all(3).length);
    await files.from(3, 'waltz', 'bear');
    expect(asked).toEqual([...all(2), ...all(3), ...all(4)]);
  });

  it('a room entered before its turn came is not downloaded a second time', async () => {
    const asked = serve();
    const files = new Ahead();
    const entered = files.model(all(1)[0]!);
    await files.from(1, 'waltz', 'bear');
    await entered;
    expect(asked.filter((u) => u === all(1)[0])).toHaveLength(1);
  });

  it('only the hall of the chosen dance, the chosen gift, and nothing after the last room', async () => {
    const asked = serve();
    await new Ahead().from(12, 'waltz', 'bear');
    expect(asked.filter((u) => /12-|gifts/.test(u)).every((u) => /12-waltz|bear/.test(u))).toBe(true);
    asked.length = 0;
    await new Ahead().from(14, 'waltz', 'bear');
    expect(asked).toEqual(all(14));
    asked.length = 0;
    await new Ahead().from(15, 'waltz', 'bear');
    expect(asked).toEqual([]);
  });

  it('one room for a phone that saves data', async () => {
    const asked = serve();
    vi.stubGlobal('navigator', { connection: { saveData: true } });
    await new Ahead().from(4, 'waltz', 'bear');
    expect(asked).toEqual(all(4));
  });

  it('one that did not arrive is downloaded when the couple reach it', async () => {
    const asked = serve(new Set([all(5)[0]!]));
    const files = new Ahead();
    await files.from(5, 'waltz', 'bear');
    await settle();
    expect(new TextDecoder().decode(await files.model(all(5)[0]!))).toBe('a room');
    expect(asked.filter((u) => u === all(5)[0])).toHaveLength(2);
  });

  it('a squeezed model opens to a glTF file, with or without the browser’s own unzipping', async () => {
    const packed = new Uint8Array(readFileSync('themes/museum-for-two/v1/assets/models/rooms/02.glb'));
    const quick = unpack(await inflate(packed));
    vi.stubGlobal('DecompressionStream', undefined);
    const slow = unpack(await inflate(packed));
    expect(Buffer.from(quick).equals(Buffer.from(slow))).toBe(true);
    const head = new DataView(quick);
    expect([head.getUint32(0, true), head.getUint32(8, true)]).toEqual([0x46546c67, quick.byteLength]);
  });
});
