"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  copyOf,
  nextCopyKey,
  shareUnit,
  foldPhone,
  PHONE_VARIANT,
  pieceUnit,
  PHOTOS_VARIANT,
  attachable,
  followShift,
  gapBetween,
  inkBox,
  same,
  applyAll,
  type HAlign,
  type VAlign,
  editsFor,
  langLevels,
  slotKey,
  areaFor,
  areaLang,
  areaLimit,
  blockAround,
  findPieces,
  isNeutral,
  measureArea,
  otherSide,
  pinned,
  resolvePiece,
  upgradeNames,
  type Area,
  type AssetEdit,
  type AssetEdits,
  type Piece,
  type Screen,
} from "@/lib/asset-edits";

export type ArrangerLabels = {
  title: string;
  hint: string;
  none: string;
  selected: string;
  left: string;
  right: string;
  up: string;
  down: string;
  smaller: string;
  bigger: string;
  turnLeft: string;
  turnRight: string;
  reset: string;
  resetAll: string;
  hideEditor: string;
  help: string;
  showEditor: string;
  save: string;
  saving: string;
  saved: string;
  failed: string;
  unsaved: string;
  otherSide: string;
  hidePiece: string;
  pieces: string;
  findPiece: string;
  noPieces: string;
  whichPiece: string;
  pieceQr: string;
  piecePhotoQr: string;
  pieceSignature: string;
  pieceLine: string;
  pieceDecoration: string;
  piecePicture: string;
  pieceCopy: string;
  sideFront: string;
  sideBack: string;
  copyPiece: string;
  deleteCopy: string;
  showPiece: string;
  hiddenMark: string;
  group: string;
  stateOne: string;
  stateTwo: string;
  legend: string;
  use: string;
  arrange: string;
  useHint: string;
  letters: string;
  lettersSmaller: string;
  lettersBigger: string;
  snapHint: string;
  areaLegend: string;
  liveHint: string;
  screenComputer: string;
  screenPhone: string;
  phoneFrame: string;
  langEn: string;
  langAr: string;
  langCkb: string;
  langBdn: string;
  frame: string;
  frameRight: string;
  frameCenter: string;
  frameLeft: string;
  frameTop: string;
  frameMiddle: string;
  frameBottom: string;
  frameReset: string;
  frameHint: string;
  attach: string;
  attachPick: string;
  attached: string;
  detach: string;
  attachHint: string;
};

/** A text's area drawn over the page (screen px, its centre, size and turn). */
type Frame = {
  id: string;
  surface: string;
  key: string;
  cx: number;
  cy: number;
  width: number;
  height: number;
  r: number;
  s: number;
  sw: number;
};
/** A frame's squares to drag (owner, 2026-12-11): which sides each moves, across and up–down. */
const HANDLES: [number, number][] = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
];

/** A pink line from a piece's last line to the top of the piece attached under it (screen px). */
type Link = { id: string; x: number; y1: number; y2: number };
/** A piece in the «Pieces» list (owner, 2026-12-28: too many pieces on a card's front to click the one wanted). */
type Row = {
  surface: string;
  key: string;
  kind: Kind;
  label: string;
  hidden: boolean;
  el: HTMLElement | null;
};

type Guide = {
  x: number | null;
  y: number | null;
  area: { left: number; top: number; width: number; height: number };
};
/** How close (screen px) an edge or centre must come to a line to snap onto it. */
const SNAP = 6;

type Kind = Piece["kind"];
type Box = {
  surface: string;
  key: string;
  kind: Kind;
  left: number;
  top: number;
  width: number;
  height: number;
};

const KIND_MARK: Record<Kind, string> = {
  text: "T",
  block: "▤",
  deco: "✿",
  qr: "▦",
};

