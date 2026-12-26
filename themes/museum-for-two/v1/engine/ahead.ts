/**
 * Downloads ahead (owner, 2026-12-25): while the guest reads the ticket or walks in a room, the next rooms come, one file at
 * a time, so their doors open at once. Only ever a help: what didn't arrive is downloaded when it is needed.
 */
import { filesOf } from './models';
import type { DanceKey, GiftKey } from './data';
import { inflate } from './unpack';

/** Rooms ahead: two, or one for a guest who asked their phone to save data. */
const FAR = 2;
const LAST = 14;

export class Ahead {
  private models = new Map<string, Promise<Uint8Array<ArrayBuffer>>>();
  /** Pictures that arrived and models already asked for: the browser keeps those, so they never come ahead again. */
  private seen = new Set<string>();
  /** Who follows a download that was already on its way. */
  private heard = new Map<string, (share: number) => void>();
  private stop = new AbortController();
  /** Which call is the latest: an older one stops after its file. */
  private turn = 0;

  /** These are needed in a moment: they start downloading now. */
  bring(...urls: string[]) {
    for (const url of urls) {
      if (this.models.has(url)) continue;
      const coming = this.download(url, (share) => this.heard.get(url)?.(share));
      coming.catch(() => {});
      this.models.set(url, coming);
    }
  }

  /** An opened model: the one already here or on its way, else downloaded now. */
  async model(url: string, progress?: (share: number) => void): Promise<Uint8Array<ArrayBuffer>> {
    const kept = this.models.get(url);
    this.models.delete(url);
    this.seen.add(url);
    if (kept) {
      if (progress) this.heard.set(url, progress);
      try {
        return await kept;
      } catch {
        // It didn't arrive: once more, now that it is needed.
      }
    }
    return this.download(url, progress);
  }

  /** Room `room` is next (the ones before it are here): it and the one after it are downloaded in the background. */
  async from(room: number, dance: DanceKey, gift: GiftKey) {
    const turn = ++this.turn;
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const rooms = Array.from({ length: saving ? 1 : FAR }, (_, i) => room + i).filter((r) => r <= LAST);
    const wanted = rooms.map((r) => filesOf(r, dance, gift));
    // Only what is still to come is kept in memory (walking again from the ticket, another gift).
    const models = new Set(wanted.flatMap((w) => w.models));
    for (const url of this.models.keys()) if (!models.has(url)) this.models.delete(url);
    for (const files of wanted) {
      for (const url of files.models) {
        if (this.stop.signal.aborted || turn !== this.turn) return;
        if (this.seen.has(url)) continue;
        if (!this.models.has(url)) this.models.set(url, this.download(url));
        await this.models.get(url)!.catch(() => this.models.delete(url));
      }
      // The browser keeps the pictures itself.
      for (const url of files.pictures) {
        if (this.stop.signal.aborted || turn !== this.turn) return;
        if (this.seen.has(url)) continue;
        await fetch(url, { signal: this.stop.signal })
          .then((r) => r.blob())
          .then(
            () => this.seen.add(url),
            () => {},
          );
      }
    }
  }

  close() {
    this.stop.abort();
    this.models.clear();
  }

  private async download(url: string, progress?: (share: number) => void) {
    const res = await fetch(url, { signal: this.stop.signal });
    if (!res.ok || !res.body) throw new Error(`model ${res.status}`);
    const total = Number(res.headers.get('content-length')) || 0;
    const parts: Uint8Array[] = [];
    let got = 0;
    for (const reader = res.body.getReader(); ; ) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value);
      got += value.length;
      if (total) progress?.(Math.min(1, got / total));
    }
    const data = new Uint8Array(got);
    let at = 0;
    for (const part of parts) {
      data.set(part, at);
      at += part.length;
    }
    return inflate(data);
  }
}