/** A piece's name in the «Pieces» list: its words, or what it is (numbered per side). */
function pieceLabel(
  key: string,
  kind: Kind,
  el: HTMLElement | null,
  labels: ArrangerLabels,
  counts: Record<string, number>,
): string {
  const copy = /\*(\d+)$/.exec(key);
  const base = copy ? key.slice(0, copy.index) : key;
  const nth = (what: string) => (counts[what] = (counts[what] ?? 0) + 1);
  let name: string;
  if (base === "qr:0") name = labels.pieceQr;
  else if (base === "qr:1") name = labels.piecePhotoQr;
  else if (base.startsWith("sig.")) name = labels.pieceSignature;
  else if (base.startsWith("l."))
    name = labels.pieceLine.replace("{n}", String(nth("line")));
  else if (base.startsWith("c."))
    name = labels.pieceDecoration.replace("{n}", String(nth("deco")));
  else {
    const words =
      kind === "text" || kind === "block"
        ? (el?.innerText ?? el?.textContent ?? "").replace(/\s+/g, " ").trim()
        : "";
    if (words) name = words.length > 34 ? `${words.slice(0, 33)}…` : words;
    else {
      // A picture: its file's name («flowers-top» → «flowers top»), else numbered.
      const plain = base
        .replace(/^[tb]:/, "")
        .replace(/[~#].*$/, "")
        .replace(/^.*>/, "")
        .replace(/[-_.]+/g, " ")
        .trim();
      name =
        plain && !/^(div|span|p|img|svg)$/.test(plain)
          ? plain
          : labels.piecePicture.replace("{n}", String(nth("pic")));
    }
  }
  return copy ? `${name} (${labels.pieceCopy} ${copy[1]})` : name;
}

/**
 * A customer's text to try in place (owner, 2026-12-19): its key (a field's, or `@title` / `@message`: the card back's
 * own), what the card shows now and its limit; `long`: a paragraph (several lines).
 */
export type LiveField = {
  key: string;
  value: string;
  max: number;
  long?: boolean;
};
/** Where a text to try is on the page now (one box per place it shows). */
type LiveBox = {
  key: string;
  left: number;
  top: number;
  width: number;
  height: number;
};
const NEUTRAL: AssetEdit = { x: 0, y: 0, s: 1, r: 0 };
const COLORS: Record<Kind, string> = {
  deco: "110,31,51",
  text: "30,90,170",
  qr: "20,130,80",
  block: "200,110,0",
};

/**
 * Admin → the design → Move decorations (owner, 2026-12-02; texts, QR codes and the card's two sides 2026-12-03): on
 * the design's own preview (the invitation, or both sides of a card) every piece is outlined — decorations in wine,
 * texts in blue, QR codes in green. The owner picks one and drags it (onto the card's other side too), nudges it with
 * the arrow keys, makes it bigger or smaller and turns it; «Whole group» picks the block around a piece (the names
 * with their «&»). A card is arranged for one QR code and, separately, for two (`variant`, guest photo sharing).
 * Saved per design version (`save`), it applies at once to every invitation and card of that version. Shifts are
 * shares of the surface's width, so they look the same on every screen and on paper.
 *
 * «Use the page» (owner, 2026-12-03: "it only lets me edit the preview, not the contents") takes the outlines away so
 * the page works as usual: the owner opens the invitation (its cover's button is a piece too), scrolls and taps, then
 * goes back to moving what is showing.
 */
export function AssetArranger({
  initial,
  save,
  labels,
  qr = [],
  variant = null,
  states = [],
  lang = null,
  live = [],
  screen = null,
  one = false,
  note = null,
}: {
  initial: AssetEdits;
  save: (surface: string, edits: Record<string, AssetEdit>) => Promise<boolean>;
  labels: ArrangerLabels;
  /** The card's QR fingerprints (`qrPrint`), to find its QR codes. */
  qr?: (string | null)[];
  /** `photos`: arranging the card with two QR codes. */
  variant?: string | null;
  /** Links between the views (the texts: longest / usual; one QR code / two), in groups. */
  states?: { label: string; href: string; active: boolean }[][];
  /** The page's language: texts' areas are kept per language. */
  lang?: string | null;
  /**
   * The customer's texts to try in place (owner, 2026-12-19): each with what the card shows now and its limit. The page
   * is drawn again with what the owner types (`try`), exactly as it prints; nothing typed is saved.
   */
  live?: LiveField[];
  /**
   * The invitation's arrangement being edited (owner, 2026-12-08): `phone` is kept as `invitation~phone` and starts as a
   * copy of the computer one. In the phone view this editor runs inside a phone-sized frame (`PhoneStage`) and draws its
   * toolbar on the page around it.
   */
  screen?: Screen | null;
  /**
   * One arrangement of the invitation for every screen (wedding, engagement, Nishani, newborn and graduation designs,
   * owner 2026-12-29, `ONE_LAYOUT_SECTIONS`): the Computer and Phone views show and change the same one, and an older
   * phone arrangement is drawn into it (`foldPhone`) and let go when it is saved.
   */
  one?: boolean;
  /** A line about this view (which language's arrangement this is). */
  note?: string | null;
}) {
  const areaKey = areaLang(lang);
  // A surface's state here: the invitation on a phone, or the card with two QR codes.
  const stateOf = useCallback(
    (surface: string) =>
      surface === "invitation"
        ? !one && screen === "phone"
          ? PHONE_VARIANT
          : null
        : variant,
    [variant, screen, one],
  );
  // Where a surface's changes are kept: its own arrangement for this language and state (owner, 2026-12-08).
  const slot = useCallback(
    (surface: string) => slotKey(surface, areaKey, stateOf(surface)),
    [areaKey, stateOf],
  );
  // What a surface shows until it is changed here: its own arrangement, else the one it follows (the one-QR card, the
  // computer's, the Arabic one: `slotChain`). The first change makes this language's (and state's) own, from it.
  const view = useCallback(
    (all: AssetEdits, surface: string) =>
      editsFor(all, surface, stateOf(surface), areaKey) ?? {},
    [areaKey, stateOf],
  );
  // The slot whose entry a piece shows here: this language's (and state's) own, else the nearest language above with
  // one, else English's (the top).
  const holder = useCallback(
    (all: AssetEdits, surface: string, key: string) => {
      const state = stateOf(surface);
      const levels = langLevels(areaKey).reverse();
      for (const v of state ? [state, null] : [null])
        for (const l of levels)
          if (all[slotKey(surface, l, v)]?.[key]) return slotKey(surface, l, v);
      return slotKey(surface, "en", null);
    },
    [areaKey, stateOf],
  );
  // In the phone view the toolbar is drawn on the page around the phone frame (same site, so it can).
  const host = useSyncExternalStore(
    noop,
    () =>
      screen === "phone" && window.parent !== window ? window.parent : window,
    () => null,
  );
  const [edits, setEdits] = useState<AssetEdits>(() =>
    one ? foldPhone(initial) : initial,
  );
  // The older phone arrangements drawn into the one arrangement: emptied when the invitation is saved.
  const phoneSlots = one
    ? Object.keys(initial).filter((k) => /^invitation(@[a-z]+)?~phone$/.test(k))
    : [];
  const [frames, setFrames] = useState<Frame[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  // «Attach under…» pressed: the next piece clicked is the one the picked piece goes under.
  const [attaching, setAttaching] = useState<{
    surface: string;
    key: string;
  } | null>(null);
  const attachingRef = useRef(attaching);
  useEffect(() => {
    attachingRef.current = attaching;
  }, [attaching]);
  const [guide, setGuide] = useState<Guide | null>(null);
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<{
    surface: string;
    key: string;
  } | null>(null);
  const [boxes, setBoxes] = useState<Box[]>([]);
  // The «Pieces» list and the «Which piece?» menu (owner, 2026-12-28): every piece reachable by its name.
  const [rows, setRows] = useState<Row[]>([]);
  const [listOpen, setListOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hover, setHover] = useState<{ surface: string; key: string } | null>(
    null,
  );
  const [menu, setMenu] = useState<{
    x: number;
    y: number;
    items: { surface: string; key: string }[];
  } | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">(
    "idle",
  );
  const [using, setUsing] = useState(false);
  // «Hide the editor» (owner, 2026-12-11: it sometimes hides what is under it): the panel folds into a small button;
  // pieces can still be picked, dragged and moved with the keys. H folds and unfolds it.
  const [folded, setFolded] = useState(false);
  // The small editor (owner, 2026-12-22): one thin strip of buttons, the help text only on «?». Remembered per browser.
  const [compact, setCompactState] = useState(() => {
    try {
      return (
        typeof window === "undefined" ||
        localStorage.getItem("bahja.arranger.compact") !== "0"
      );
    } catch {
      return true;
    }
  });
  const setCompact = (on: boolean) => {
    setCompactState(on);
    try {
      localStorage.setItem("bahja.arranger.compact", on ? "1" : "0");
    } catch {}
  };
  // The texts being tried (owner, 2026-12-19): typed in place, the page drawn again with them; never saved.
  const router = useRouter();
  const [typed, setTyped] = useState<Record<string, string>>(() =>
    Object.fromEntries(live.map((f) => [f.key, f.value])),
  );
  const typedRef = useRef(typed);
  const [liveBoxes, setLiveBoxes] = useState<LiveBox[]>([]);
  const [typing, setTyping] = useState<LiveBox | null>(null);
  const liveKey = live.map((f) => `${f.key}:${f.max}`).join("|");
  const upgraded = useRef(false);
  const editsRef = useRef(edits);
  const boxesRef = useRef<Box[]>([]);
  const selectedRef = useRef(selected);
  const overlay = useRef<HTMLDivElement>(null);
  const qrKey = qr.join("|");
  // Drawn only in the browser, over the whole page.
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

  const surfaceEl = (name: string) =>
    Array.from(
      document.querySelectorAll<HTMLElement>(`[data-asset-surface="${name}"]`),
    ).find((s) => !s.closest("[data-asset-offpage]")) ?? null;

  // Applies the current changes (as the real card will show them) and measures where every piece is now.
  const measure = useCallback(() => {
    let all = editsRef.current;
    // Invitation pieces saved under their older names (before names carried their place) take today's names, once,
    // as the page first shows (the cover, as when they were saved); saving keeps them.
    const inv =
      !upgraded.current && slot("invitation") === "invitation"
        ? document.querySelector('[data-asset-surface="invitation"]')
        : null;
    if (inv && all.invitation) {
      upgraded.current = true;
      const { edits: now, changed } = upgradeNames(
        inv,
        all.invitation,
        qrKey.split("|").map((x) => x || null),
      );
      if (changed) {
        all = { ...all, invitation: now };
        editsRef.current = all;
        setEdits(all);
        setDirty((d) => new Set(d).add("invitation"));
      }
    }
    // The applier reads `surface~variant` itself; a text larger than its frame gets smaller letters, as printed.
    applyAll(all, {
      qr: qrKey.split("|").map((x) => x || null),
      variant,
      lang: areaKey,
      fit: true,
      screen: screen === "phone" ? "phone" : "computer",
      one,
    });
    const next: Box[] = [];
    const nextFrames: Frame[] = [];
    const nextLinks: Link[] = [];
    const nextRows: Row[] = [];
    // QR codes' places measured now, by the slot that keeps them.
    const measured: Record<string, Record<string, Area>> = {};
    const sel = selectedRef.current;
    for (const surface of Array.from(
      document.querySelectorAll<HTMLElement>("[data-asset-surface]"),
    )) {
      if (surface.closest("[data-asset-offpage]")) continue;
      const name = surface.dataset.assetSurface!;
      const mine = view(all, name);
      const pieces = findPieces(
        surface,
        qrKey.split("|").map((x) => x || null),
      );
      const counts: Record<string, number> = {};
      const row = (key: string, kind: Kind, el: HTMLElement | null) => {
        const e = mine[key];
        nextRows.push({
          surface: name,
          key,
          kind,
          label: pieceLabel(key, kind, el, labels, counts),
          hidden: Boolean(e?.h),
          el,
        });
      };
      for (const p of pieces)
        row(
          p.key,
          p.kind,
          mine[p.key]?.to
            ? document.querySelector<HTMLElement>(
                `[data-asset-clone="${CSS.escape(`${name}|${p.key}`)}"]`,
              )
            : p.el,
        );
      for (const [key, e] of Object.entries(mine))
        if (copyOf(key) && e.to) {
          const base = copyOf(key)!;
          row(
            key,
            pieces.find((p) => p.key === base)?.kind ??
              (base.startsWith("b:") ? "block" : "deco"),
            document.querySelector<HTMLElement>(
              `[data-asset-clone="${CSS.escape(`${name}|${key}`)}"]`,
            ),
          );
        }
      const add = (key: string, kind: Kind, el: Element | null) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (
          Math.max(r.width, r.height) < 1 ||
          r.bottom < 0 ||
          r.top > window.innerHeight
        )
          return;
        // A tiny piece (a thin line, the Arabic «و») gets a box big enough to grab, around its middle.
        const w = Math.max(r.width, 12);
        const h = Math.max(r.height, 12);
        next.push({
          surface: name,
          key,
          kind,
          left: r.left + (r.width - w) / 2,
          top: r.top + (r.height - h) / 2,
          width: w,
          height: h,
        });
      };
      const sr = surface.getBoundingClientRect();
      for (const p of pieces) {
        const e = mine[p.key];
        // A text in the owner's own frame: the frame as drawn (its areas aren't measured while it has one).
        if (p.kind === "text" && e?.b) {
          const el = e.to
            ? document.querySelector(
                `[data-asset-clone="${CSS.escape(`${name}|${p.key}`)}"]`,
              )
            : p.el;
          if (el)
            nextFrames.push(
              ownFrame(
                name,
                p.key,
                el,
                e,
                e.to
                  ? shareUnit(surfaceEl(e.to) ?? surface)
                  : pieceUnit(surface, el as HTMLElement),
              ),
            );
        }
        // A card's QR code: where it is drawn is recorded once, and it is held there on every card whatever the
        // texts' length and language (`pinInPlace`; owner, 2026-12-07).
        else if (pinned(name, p.kind) && !e?.to && !e?.a && areaKey) {
          const now = measureArea(p.el, surface, e);
          if (now) (measured[holder(all, name, p.key)] ??= {})[p.key] = now;
        }
        // Texts' areas (the room each has).
        else if (p.kind === "text" && !e?.to) {
          // The invitation's measured areas are no longer used (`INVITATION_REF`): its texts show the room they take.
          const area = name === "invitation" ? undefined : areaFor(e, areaKey);
          if (area) {
            const lim = areaLimit(area, e);
            const s = e?.s ?? 1;
            nextFrames.push({
              id: `${name}|${p.key}`,
              surface: name,
              key: p.key,
              s,
              sw: sr.width,
              cx: sr.left + (area[0] + (e?.x ?? 0)) * sr.width,
              cy:
                sr.top + (area[1] + (e?.y ?? 0) + followShift(p.el)) * sr.width,
              width: lim.w * s * sr.width,
              height: lim.h * s * sr.width,
              r: e?.r ?? 0,
            });
          } else {
            // Never measured (owner, 2026-12-19: no «Longest texts»): the room it takes now, a frame to drag into its box.
            const r = p.el.getBoundingClientRect();
            const s = e?.s ?? 1;
            if (r.width > 1 && r.height > 1)
              nextFrames.push({
                id: `${name}|${p.key}`,
                surface: name,
                key: p.key,
                s,
                sw: pieceUnit(surface, p.el),
                cx: r.left + r.width / 2,
                cy: r.top + r.height / 2,
                width: r.width,
                height: r.height,
                r: 0,
              });
          }
        }
        // A piece sent to the other side is shown (and moved) where it now is.
        add(
          p.key,
          p.kind,
          mine[p.key]?.to
            ? document.querySelector(
                `[data-asset-clone="${CSS.escape(`${name}|${p.key}`)}"]`,
              )
            : p.el,
        );
      }
      // Groups the owner moved or picked.
      for (const key of new Set([
        ...Object.keys(mine).filter((k) => k.startsWith("b:")),
        ...(sel?.surface === name && sel.key.startsWith("b:") ? [sel.key] : []),
      ])) {
        const el = mine[key]?.to
          ? document.querySelector(
              `[data-asset-clone="${CSS.escape(`${name}|${key}`)}"]`,
            )
          : resolvePiece(surface, key, pieces);
        add(key, "block", el);
        const e = mine[key];
        if (el && e?.b)
          nextFrames.push(
            ownFrame(
              name,
              key,
              el,
              e,
              e.to
                  ? shareUnit(surfaceEl(e.to) ?? surface)
                  : pieceUnit(surface, el as HTMLElement),
            ),
          );
      }
      // Copies (owner, 2026-12-22): shown, and moved, where they are drawn.
      for (const [key, e] of Object.entries(mine)) {
        if (!copyOf(key) || !e.to) continue;
        const el = document.querySelector(
          `[data-asset-clone="${CSS.escape(`${name}|${key}`)}"]`,
        );
        const base = copyOf(key)!;
        add(
          key,
          pieces.find((p) => p.key === base)?.kind ??
            (base.startsWith("b:") ? "block" : "deco"),
          el,
        );
        if (el && e.b)
          nextFrames.push(
            ownFrame(
              name,
              key,
              el,
              e,
              shareUnit(surfaceEl(e.to) ?? surface),
            ),
          );
      }
      // Attached pieces: a line from the piece above's last line to theirs.
      for (const [key, e] of Object.entries(mine)) {
        if (!e.k || e.to) continue;
        const el = resolvePiece(surface, key, pieces);
        const above = resolvePiece(surface, e.k, pieces);
        const a = above && inkBox(above);
        const b = el && inkBox(el);
        if (!a || !b || !el) continue;
        const r = el.getBoundingClientRect();
        nextLinks.push({
          id: `${name}|${key}`,
          x: r.left + r.width / 2,
          y1: a.bottom,
          y2: b.top,
        });
      }
      // The text picked has a frame to drag even before it has an area or a frame of its own: the room it takes now.
      if (
        sel?.surface === name &&
        !nextFrames.some((f) => f.id === `${name}|${sel.key}`) &&
        /^(?:[tb]:)/.test(sel.key)
      ) {
        const e = mine[sel.key];
        const el = e?.to
          ? document.querySelector<HTMLElement>(
              `[data-asset-clone="${CSS.escape(`${name}|${sel.key}`)}"]`,
            )
          : resolvePiece(surface, sel.key, pieces);
        if (el) {
          const r = el.getBoundingClientRect();
          const sc = e?.s ?? 1;
          const lay = el as HTMLElement;
          nextFrames.push({
            id: `${name}|${sel.key}`,
            surface: name,
            key: sel.key,
            s: sc,
            sw: pieceUnit(surface, lay),
            cx: r.left + r.width / 2,
            cy: r.top + r.height / 2,
            width:
              (lay.offsetWidth || r.width) *
              sc *
              (sr.width / (surface.offsetWidth || sr.width)),
            height:
              (lay.offsetHeight || r.height) *
              sc *
              (sr.width / (surface.offsetWidth || sr.width)),
            r: e?.r ?? 0,
          });
        }
      }
    }
    // Groups first (under), then decorations, texts and QR codes (on top, easier to pick).
    // Larger pieces under smaller ones (owner, 2026-12-11: pieces under a large text's box could not be picked), so
    // every piece has a part to click; the same size: groups, decorations, texts, then QR codes on top.
    const order: Kind[] = ["block", "deco", "text", "qr"];
    next.sort(
      (a, b) =>
        b.width * b.height - a.width * a.height ||
        order.indexOf(a.kind) - order.indexOf(b.kind),
    );
    boxesRef.current = next;
    setBoxes(next);
    setRows(nextRows);
    if (live.length)
      setLiveBoxes(
        findLive(
          live.map((f) => ({
            key: f.key,
            text: typedRef.current[f.key] ?? f.value,
          })),
        ),
      );
    setFrames(nextFrames);
    setLinks(nextLinks);
    // A QR code's place is kept with the slot that holds it (so recording it makes no language its own).
    const at = Object.keys(measured);
    if (at.length) {
      const merged: AssetEdits = { ...editsRef.current };
      for (const k of at) {
        const pieces = { ...(merged[k] ?? {}) };
        for (const [key, area] of Object.entries(measured[k]!)) {
          const e = pieces[key] ?? NEUTRAL;
          pieces[key] = { ...e, a: { ...(e.a ?? {}), [areaKey!]: area } };
        }
        merged[k] = pieces;
      }
      editsRef.current = merged;
      setEdits(merged);
      setDirty((d) => new Set([...d, ...at]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `live` is read through `liveKey`
  }, [qrKey, slot, view, holder, variant, areaKey, screen, one, liveKey]);

  useEffect(() => {
    editsRef.current = edits;
    selectedRef.current = selected;
    const frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [edits, selected, measure]);

  useEffect(() => {
    let frame = 0;
    const soon = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          measure();
        });
    };
    const mo = new MutationObserver((records) => {
      // Our own outlines and the copies on the other side changing is not the design changing.
      if (
        records.every(
          (r) =>
            overlay.current?.contains(r.target) ||
            (r.target as Element).closest?.("[data-asset-clone]") ||
            (r.type === "childList" &&
              [...r.addedNodes, ...r.removedNodes].every(
                (n) => (n as HTMLElement).dataset?.assetClone,
              )),
        )
      )
        return;
      soon();
    });
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "src", "hidden", "data-stage", "data-state"],
    });
    window.addEventListener("scroll", soon, true);
    window.addEventListener("resize", soon);
    // Texts change size when their fonts arrive.
    document.fonts?.addEventListener("loadingdone", soon);
    const tick = window.setInterval(soon, 900);
    return () => {
      mo.disconnect();
      window.removeEventListener("scroll", soon, true);
      window.removeEventListener("resize", soon);
      document.fonts?.removeEventListener("loadingdone", soon);
      window.clearInterval(tick);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [measure]);

  const current = selected
    ? (view(edits, selected.surface)[selected.key] ?? NEUTRAL)
    : null;

  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      if (
        e.target instanceof Element &&
        e.target.closest("[data-arranger-menu]")
      )
        return;
      setMenu(null);
      setHover(null);
    };
    window.addEventListener("pointerdown", close, true);
    window.addEventListener("keydown", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("pointerdown", close, true);
      window.removeEventListener("keydown", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [menu]);

  const change = useCallback(
    (surface: string, key: string, f: (e: AssetEdit) => AssetEdit) => {
      const at = slot(surface);
      // The two-QR card keeps only the pieces moved on it (owner, 2026-12-12): the others follow the one-QR card.
      const two = stateOf(surface) === PHOTOS_VARIANT;
      const twoKey =
        !two && surface !== "invitation"
          ? slotKey(surface, areaKey, PHOTOS_VARIANT)
          : null;
      // (Looked at now, so the two-QR card's slot is saved too when its copy is let go.)
      const cur = editsRef.current;
      const before = twoKey ? cur[twoKey]?.[key] : undefined;
      const freed = Boolean(
        twoKey && before && same(before, view(cur, surface)[key] ?? NEUTRAL),
      );
      setEdits((all) => {
        const shown = view(all, surface);
        const was = shown[key] ?? NEUTRAL;
        const now = f(was);
        // Piece by piece (owner, 2026-12-19): this language (and state) keeps only the pieces moved in it; the others
        // follow the languages above it (and the one-QR card). A piece placed as it would show without its own entry
        // here follows them again.
        const pieces = { ...(all[at] ?? {}) };
        const size = Math.round((now.f ?? 1) * 1000) / 1000;
        // A text's area stays with it.
        const a = now.a ?? was.a;
        const rest = { ...pieces };
        delete rest[key];
        const follows = view({ ...all, [at]: rest }, surface)[key] ?? NEUTRAL;
        if (
          same(now, follows) &&
          JSON.stringify(a ?? null) === JSON.stringify(follows.a ?? null)
        )
          delete pieces[key];
        else
          pieces[key] = {
            x: round(now.x),
            y: round(now.y),
            s: Math.round(now.s * 1000) / 1000,
            r: Math.round(now.r * 10) / 10,
            ...(size !== 1 ? { f: size } : {}),
            ...(now.to ? { to: now.to } : {}),
            ...(a ? { a } : {}),
            ...(now.b
              ? { b: [round(now.b[0]), round(now.b[1])] as [number, number] }
              : {}),
            ...(now.ah ? { ah: now.ah } : {}),
            ...(now.av ? { av: now.av } : {}),
            ...(now.k ? { k: now.k, g: round(now.g ?? 0) } : {}),
            ...(now.h ? { h: true as const } : {}),
          };
        const next = { ...all, [at]: pieces };
        // Moved on the one-QR card: the two-QR card's copy of it (placed as it was here) follows it again.
        const copy = twoKey ? all[twoKey]?.[key] : undefined;
        if (twoKey && copy && same(copy, was)) {
          const rest = { ...all[twoKey] };
          delete rest[key];
          next[twoKey] = rest;
        }
        return next;
      });
      setDirty((d) => {
        const n = new Set(d).add(at);
        if (freed && twoKey) n.add(twoKey);
        return n;
      });
      setStatus("idle");
    },
    [slot, view, stateOf, areaKey],
  );

  /** Sends a piece to the card's other side (at the same spot there), or brings it back where the design put it. */
  const flip = (
    surface: string,
    key: string,
    at?: { left: number; top: number },
    dest?: string,
  ) => {
    const other = otherSide(surface);
    const home = surfaceEl(surface);
    // A copy goes to the side it is dropped on, or the button takes it to the side it isn't on; placed by its corner.
    if (copyOf(key)) {
      const e = view(editsRef.current, surface)[key];
      const to = dest ?? (e?.to === other ? surface : other);
      const from = e?.to ? surfaceEl(e.to) : null;
      const target = to ? surfaceEl(to) : null;
      const el = document.querySelector(
        `[data-asset-clone="${CSS.escape(`${surface}|${key}`)}"]`,
      );
      if (!e?.to || !to || !from || !target || !el) return;
      const r = at ?? el.getBoundingClientRect();
      const t = target.getBoundingClientRect();
      const f = from.getBoundingClientRect();
      const left = at
        ? r.left - t.left
        : ((r.left - f.left) / f.width) * t.width;
      const top = at ? r.top - t.top : ((r.top - f.top) / f.height) * t.height;
      const w = el.getBoundingClientRect().width;
      change(surface, key, (x) => ({
        ...x,
        to,
        x: clamp(left, 0, t.width - Math.min(w, t.width)) / t.width,
        y: clamp(top, 0, t.height - 8) / t.width,
      }));
      return;
    }
    if (!other || !home) return;
    const target = surfaceEl(other);
    const e = view(editsRef.current, surface)[key] ?? NEUTRAL;
    const pieces = findPieces(home, qr);
    const el = resolvePiece(home, key, pieces);
    if (!target || !el) return;
    if (!e.to) {
      const r = at ?? el.getBoundingClientRect();
      const t = target.getBoundingClientRect();
      const h = home.getBoundingClientRect();
      // Dropped: where it was dropped; otherwise the same spot (as shares of each side's size).
      const left = at
        ? r.left - t.left
        : ((r.left - h.left) / h.width) * t.width;
      const top = at ? r.top - t.top : ((r.top - h.top) / h.height) * t.height;
      const w = el.getBoundingClientRect().width;
      change(surface, key, (x) => ({
        ...x,
        to: other,
        x: clamp(left, 0, t.width - Math.min(w, t.width)) / t.width,
        y: clamp(top, 0, t.height - 8) / t.width,
      }));
    } else {
      // Back home: at the spot where it was dropped (as a shift from where the design puts it), or where the design puts it.
      el.style.visibility = "";
      const natural = el.getBoundingClientRect();
      const w = shareUnit(home);
      change(surface, key, (x) =>
        at
          ? {
              s: x.s,
              r: x.r,
              x: (at.left - natural.left) / w,
              y: (at.top - natural.top) / w,
            }
          : { ...NEUTRAL, s: x.s, r: x.r },
      );
    }
  };

  /**
   * A copy of the piece picked (owner, 2026-12-22): a piece of its own, on the same side, a little lower and to the
   * side, the same size, turn, letters and frame; picked at once to move it.
   */
  const copyPiece = () => {
    const sel = selectedRef.current;
    if (!sel) return;
    const e = view(editsRef.current, sel.surface)[sel.key] ?? NEUTRAL;
    const side = e.to ?? sel.surface;
    const home = surfaceEl(sel.surface);
    const target = surfaceEl(side);
    const el = e.to
      ? document.querySelector<HTMLElement>(
          `[data-asset-clone="${CSS.escape(`${sel.surface}|${sel.key}`)}"]`,
        )
      : home && resolvePiece(home, sel.key, findPieces(home, qr));
    if (!target || !el) return;
    const t = target.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    // Its own box (before its size and turn, which the copy keeps), around the same centre, then a little aside.
    const k = t.width / (target.offsetWidth || t.width);
    const w = (el.offsetWidth || r.width) * k;
    const h = (el.offsetHeight || r.height) * k;
    const gap = 0.03 * t.width;
    const left = clamp(
      r.left + r.width / 2 - w / 2 - t.left + gap,
      0,
      Math.max(0, t.width - Math.min(w, t.width)),
    );
    const top = clamp(
      r.top + r.height / 2 - h / 2 - t.top + gap,
      0,
      Math.max(0, t.height - 8),
    );
    const key = nextCopyKey(editsRef.current, sel.surface, sel.key);
    change(sel.surface, key, () => ({
      x: left / t.width,
      y: top / t.width,
      s: e.s,
      r: e.r,
      ...(e.f ? { f: e.f } : {}),
      ...(e.b ? { b: e.b } : {}),
      ...(e.ah ? { ah: e.ah } : {}),
      ...(e.av ? { av: e.av } : {}),
      to: side,
    }));
    setSelected({ surface: sel.surface, key });
  };

  // Keyboard: arrows move (Shift: further), - and + resize, [ and ] turn.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // While the page is in use its own keys (scrolling) work as usual.
      if (e.key === "Escape" && attachingRef.current) {
        setAttaching(null);
        return;
      }
      if (
        !selected ||
        using ||
        (e.target as HTMLElement).closest("input, textarea, [contenteditable]")
      )
        return;
      const step = e.shiftKey ? 0.01 : 0.002;
      const map: Record<string, (x: AssetEdit) => AssetEdit> = {
        ArrowLeft: (x) => ({ ...x, x: x.x - step }),
        ArrowRight: (x) => ({ ...x, x: x.x + step }),
        ArrowUp: (x) => down(x, -step),
        ArrowDown: (x) => down(x, step),
        "-": (x) => ({ ...x, s: Math.max(0.2, x.s - 0.02) }),
        "+": (x) => ({ ...x, s: Math.min(4, x.s + 0.02) }),
        "=": (x) => ({ ...x, s: Math.min(4, x.s + 0.02) }),
        "[": (x) => ({ ...x, r: x.r - 1 }),
        "]": (x) => ({ ...x, r: x.r + 1 }),
      };
      const f = map[e.key];
      if (!f) return;
      e.preventDefault();
      change(selected.surface, selected.key, f);
    };
    // The keys work wherever the owner last clicked: the phone frame or the toolbar around it.
    const wins = host && host !== window ? [window, host] : [window];
    for (const w of wins) w.addEventListener("keydown", onKey);
    return () => {
      for (const w of wins) w.removeEventListener("keydown", onKey);
    };
  }, [selected, change, using, host]);

  useEffect(() => {
    if (!host) return;
    const wins = host === window ? [window] : [window, host];
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() !== "h" ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target as HTMLElement).closest?.(
          "input, textarea, [contenteditable]",
        )
      )
        return;
      setFolded((f) => !f);
    };
    for (const w of wins) w.addEventListener("keydown", onKey);
    return () => {
      for (const w of wins) w.removeEventListener("keydown", onKey);
    };
  }, [host]);

  // Typing in a text: the page is drawn again with it a moment after the last key (exactly as it prints).
  useEffect(() => {
    typedRef.current = typed;
    if (!live.length) return;
    const changed = live.some((f) => (typed[f.key] ?? f.value) !== f.value);
    const t = window.setTimeout(() => {
      const url = new URL(window.location.href);
      const values: Record<string, string> = {};
      const probe: {
        values?: Record<string, string>;
        title?: string;
        message?: string;
      } = {};
      for (const f of live) {
        const v = typed[f.key] ?? f.value;
        if (f.key === "@title") probe.title = v;
        else if (f.key === "@message") probe.message = v;
        else values[f.key] = v;
      }
      if (Object.keys(values).length) probe.values = values;
      const next = JSON.stringify(probe);
      if (
        url.searchParams.get("try") === next ||
        (!changed && !url.searchParams.has("try"))
      )
        return;
      url.searchParams.set("try", next);
      router.replace(`${url.pathname}${url.search}`, { scroll: false });
    }, 350);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `live` is read through `liveKey`
  }, [typed, liveKey, router]);

  /** Opens the text box over a text to try: at the place double-clicked, or its first place. */
  const openTyping = (key: string, at?: { x: number; y: number }) => {
    const places = liveBoxes.filter((b) => b.key === key);
    const box =
      (at &&
        places.find(
          (b) =>
            at.x >= b.left &&
            at.x <= b.left + b.width &&
            at.y >= b.top &&
            at.y <= b.top + b.height,
        )) ??
      places[0];
    if (box) setTyping(box);
  };

  const startDrag = (e: React.PointerEvent<HTMLButtonElement>, picked: Box) => {
    e.preventDefault();
    const pending = attachingRef.current;
    if (pending) {
      attachUnder(pending, picked);
      return;
    }
    // Measure again now: a font or picture that finished loading since the last look moves pieces, and snapping from an
    // old box puts the piece off the line its guide shows.
    measure();
    const box =
      boxesRef.current.find(
        (b) => b.surface === picked.surface && b.key === picked.key,
      ) ?? picked;
    setSelected({ surface: box.surface, key: box.key });
    const start = {
      x: e.clientX,
      y: e.clientY,
      edit: view(editsRef.current, box.surface)[box.key] ?? NEUTRAL,
    };
    // Shifts are shares of the width of the side the piece is on now.
    const on = start.edit.to ?? box.surface;
    const onEl = surfaceEl(on);
    const w = onEl
      ? start.edit.to
        ? shareUnit(onEl)
        : pieceUnit(onEl, resolvePiece(onEl, box.key, findPieces(onEl, qr)))
      : 1;
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    let moved = false;
    // Snap guides (owner, 2026-12-04): the side's edges and middle, and every other piece's edges and centre on it.
    const area = surfaceEl(on)?.getBoundingClientRect();
    const lines = { x: [] as number[], y: [] as number[] };
    if (area) {
      lines.x.push(area.left, area.left + area.width / 2, area.right);
      lines.y.push(area.top, area.top + area.height / 2, area.bottom);
      for (const b of boxesRef.current) {
        if (
          (b.surface === box.surface && b.key === box.key) ||
          b.left + b.width < area.left ||
          b.left > area.right ||
          b.top + b.height < area.top ||
          b.top > area.bottom
        )
          continue;
        lines.x.push(b.left, b.left + b.width / 2, b.left + b.width);
        lines.y.push(b.top, b.top + b.height / 2, b.top + b.height);
      }
    }
    /** The nearest line to any of `edges` (moved by `d`), as the shift that puts it there, or null. */
    const snap = (edges: number[], d: number, to: number[]) => {
      let best: { d: number; at: number } | null = null;
      for (const edge of edges)
        for (const l of to) {
          const gap = l - (edge + d);
          if (
            Math.abs(gap) <= SNAP &&
            (!best || Math.abs(gap) < Math.abs(best.d - d))
          )
            best = { d: d + gap, at: l };
        }
      return best;
    };
    const move = (ev: PointerEvent) => {
      moved = true;
      let dx = ev.clientX - start.x;
      let dy = ev.clientY - start.y;
      // Alt: free (no snapping).
      const sx =
        area && !ev.altKey
          ? snap(
              [box.left, box.left + box.width / 2, box.left + box.width],
              dx,
              lines.x,
            )
          : null;
      const sy =
        area && !ev.altKey
          ? snap(
              [box.top, box.top + box.height / 2, box.top + box.height],
              dy,
              lines.y,
            )
          : null;
      if (sx) dx = sx.d;
      if (sy) dy = sy.d;
      setGuide(
        area && (sx || sy)
          ? { x: sx?.at ?? null, y: sy?.at ?? null, area }
          : null,
      );
      // An attached piece: up and down is its gap under the piece above.
      change(box.surface, box.key, () =>
        start.edit.k
          ? {
              ...start.edit,
              x: start.edit.x + dx / w,
              g: (start.edit.g ?? 0) + dy / w,
            }
          : {
              ...start.edit,
              x: start.edit.x + dx / w,
              y: start.edit.y + dy / w,
            },
      );
    };
    const up = (ev: PointerEvent) => {
      setGuide(null);
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", up);
      target.removeEventListener("pointercancel", up);
      if (!moved) {
        // Several pieces here (owner, 2026-12-28): «Which piece?», the pieces under the pointer, the top one first.
        const here = boxesRef.current
          .filter(
            (b) =>
              ev.clientX >= b.left &&
              ev.clientX <= b.left + b.width &&
              ev.clientY >= b.top &&
              ev.clientY <= b.top + b.height,
          )
          .reverse();
        if (here.length > 1)
          setMenu({
            x: ev.clientX,
            y: ev.clientY,
            items: here.map((b) => ({ surface: b.surface, key: b.key })),
          });
        return;
      }
      // Dropped on the card's other side: the piece goes there (or comes back home).
      const under = document
        .elementsFromPoint(ev.clientX, ev.clientY)
        .map((n) => n.closest<HTMLElement>("[data-asset-surface]"))
        .find((s) => s && !s.closest("[data-asset-offpage]"));
      const dropped = under?.dataset.assetSurface;
      if (
        dropped &&
        dropped !== on &&
        (dropped === otherSide(box.surface) || dropped === box.surface)
      ) {
        flip(
          box.surface,
          box.key,
          {
            left: box.left + (ev.clientX - start.x),
            top: box.top + (ev.clientY - start.y),
          },
          dropped,
        );
      }
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", up);
    target.addEventListener("pointercancel", up);
  };

  /**
   * Dragging one of a text's frame's squares (owner, 2026-12-11): the sides it holds move with the pointer, the others
   * stay; the text's frame becomes the owner's own (`AssetEdit.b`).
   */
  const startResize = (
    ev: React.PointerEvent<HTMLElement>,
    f: Frame,
    hx: number,
    hy: number,
  ) => {
    ev.preventDefault();
    ev.stopPropagation();
    const start = {
      x: ev.clientX,
      y: ev.clientY,
      edit: view(editsRef.current, f.surface)[f.key] ?? NEUTRAL,
    };
    const unit = (start.edit.s || 1) * f.sw;
    const w0 = start.edit.b ? start.edit.b[0] * unit : f.width;
    const h0 = start.edit.b ? start.edit.b[1] * unit : f.height;
    const rad = (f.r * Math.PI) / 180;
    const [cos, sin] = [Math.cos(rad), Math.sin(rad)];
    const target = ev.currentTarget;
    target.setPointerCapture(ev.pointerId);
    const move = (e: PointerEvent) => {
      const dX = e.clientX - start.x;
      const dY = e.clientY - start.y;
      // Along the frame's own sides (it may be turned).
      const u = dX * cos + dY * sin;
      const v = -dX * sin + dY * cos;
      const w = Math.max(12, w0 + hx * u);
      const h = Math.max(8, h0 + hy * v);
      let dx: number;
      let dy: number;
      if (start.edit.to) {
        // A copy on the other side is placed by its top-left corner.
        dx = hx < 0 ? w0 - w : 0;
        dy = hy < 0 ? h0 - h : 0;
      } else {
        // Placed by its centre: half the change, towards the side dragged.
        const lx = (hx * (w - w0)) / 2;
        const ly = (hy * (h - h0)) / 2;
        dx = lx * cos - ly * sin;
        dy = lx * sin + ly * cos;
      }
      change(f.surface, f.key, () => ({
        ...start.edit,
        b: [w / unit, h / unit],
        x: start.edit.x + dx / f.sw,
        y: start.edit.y + dy / f.sw,
      }));
    };
    const up = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", up);
      target.removeEventListener("pointercancel", up);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", up);
    target.addEventListener("pointercancel", up);
  };

  /**
   * Attaches the piece picked under the piece clicked (owner, 2026-12-16), with the gap between them as they are drawn
   * now: from then on it goes up and down with that piece's text. Not under itself, a QR code, a piece on the other side,
   * or a piece already under it (a loop).
   */
  const attachUnder = (piece: { surface: string; key: string }, under: Box) => {
    setAttaching(null);
    if (
      under.surface !== piece.surface ||
      under.key === piece.key ||
      !attachable(under.key)
    )
      return;
    const mine = view(editsRef.current, piece.surface);
    if (mine[under.key]?.to) return;
    for (
      let k: string | undefined = under.key, n = 0;
      k && n < 20;
      k = mine[k]?.k, n++
    )
      if (k === piece.key) return;
    const home = surfaceEl(piece.surface);
    if (!home) return;
    const pieces = findPieces(home, qr);
    const el = resolvePiece(home, piece.key, pieces);
    const above = resolvePiece(home, under.key, pieces);
    const g = el && above ? gapBetween(home, above, el) : null;
    if (g === null) return;
    change(piece.surface, piece.key, (x) => ({ ...x, k: under.key, g }));
  };

  /** Lets an attached piece go: it stays where it is drawn now, placed by itself again. */
  const detach = () => {
    if (!selected) return;
    const home = surfaceEl(selected.surface);
    const el = home && resolvePiece(home, selected.key, findPieces(home, qr));
    const shift = el ? followShift(el) : 0;
    nudge((x) => {
      const rest = { ...x, y: x.y + shift };
      delete rest.k;
      delete rest.g;
      return rest;
    });
  };

  const saveAll = async () => {
    setStatus("saving");
    let ok = true;
    for (const at of dirty)
      ok = (await save(at, edits[at] ?? {}).catch(() => false)) && ok;
    // The older phone arrangement is in the one arrangement now (`one`): let go of it.
    if (ok && [...dirty].some((at) => at.startsWith("invitation")))
      for (const at of phoneSlots)
        ok = (await save(at, {}).catch(() => false)) && ok;
    setStatus(ok ? "saved" : "failed");
    if (ok) setDirty(new Set());
  };

  const pickGroup = () => {
    if (!selected) return;
    const home = surfaceEl(selected.surface);
    const el = home && resolvePiece(home, selected.key, findPieces(home, qr));
    const group = home && el ? blockAround(home, el) : null;
    if (group) setSelected({ surface: selected.surface, key: group.key });
  };

  const nudge = (f: (x: AssetEdit) => AssetEdit) =>
    selected && change(selected.surface, selected.key, f);
  /** Picks a piece from the list or the menu, brought into sight if it is off the screen. */
  const pick = (surface: string, key: string) => {
    setSelected({ surface, key });
    setMenu(null);
    const el = rows.find((r) => r.surface === surface && r.key === key)?.el;
    const r = el?.getBoundingClientRect();
    if (el && r && (r.bottom < 60 || r.top > window.innerHeight - 20))
      el.scrollIntoView({ block: "center" });
  };
  const rowOf = (surface: string, key: string) =>
    rows.find((r) => r.surface === surface && r.key === key);
  const sideName = (surface: string) =>
    /:front$/.test(surface)
      ? labels.sideFront
      : /:back$/.test(surface)
        ? labels.sideBack
        : surface;
  const shown = query.trim()
    ? rows.filter((r) =>
        r.label.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : rows;
  const hoverBox = hover
    ? boxes.find((b) => b.surface === hover.surface && b.key === hover.key)
    : undefined;
  // The letters' size: texts, groups of texts, and QR codes' captions.
  const selKind = selected
    ? boxes.find(
        (b) => b.surface === selected.surface && b.key === selected.key,
      )?.kind
    : undefined;
  // A QR code's caption too (its words only; the code keeps its size).
  const wordy =
    Boolean(current) &&
    (selKind === "text" ||
      selKind === "block" ||
      selKind === "qr" ||
      Boolean(selected?.key.match(/^([tb]:|qr:)/)));
  const letters = (to: number) =>
    nudge((x) => ({
      ...x,
      f: Math.min(3, Math.max(0.4, Math.round(to * 100) / 100)),
    }));
  // The text's frame and where the text sits in it (owner, 2026-12-11).
  const selFrame = selected
    ? frames.find((f) => f.id === `${selected.surface}|${selected.key}`)
    : undefined;
  const framable =
    Boolean(current) &&
    (selKind === "text" ||
      selKind === "block" ||
      Boolean(selected?.key.match(/^[tb]:/)));
  const align = (patch: { ah?: HAlign; av?: VAlign }) =>
    nudge((x) => ({
      ...x,
      ...patch,
      b:
        x.b ??
        (selFrame
          ? [
              selFrame.width / (selFrame.s * selFrame.sw),
              selFrame.height / (selFrame.s * selFrame.sw),
            ]
          : undefined),
    }));
  const resetFrame = () =>
    nudge((x) => {
      const rest = { ...x };
      delete rest.b;
      delete rest.ah;
      delete rest.av;
      return rest;
    });
  const btn = compact
    ? "h-7 min-w-7 rounded-md border border-[#d9cfc6] bg-white px-1.5 text-xs text-[#3b2a22] disabled:opacity-40"
    : "h-9 min-w-9 rounded-md border border-[#d9cfc6] bg-white px-2 text-sm text-[#3b2a22] disabled:opacity-40";
  const mineHere = (s: string) =>
    Object.entries(view(edits, s)).filter(([, e]) => !isNeutral(e));

  if (!hydrated || !host) return null;
  const framed = host !== window;
  const toolbar = (
    <div
      role="toolbar"
      aria-label={labels.title}
      data-arranger-compact={compact ? "" : undefined}
      style={{
        position: "fixed",
        insetInline: compact ? 8 : 12,
        bottom: compact ? 8 : 12,
        zIndex: 2147483600,
        background: "#fffdf9",
        border: "1px solid #d9cfc6",
        borderRadius: compact ? 10 : 14,
        boxShadow: "0 10px 30px rgba(0,0,0,.18)",
        padding: compact ? "4px 6px" : 10,
        display: "flex",
        flexWrap: "wrap",
        gap: compact ? 3 : 6,
        alignItems: "center",
        color: "#3b2a22",
        fontSize: compact ? 11.5 : 13,
      }}
    >
      {compact ? null : (
        <strong style={{ marginInlineEnd: 6 }}>{labels.title}</strong>
      )}
      <button
        type="button"
        onClick={() => setFolded(true)}
        className={btn}
        data-arranger-hide=""
        title={labels.hideEditor}
        aria-label={labels.hideEditor}
      >
        {compact ? "▾" : `▾ ${labels.hideEditor}`}
      </button>
      <button
        type="button"
        onClick={() => setCompact(!compact)}
        className={btn}
        aria-pressed={!compact}
        data-arranger-help=""
        title={labels.help}
        aria-label={labels.help}
      >
        ?
      </button>
      <button
        type="button"
        className={btn}
        aria-pressed={listOpen}
        aria-expanded={listOpen}
        onClick={() => setListOpen(!listOpen)}
        data-arranger-pieces=""
        style={
          listOpen
            ? { background: "#6e1f33", color: "#fff", borderColor: "#6e1f33" }
            : undefined
        }
      >
        ☰ {labels.pieces} ({rows.length})
      </button>
      <button
        type="button"
        onClick={() => setUsing((u) => !u)}
        aria-pressed={using}
        data-arranger-use=""
        style={{
          height: compact ? 28 : 36,
          padding: compact ? "0 8px" : "0 12px",
          borderRadius: 8,
          border: "1.5px solid #6e1f33",
          fontSize: compact ? 12 : 14,
          fontWeight: 600,
          background: using ? "#6e1f33" : "#fff",
          color: using ? "#fff" : "#6e1f33",
          cursor: "pointer",
        }}
      >
        {using ? labels.arrange : labels.use}
      </button>
      {states.map((group, i) => (
        <span
          key={i}
          style={{
            display: "inline-flex",
            border: "1px solid #d9cfc6",
            borderRadius: 999,
            overflow: "hidden",
          }}
          data-arranger-states=""
          title={i === 0 && note ? note : undefined}
        >
          {group.map((s) => (
            <a
              key={s.href}
              href={s.href}
              aria-current={s.active ? "page" : undefined}
              style={{
                padding: compact ? "3px 8px" : "6px 12px",
                background: s.active ? "#6e1f33" : "#fff",
                color: s.active ? "#fff" : "#3b2a22",
                textDecoration: "none",
              }}
            >
              {s.label}
            </a>
          ))}
        </span>
      ))}
      <span
        style={{
          flex: compact ? "1 1 60px" : "1 1 160px",
          color: "#6b5a4f",
          ...(compact
            ? {
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }
            : {}),
        }}
        data-arranger-selected={selected?.key ?? ""}
      >
        {using
          ? labels.useHint
          : attaching
            ? labels.attachPick.replace("{name}", attaching.key)
            : selected
              ? compact
                ? selected.key
                : `${labels.selected.replace("{name}", `${selected.key} (${selected.surface})`)}${current?.k ? ` · ${labels.attached.replace("{name}", current.k)}` : ""}${current?.h ? ` · ${labels.hiddenMark}` : ""}`
              : compact
                ? ""
                : boxes.length
                  ? labels.hint
                  : labels.none}
      </span>
      <button
        type="button"
        className={btn}
        disabled={!current}
        onClick={() => nudge((x) => ({ ...x, x: x.x - 0.002 }))}
        aria-label={labels.left}
      >
        ←
      </button>
      <button
        type="button"
        className={btn}
        disabled={!current}
        onClick={() => nudge((x) => down(x, -0.002))}
        aria-label={labels.up}
      >
        ↑
      </button>
      <button
        type="button"
        className={btn}
        disabled={!current}
        onClick={() => nudge((x) => down(x, 0.002))}
        aria-label={labels.down}
      >
        ↓
      </button>
      <button
        type="button"
        className={btn}
        disabled={!current}
        onClick={() => nudge((x) => ({ ...x, x: x.x + 0.002 }))}
        aria-label={labels.right}
      >
        →
      </button>
      <button
        type="button"
        className={btn}
        disabled={!current}
        onClick={() => nudge((x) => ({ ...x, s: Math.max(0.2, x.s - 0.02) }))}
        aria-label={labels.smaller}
      >
        −
      </button>
      <button
        type="button"
        className={btn}
        disabled={!current}
        onClick={() => nudge((x) => ({ ...x, s: Math.min(4, x.s + 0.02) }))}
        aria-label={labels.bigger}
      >
        +
      </button>
      <button
        type="button"
        className={btn}
        disabled={!current}
        onClick={() => nudge((x) => ({ ...x, r: x.r - 1 }))}
        aria-label={labels.turnLeft}
      >
        ⟲
      </button>
      <button
        type="button"
        className={btn}
        disabled={!current}
        onClick={() => nudge((x) => ({ ...x, r: x.r + 1 }))}
        aria-label={labels.turnRight}
      >
        ⟳
      </button>
      <span
        style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
        data-arranger-letters=""
      >
        <span style={{ color: "#6b5a4f" }} title={labels.letters}>
          {compact ? "Aa" : labels.letters}
        </span>
        <button
          type="button"
          className={btn}
          disabled={!wordy}
          onClick={() => letters((current?.f ?? 1) - 0.05)}
          aria-label={labels.lettersSmaller}
          data-arranger-letters-down=""
        >
          A−
        </button>
        <input
          type="number"
          min={40}
          max={300}
          step={5}
          disabled={!wordy}
          value={Math.round((current?.f ?? 1) * 100)}
          onChange={(e) =>
            Number.isFinite(e.target.valueAsNumber) &&
            letters(e.target.valueAsNumber / 100)
          }
          aria-label={labels.letters}
          data-arranger-letters-value=""
          style={{
            width: compact ? 46 : 58,
            height: compact ? 28 : 36,
            border: "1px solid #d9cfc6",
            borderRadius: 6,
            padding: "0 4px",
            textAlign: "center",
          }}
        />
        <span style={{ color: "#6b5a4f" }}>%</span>
        <button
          type="button"
          className={btn}
          disabled={!wordy}
          onClick={() => letters((current?.f ?? 1) + 0.05)}
          aria-label={labels.lettersBigger}
          data-arranger-letters-up=""
        >
          A+
        </button>
      </span>
      <span
        style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
        data-arranger-frame=""
      >
        {compact ? null : (
          <span style={{ color: "#6b5a4f" }}>{labels.frame}</span>
        )}
        {(
          [
            ["r", labels.frameRight],
            ["c", labels.frameCenter],
            ["l", labels.frameLeft],
          ] as const
        ).map(([v, label]) => (
          <button
            key={v}
            type="button"
            className={btn}
            disabled={!framable}
            aria-pressed={current?.ah === v}
            onClick={() => align({ ah: v })}
            data-arranger-align={v}
            style={
              current?.ah === v
                ? {
                    background: "#6e1f33",
                    color: "#fff",
                    borderColor: "#6e1f33",
                  }
                : undefined
            }
          >
            {label}
          </button>
        ))}
        {(
          [
            ["t", labels.frameTop],
            ["m", labels.frameMiddle],
            ["b", labels.frameBottom],
          ] as const
        ).map(([v, label]) => (
          <button
            key={v}
            type="button"
            className={btn}
            disabled={!framable}
            aria-pressed={(current?.av ?? (current?.b ? "m" : null)) === v}
            onClick={() => align({ av: v })}
            data-arranger-valign={v}
            style={
              (current?.av ?? (current?.b ? "m" : null)) === v
                ? {
                    background: "#6e1f33",
                    color: "#fff",
                    borderColor: "#6e1f33",
                  }
                : undefined
            }
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          className={btn}
          disabled={!current?.b && !current?.ah && !current?.av}
          onClick={resetFrame}
          data-arranger-frame-reset=""
        >
          {labels.frameReset}
        </button>
      </span>
      <span
        style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
        data-arranger-attach-tools=""
      >
        <button
          type="button"
          className={btn}
          disabled={
            !selected ||
            !current ||
            Boolean(current.to) ||
            !attachable(selected.key) ||
            selected.surface === "invitation"
          }
          aria-pressed={Boolean(attaching)}
          onClick={() =>
            setAttaching((a) => (a || !selected ? null : selected))
          }
          data-arranger-attach=""
          style={
            attaching
              ? { background: "#e0559a", color: "#fff", borderColor: "#e0559a" }
              : current?.k
                ? { borderColor: "#e0559a", color: "#b0306e" }
                : undefined
          }
        >
          ⛓ {labels.attach}
        </button>
        <button
          type="button"
          className={btn}
          disabled={!current?.k}
          onClick={detach}
          data-arranger-detach=""
        >
          {labels.detach}
        </button>
      </span>
      <button
        type="button"
        className={btn}
        disabled={!selected}
        onClick={pickGroup}
        data-arranger-group=""
      >
        {labels.group}
      </button>
      <button
        type="button"
        className={btn}
        disabled={!selected || !otherSide(selected.surface)}
        onClick={() => selected && flip(selected.surface, selected.key)}
        data-arranger-flip=""
      >
        {labels.otherSide}
      </button>
      {/* Hide or show the piece (owner, 2026-12-18): hidden, it isn't printed or shown; here it stays faded, to show it again. */}
      <button
        type="button"
        className={btn}
        disabled={!current}
        aria-pressed={Boolean(current?.h)}
        onClick={() => nudge(({ h, ...x }) => (h ? x : { ...x, h: true }))}
        data-arranger-hide-piece=""
        style={
          current?.h
            ? { background: "#6e1f33", color: "#fff", borderColor: "#6e1f33" }
            : undefined
        }
      >
        {current?.h ? `👁 ${labels.showPiece}` : `⦸ ${labels.hidePiece}`}
      </button>
      <button
        type="button"
        className={btn}
        disabled={!selected}
        onClick={copyPiece}
        data-arranger-copy=""
        title={labels.copyPiece}
      >
        ⧉ {labels.copyPiece}
      </button>
      {selected && copyOf(selected.key) ? (
        <button
          type="button"
          className={btn}
          data-arranger-delete-copy=""
          onClick={() => {
            const sel = selected;
            change(sel.surface, sel.key, () => NEUTRAL);
            setSelected(null);
          }}
        >
          🗑 {labels.deleteCopy}
        </button>
      ) : (
        <button
          type="button"
          className={btn}
          disabled={!current}
          onClick={() => nudge(() => NEUTRAL)}
        >
          {labels.reset}
        </button>
      )}
      <button
        type="button"
        className={btn}
        disabled={
          !Array.from(
            document.querySelectorAll<HTMLElement>("[data-asset-surface]"),
          ).some((s) => mineHere(s.dataset.assetSurface!).length)
        }
        onClick={() => {
          const surfaces = new Set(
            Array.from(
              document.querySelectorAll<HTMLElement>("[data-asset-surface]"),
            ).map((s) => s.dataset.assetSurface!),
          );
          const names = new Set([...surfaces].map(slot));
          // Every piece back where the design draws it; the texts keep their areas.
          // (On the two-QR card every piece is kept back in place, so it no longer follows the one-QR card.)
          const keep = (pieces: Record<string, AssetEdit> = {}, two = false) =>
            Object.fromEntries(
              Object.entries(pieces).flatMap(([k, e]) =>
                e.a ? [[k, { ...NEUTRAL, a: e.a }]] : two ? [[k, NEUTRAL]] : [],
              ),
            );
          setEdits((all) => ({
            ...all,
            ...Object.fromEntries(
              [...surfaces].map((s) => [
                slot(s),
                keep(view(all, s), stateOf(s) === PHOTOS_VARIANT),
              ]),
            ),
          }));
          setDirty((d) => new Set([...d, ...names]));
          setStatus("idle");
        }}
      >
        {labels.resetAll}
      </button>
      <button
        type="button"
        onClick={saveAll}
        disabled={!dirty.size || status === "saving"}
        className={`${compact ? "h-7 px-3 text-xs" : "h-9 px-4 text-sm"} rounded-md bg-[#6e1f33] font-semibold text-white disabled:opacity-50`}
        data-arranger-save=""
      >
        {status === "saving" ? labels.saving : labels.save}
      </button>
      <span
        role="status"
        style={{
          minWidth: compact ? 0 : 70,
          color: status === "failed" ? "#a3242a" : "#2f7a55",
        }}
      >
        {status === "saved"
          ? labels.saved
          : status === "failed"
            ? labels.failed
            : dirty.size
              ? labels.unsaved
              : ""}
      </span>
      <span
        style={{
          flexBasis: "100%",
          color: "#8a7a70",
          fontSize: 12,
          display: compact ? "none" : undefined,
        }}
        data-arranger-help-text=""
      >
        {note ? (
          <span
            data-arranger-note=""
            style={{ display: "block", color: "#6e1f33", fontWeight: 600 }}
          >
            {note}
          </span>
        ) : null}
        {labels.legend} {labels.snapHint} {labels.frameHint} {labels.attachHint}
        <span
          data-arranger-area-note=""
          style={{ display: "block", color: "#9a6400" }}
        >
          {labels.areaLegend}
        </span>
        {live.length ? (
          <span
            data-arranger-live-note=""
            style={{ display: "block", color: "#a0175a" }}
          >
            {labels.liveHint}
          </span>
        ) : null}
      </span>
    </div>
  );
  const panel = folded ? (
    <button
      type="button"
      onClick={() => setFolded(false)}
      data-arranger-show=""
      style={{
        position: "fixed",
        insetInlineEnd: 12,
        bottom: 12,
        zIndex: 2147483600,
        height: 40,
        padding: "0 14px",
        borderRadius: 999,
        border: "1.5px solid #6e1f33",
        background: "#fffdf9",
        color: "#6e1f33",
        fontSize: 14,
        fontWeight: 600,
        boxShadow: "0 6px 18px rgba(0,0,0,.18)",
        cursor: "pointer",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      ▴ {labels.showEditor}
      {dirty.size ? (
        <span
          aria-hidden
          style={{
            display: "inline-block",
            width: 8,
            height: 8,
            borderRadius: 999,
            background: "#d97706",
            marginInlineStart: 8,
          }}
        />
      ) : null}
    </button>
  ) : (
    toolbar
  );

  const item = (r: Row, on: boolean, eye: boolean) => (
    <div
      key={`${r.surface}|${r.key}`}
      role="option"
      aria-selected={on}
      data-piece-row={r.key}
      data-piece-side={r.surface}
      onPointerEnter={() => setHover({ surface: r.surface, key: r.key })}
      onPointerLeave={() => setHover(null)}
      onClick={() => pick(r.surface, r.key)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 6px",
        borderRadius: 5,
        cursor: "pointer",
        background: on
          ? "#6e1f33"
          : hover?.surface === r.surface && hover.key === r.key
            ? "#f6dbe3"
            : undefined,
        color: on ? "#fff" : r.hidden ? "#a89a90" : "#3b2a22",
      }}
    >
      <span
        aria-hidden
        style={{ width: 20, textAlign: "center", fontSize: 11, opacity: 0.8 }}
      >
        {KIND_MARK[r.kind]}
      </span>
      <span
        style={{
          flex: 1,
          minWidth: 0,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          textDecoration: r.hidden ? "line-through" : undefined,
        }}
        dir="auto"
      >
        {r.label}
      </span>
      {eye ? (
        <button
          type="button"
          title={r.hidden ? labels.showPiece : labels.hidePiece}
          aria-label={r.hidden ? labels.showPiece : labels.hidePiece}
          data-piece-eye=""
          onClick={(e) => {
            e.stopPropagation();
            change(r.surface, r.key, ({ h, ...x }) =>
              h ? x : { ...x, h: true },
            );
          }}
          style={{
            border: 0,
            background: "transparent",
            color: "inherit",
            cursor: "pointer",
            opacity: r.hidden ? 0.5 : 0.75,
            fontSize: 13,
          }}
        >
          {r.hidden ? "⦸" : "👁"}
        </button>
      ) : null}
    </div>
  );
  return (
    <>
      {createPortal(
        <div
          ref={overlay}
          dir="ltr"
          data-asset-arranger=""
          style={{ fontFamily: "system-ui, sans-serif" }}
        >
          {/* The piece pointed at in the list or the menu, lit up on the page. */}
          {hoverBox && !using ? (
            <div
              data-arranger-hover=""
              style={{
                position: "fixed",
                left: hoverBox.left - 3,
                top: hoverBox.top - 3,
                width: hoverBox.width + 6,
                height: hoverBox.height + 6,
                border: "3px solid #e0287a",
                borderRadius: 5,
                boxShadow: "0 0 0 9999px rgba(30,10,20,.18)",
                zIndex: 2147483200,
                pointerEvents: "none",
              }}
            />
          ) : null}
          {listOpen && !using ? (
            <div
              data-arranger-list=""
              role="listbox"
              aria-label={labels.pieces}
              style={{
                position: "fixed",
                insetInlineEnd: 12,
                top: 70,
                width: 240,
                maxHeight: "calc(100vh - 150px)",
                display: "flex",
                flexDirection: "column",
                background: "#fffdf9",
                border: "1px solid #e4d8cf",
                borderRadius: 10,
                boxShadow: "0 8px 24px rgba(0,0,0,.18)",
                zIndex: 2147483500,
                fontSize: 12,
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: 6,
                  padding: 8,
                  borderBottom: "1px solid #eee4dc",
                }}
              >
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`🔍 ${labels.findPiece}`}
                  data-arranger-find=""
                  dir="auto"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: "5px 7px",
                    border: "1px solid #d9cfc6",
                    borderRadius: 6,
                    fontSize: 12,
                  }}
                />
                <button
                  type="button"
                  onClick={() => setListOpen(false)}
                  aria-label={labels.hideEditor}
                  style={{
                    border: 0,
                    background: "transparent",
                    cursor: "pointer",
                    fontSize: 14,
                  }}
                >
                  ✕
                </button>
              </div>
              <div style={{ overflowY: "auto", padding: 6 }}>
                {shown.length ? null : (
                  <div style={{ color: "#8a7a70", padding: 6 }}>
                    {labels.noPieces}
                  </div>
                )}
                {[...new Set(shown.map((r) => r.surface))].map((surface) => (
                  <div key={surface}>
                    {new Set(shown.map((r) => r.surface)).size > 1 ? (
                      <div
                        style={{
                          color: "#8a7a70",
                          fontWeight: 600,
                          padding: "6px 6px 2px",
                        }}
                      >
                        {sideName(surface)}
                      </div>
                    ) : null}
                    {shown
                      .filter((r) => r.surface === surface)
                      .map((r) =>
                        item(
                          r,
                          selected?.surface === r.surface &&
                            selected.key === r.key,
                          true,
                        ),
                      )}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          {menu && !using ? (
            <div
              data-arranger-menu=""
              role="listbox"
              aria-label={labels.whichPiece.replace(
                "{n}",
                String(menu.items.length),
              )}
              style={{
                position: "fixed",
                left: Math.min(menu.x + 10, window.innerWidth - 230),
                top: Math.min(
                  menu.y + 10,
                  window.innerHeight - 40 - menu.items.length * 26,
                ),
                width: 220,
                background: "#fffdf9",
                border: "1px solid #e4d8cf",
                borderRadius: 8,
                boxShadow: "0 8px 22px rgba(0,0,0,.25)",
                padding: 5,
                zIndex: 2147483550,
                fontSize: 12,
              }}
            >
              <div
                style={{
                  color: "#8a7a70",
                  padding: "2px 6px 4px",
                  fontSize: 11,
                }}
              >
                {labels.whichPiece.replace("{n}", String(menu.items.length))}
              </div>
              {menu.items.map((it) => {
                const r = rowOf(it.surface, it.key) ?? {
                  ...it,
                  kind: "deco" as Kind,
                  label: it.key,
                  hidden: false,
                  el: null,
                };
                return item(
                  r,
                  selected?.surface === it.surface && selected.key === it.key,
                  false,
                );
              })}
            </div>
          ) : null}
          {(using ? [] : frames).map((f) => {
            const picked =
              selected && f.id === `${selected.surface}|${selected.key}`;
            return (
              <div
                key={f.id}
                data-text-area={f.id}
                data-own-frame={
                  view(edits, f.surface)[f.key]?.b ? "" : undefined
                }
                style={{
                  position: "fixed",
                  left: f.cx - f.width / 2,
                  top: f.cy - f.height / 2,
                  width: f.width,
                  height: f.height,
                  rotate: `${f.r}deg`,
                  zIndex: picked ? 2147483050 : 2147482900,
                  border: `${picked ? 2 : 1.5}px dashed #d08a00`,
                  boxSizing: "border-box",
                  background: "rgba(240,170,20,0.08)",
                  borderRadius: 3,
                  pointerEvents: "none",
                }}
              >
                {picked
                  ? HANDLES.map(([hx, hy]) => (
                      <span
                        key={`${hx}${hy}`}
                        data-frame-handle={`${hx},${hy}`}
                        onPointerDown={(e) => startResize(e, f, hx, hy)}
                        style={{
                          position: "absolute",
                          left: `calc(${(hx + 1) * 50}% - 6px)`,
                          top: `calc(${(hy + 1) * 50}% - 6px)`,
                          width: 12,
                          height: 12,
                          background: "#fff",
                          border: "2px solid #d08a00",
                          borderRadius: 2,
                          pointerEvents: "auto",
                          touchAction: "none",
                          cursor:
                            hx && hy
                              ? hx === hy
                                ? "nwse-resize"
                                : "nesw-resize"
                              : hx
                                ? "ew-resize"
                                : "ns-resize",
                        }}
                      />
                    ))
                  : null}
              </div>
            );
          })}
          {/* Hidden pieces stay in sight here, faded, so the owner can pick them and show them again. */}
          {using ? null : (
            <style>
              {
                "[data-asset-hidden]{visibility:visible!important;opacity:.28!important}"
              }
            </style>
          )}
          {/* Bigger boxes under smaller ones: a frame around the side never hides the pieces inside it. */}
          {(using
            ? []
            : [...boxes].sort((p, q) => q.width * q.height - p.width * p.height)
          ).map((b) => {
            const on =
              selected?.surface === b.surface && selected.key === b.key;
            const c = COLORS[b.kind];
            return (
              <button
                key={`${b.surface}|${b.key}`}
                type="button"
                title={b.key}
                aria-label={b.key}
                aria-pressed={on}
                data-piece={b.key}
                data-piece-kind={b.kind}
                onPointerDown={(e) => startDrag(e, b)}
                onDoubleClick={(e) => {
                  // Double-click a customer's text to type in it.
                  const hit = liveBoxes.find(
                    (l) =>
                      e.clientX >= l.left &&
                      e.clientX <= l.left + l.width &&
                      e.clientY >= l.top &&
                      e.clientY <= l.top + l.height,
                  );
                  if (hit) openTyping(hit.key, { x: e.clientX, y: e.clientY });
                }}
                style={{
                  position: "fixed",
                  left: b.left,
                  top: b.top,
                  width: b.width,
                  height: b.height,
                  zIndex: 2147483000,
                  background: on ? `rgba(${c},0.12)` : "transparent",
                  border: on
                    ? `2px solid rgb(${c})`
                    : `1px dashed rgba(${c},0.6)`,
                  borderRadius: 4,
                  cursor: attaching ? "crosshair" : "move",
                  touchAction: "none",
                }}
              />
            );
          })}
          {(using ? [] : links).map((l) => (
            <div
              key={l.id}
              data-arranger-link={l.id}
              style={{
                position: "fixed",
                left: l.x - 1,
                top: Math.min(l.y1, l.y2),
                height: Math.max(2, Math.abs(l.y2 - l.y1)),
                width: 0,
                borderLeft: "2px dashed #e0559a",
                zIndex: 2147483080,
                pointerEvents: "none",
              }}
            />
          ))}
          {(using ? [] : liveBoxes).map((l, i) => {
            const f = live.find((x) => x.key === l.key);
            if (!f) return null;
            const n = [...(typed[l.key] ?? f.value)].length;
            const first = liveBoxes.findIndex((x) => x.key === l.key) === i;
            return (
              <div
                key={`${l.key}|${i}`}
                data-live-text={l.key}
                style={{
                  position: "fixed",
                  left: l.left - 2,
                  top: l.top - 2,
                  width: l.width + 4,
                  height: l.height + 4,
                  border: "1.5px dotted #c2185b",
                  borderRadius: 3,
                  zIndex: 2147483020,
                  pointerEvents: "none",
                }}
              >
                {first ? (
                  <button
                    type="button"
                    data-live-count={l.key}
                    onClick={() => openTyping(l.key)}
                    style={{
                      position: "absolute",
                      insetInlineEnd: -2,
                      top: -17,
                      height: 16,
                      padding: "0 5px",
                      borderRadius: 8,
                      border: 0,
                      background: n >= f.max ? "#c2185b" : "#fce4ec",
                      color: n >= f.max ? "#fff" : "#a0175a",
                      fontSize: 10,
                      fontWeight: 700,
                      lineHeight: "16px",
                      pointerEvents: "auto",
                      cursor: "text",
                      whiteSpace: "nowrap",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {n}/{f.max}
                  </button>
                ) : null}
              </div>
            );
          })}
          {typing && !using
            ? (() => {
                const f = live.find((x) => x.key === typing.key);
                if (!f) return null;
                const value = typed[f.key] ?? f.value;
                const width = Math.max(240, typing.width + 16);
                const set = (v: string) =>
                  setTyped((t) => ({
                    ...t,
                    [f.key]: [...v].slice(0, f.max).join(""),
                  }));
                const common = {
                  autoFocus: true,
                  value,
                  maxLength: f.max,
                  dir: "auto" as const,
                  "data-live-input": f.key,
                  onChange: (
                    e: React.ChangeEvent<
                      HTMLInputElement | HTMLTextAreaElement
                    >,
                  ) => set(e.target.value),
                  onKeyDown: (e: React.KeyboardEvent) => {
                    if (e.key === "Escape" || (e.key === "Enter" && !f.long))
                      setTyping(null);
                  },
                  onBlur: () => setTyping(null),
                  style: {
                    width: "100%",
                    boxSizing: "border-box" as const,
                    padding: "6px 8px",
                    border: "2px solid #c2185b",
                    borderRadius: 6,
                    fontSize: 15,
                    lineHeight: 1.4,
                    background: "#fff",
                    color: "#222",
                    resize: "vertical" as const,
                  },
                };
                return (
                  <div
                    data-live-typing={f.key}
                    style={{
                      position: "fixed",
                      left: Math.max(
                        8,
                        Math.min(
                          typing.left + typing.width / 2 - width / 2,
                          window.innerWidth - width - 8,
                        ),
                      ),
                      top: typing.top + typing.height + 6,
                      width,
                      zIndex: 2147483500,
                      filter: "drop-shadow(0 6px 14px rgba(0,0,0,.2))",
                    }}
                  >
                    {f.long ? (
                      <textarea rows={5} {...common} />
                    ) : (
                      <input type="text" {...common} />
                    )}
                    <div
                      style={{
                        marginTop: 2,
                        textAlign: "end",
                        fontSize: 11,
                        fontWeight: 700,
                        color:
                          [...value].length >= f.max ? "#c2185b" : "#6b5a52",
                        fontVariantNumeric: "tabular-nums",
                        textShadow: "0 0 3px #fff",
                      }}
                    >
                      {[...value].length} / {f.max}
                    </div>
                  </div>
                );
              })()
            : null}
          {guide ? (
            <>
              {guide.x !== null ? (
                <div
                  data-arranger-guide="x"
                  style={{
                    position: "fixed",
                    left: guide.x - 0.5,
                    top: guide.area.top,
                    width: 1,
                    height: guide.area.height,
                    background: "#e0287a",
                    zIndex: 2147483100,
                    pointerEvents: "none",
                  }}
                />
              ) : null}
              {guide.y !== null ? (
                <div
                  data-arranger-guide="y"
                  style={{
                    position: "fixed",
                    top: guide.y - 0.5,
                    left: guide.area.left,
                    height: 1,
                    width: guide.area.width,
                    background: "#e0287a",
                    zIndex: 2147483100,
                    pointerEvents: "none",
                  }}
                />
              ) : null}
            </>
          ) : null}
          {framed ? null : panel}
        </div>,
        document.body,
      )}
      {framed
        ? createPortal(
            <div
              dir="ltr"
              data-asset-arranger-toolbar=""
              style={{ fontFamily: "system-ui, sans-serif" }}
            >
              {panel}
            </div>,
            host.document.body,
          )
        : null}
    </>
  );
}

const noop = () => () => {};

/** A text's own frame as drawn now: around the text's centre, its frame's size with the owner's scale. */
function ownFrame(
  surface: string,
  key: string,
  el: Element,
  e: AssetEdit,
  unit: number,
): Frame {
  const r = el.getBoundingClientRect();
  return {
    id: `${surface}|${key}`,
    surface,
    key,
    s: e.s,
    sw: unit,
    cx: r.left + r.width / 2,
    cy: r.top + r.height / 2,
    width: e.b![0] * e.s * unit,
    height: e.b![1] * e.s * unit,
    r: e.r,
  };
}

const round = (n: number) => Math.round(n * 10000) / 10000;
/** Up or down: an attached piece's gap under the piece above it, any other piece's own place. */
const down = (x: AssetEdit, d: number): AssetEdit =>
  x.k ? { ...x, g: (x.g ?? 0) + d } : { ...x, y: x.y + d };
const clamp = (n: number, lo: number, hi: number) =>
  Math.min(Math.max(n, lo), Math.max(lo, hi));

/**
 * Where each text to try shows on the card now: every place its words are written (a text written whole in its own
 * place first, else inside a longer one), longest texts first so a shorter one never takes a longer one's words. The
 * editor's own copies and the page outside the card's sides are left out.
 */
function findLive(texts: { key: string; text: string }[]): LiveBox[] {
  const out: LiveBox[] = [];
  const nodes: Text[] = [];
  for (const surface of Array.from(
    document.querySelectorAll("[data-asset-surface]"),
  )) {
    if (surface.closest("[data-asset-offpage]")) continue;
    const walk = document.createTreeWalker(surface, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode())
      if (
        !n.parentElement?.closest(
          "[data-asset-clone], [data-asset-arranger]",
        ) &&
        n.nodeValue?.trim()
      )
        nodes.push(n as Text);
  }
  const taken = new Map<Text, [number, number][]>();
  const free = (n: Text, a: number, b: number) =>
    !(taken.get(n) ?? []).some(([x, y]) => a < y && b > x);
  for (const { key, text } of [...texts].sort(
    (p, q) => q.text.length - p.text.length,
  )) {
    const want = text.trim();
    if (!want) continue;
    const hits: [Text, number][] = [];
    // Every place it's written (a name on the front and again on the back): whole texts first, then inside longer
    // ones (not for one or two letters, which would be found in any word).
    for (const n of nodes)
      if (n.nodeValue!.trim() === want)
        hits.push([n, n.nodeValue!.indexOf(want)]);
    if (!hits.length || want.length >= 3)
      for (const n of nodes)
        for (
          let i = n.nodeValue!.indexOf(want);
          i >= 0;
          i = n.nodeValue!.indexOf(want, i + want.length)
        )
          hits.push([n, i]);
    for (const [n, i] of hits) {
      if (!free(n, i, i + want.length)) continue;
      taken.set(n, [...(taken.get(n) ?? []), [i, i + want.length]]);
      const range = document.createRange();
      range.setStart(n, i);
      range.setEnd(n, i + want.length);
      const r = range.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      out.push({
        key,
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      });
    }
  }
  return out;
}
