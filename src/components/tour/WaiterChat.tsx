'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { normCode, pickOther, unfinished, WAITER_NEXT, type WaiterAct, type WaiterTopic, type WaiterWords } from '@/catalog/waiter-talk';
import type { TourActivity, TourEngine } from './tour-engine';

export type WaiterChatWords = { talkWaiter: string; send: string; codeLabel: string; waiterName: string; close: string; seeMenu: string; waiterComing: string };

type Msg = { who: 'waiter' | 'me'; text: string };
type Stage = { kind: 'topics'; at: WaiterTopic } | { kind: 'code' } | { kind: 'plea'; act: WaiterAct; code: string; once: boolean } | { kind: 'wait' } | { kind: 'bye' };

const GLASS: CSSProperties = { background: 'rgba(20,16,14,.78)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' };
const store = {
  get(k: string) {
    try {
      return window.localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string) {
    try {
      window.localStorage.setItem(k, v);
    } catch {
      /* private window: the server still limits it */
    }
  },
};

/**
 * Talking to the waiter (owner, 2026-12-15; `src/catalog/waiter-talk.ts`): «Talk to the waiter» brings him over (to
 * the visitor's seat, or in front of them), then a chat with his ready replies, in the owner's words. «I have a code»
 * asks the server about the code (`codeUrl`); a good one makes him plead for mercy: spared, he thanks the visitor; no
 * mercy, the boss comes (`engine.bossVisit`), and back on his feet the waiter says one of the owner's lines in turn.
 */
export function WaiterChat({
  act,
  engine,
  words,
  ui,
  hasCodes,
  codeUrl,
  storeKey,
  onMenu,
}: {
  act: TourActivity;
  engine: { current: TourEngine | null };
  words: WaiterWords;
  ui: WaiterChatWords;
  hasCodes: boolean;
  codeUrl: string;
  /** Per tour, for what this browser remembers (codes used once, the next line). */
  storeKey: string;
  onMenu: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [stage, setStage] = useState<Stage>({ kind: 'topics', at: 'start' });
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [line, setLine] = useState<string | null>(null);
  const lastWrong = useRef(-1);
  const greeted = useRef(false);
  const list = useRef<HTMLDivElement>(null);

  const say = (text: string, who: Msg['who'] = 'waiter') => setMsgs((m) => [...m, { who, text }]);

  // He has come over: his greeting.
  useEffect(() => {
    if (open && act.talk === 'here' && !greeted.current && stage.kind !== 'wait') {
      greeted.current = true;
      say(words.topics.start.say);
    }
  }, [open, act.talk, words, stage.kind]);

  // The talk is over (he went back, or the visitor walked off): the chat is closed; during the scene, while it lasts.
  const shown = open && (stage.kind === 'wait' ? act.bossScene !== null : act.talk !== null);

  // Goodbye: he goes back to work a moment later (unless the visitor talks again).
  useEffect(() => {
    if (!open || stage.kind !== 'bye') return;
    const t = setTimeout(() => {
      engine.current?.endTalk();
      setOpen(false);
    }, 4000);
    return () => clearTimeout(t);
  }, [open, stage.kind, engine]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [msgs, stage]);

  const start = () => {
    if (!engine.current?.talkToWaiter()) return;
    greeted.current = false;
    setMsgs([]);
    setStage({ kind: 'topics', at: 'start' });
    setLine(null);
    setOpen(true);
  };
  const close = () => {
    engine.current?.endTalk();
    setOpen(false);
  };

  const offered = (k: WaiterTopic) => k === 'start' || (!unfinished(words.topics[k].say) && (k !== 'code' || (hasCodes && act.hasBoss)));
  const choose = (k: WaiterTopic) => {
    say(k === 'start' ? words.other : words.topics[k].ask, 'me');
    say(words.topics[k].say);
    setStage(k === 'code' ? { kind: 'code' } : k === 'bye' ? { kind: 'bye' } : { kind: 'topics', at: k });
  };

  const ask = async (code: string, use: boolean) => {
    const r = await fetch(codeUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, use }) });
    return (await r.json().catch(() => ({ ok: false, why: 'wrong' }))) as { ok: true; act: WaiterAct; once: boolean } | { ok: false; why: 'wrong' | 'used' | 'expired' };
  };
  const usedKey = (code: string) => `${storeKey}:used:${normCode(code)}`;

  const sendCode = async () => {
    const code = typed.trim();
    if (!code || busy) return;
    setTyped('');
    say(code, 'me');
    setBusy(true);
    try {
      const r = await ask(code, false);
      if (r.ok && r.once && store.get(usedKey(code))) say(words.used);
      else if (r.ok) {
        say(words.plea[Math.floor(Math.random() * words.plea.length)] ?? '');
        setStage({ kind: 'plea', act: r.act, code, once: r.once });
        return;
      } else if (r.why === 'used') say(words.used);
      else if (r.why === 'expired') say(words.expired);
      else {
        lastWrong.current = pickOther(words.wrong.length, lastWrong.current);
        say(words.wrong[lastWrong.current] ?? '');
      }
      setStage({ kind: 'code' });
    } finally {
      setBusy(false);
    }
  };

  const answer = async (mercy: boolean) => {
    if (stage.kind !== 'plea' || busy) return;
    say(mercy ? words.spare : words.noMercy, 'me');
    if (mercy) {
      say(words.thanks);
      setStage({ kind: 'topics', at: 'code' });
      return;
    }
    // room for the scene first; then the code is used up
    if (!engine.current?.bossVisit(stage.act)) {
      say(words.busy);
      setStage({ kind: 'topics', at: 'code' });
      return;
    }
    // his line once he's up: the owner's lines in turn
    const n = Number(store.get(`${storeKey}:after`) ?? '0') || 0;
    setLine(words.after[n % words.after.length] ?? '');
    store.set(`${storeKey}:after`, String((n + 1) % Math.max(1, words.after.length)));
    setStage({ kind: 'wait' });
    if (stage.once) store.set(usedKey(stage.code), '1');
    setBusy(true);
    await ask(stage.code, true).catch(() => null);
    setBusy(false);
  };

  // During the scene: only his line, once he is up.
  if (stage.kind === 'wait' && shown) {
    return line && act.bossScene === 'line' ? (
      <p role="status" data-testid="waiter-line" dir="rtl" lang="ku" style={{ ...GLASS, position: 'absolute', top: '18%', left: '50%', transform: 'translateX(-50%)', maxWidth: 'min(80vw, 420px)', margin: 0, padding: '12px 18px', borderRadius: 18, fontSize: 17, fontWeight: 600, lineHeight: 1.6, textAlign: 'center', zIndex: 3 }}>
        {line}
      </p>
    ) : null;
  }

  if (!shown) {
    if (!act.canTalk) return null;
    return (
      <button
        type="button"
        data-testid="tour-talk"
        onClick={start}
        style={{ ...GLASS, position: 'absolute', insetInlineEnd: 'max(12px, env(safe-area-inset-right))', bottom: 'max(96px, calc(env(safe-area-inset-bottom) + 88px))', display: 'inline-flex', alignItems: 'center', gap: 7, minHeight: 42, padding: '9px 16px', border: '1px solid rgba(255,255,255,.18)', borderRadius: 999, color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer', zIndex: 3, touchAction: 'manipulation' }}
      >
        <span aria-hidden>💬</span>
        {ui.talkWaiter}
      </button>
    );
  }

  const btn: CSSProperties = { padding: '8px 12px', borderRadius: 999, border: '1px solid rgba(255,255,255,.28)', background: 'rgba(255,255,255,.1)', color: '#fff', font: 'inherit', fontSize: 14, cursor: 'pointer', touchAction: 'manipulation' };
  const here = act.talk === 'here';
  return (
    <section
      role="dialog"
      aria-label={ui.waiterName}
      data-testid="waiter-chat"
      style={{ ...GLASS, position: 'absolute', insetInlineEnd: 'max(10px, env(safe-area-inset-right))', top: 'max(60px, calc(env(safe-area-inset-top) + 52px))', bottom: 'max(80px, calc(env(safe-area-inset-bottom) + 72px))', width: 'min(360px, calc(100vw - 20px))', display: 'grid', gridTemplateRows: 'auto 1fr auto', borderRadius: 18, zIndex: 3, overflow: 'hidden' }}
    >
      <header style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px 6px 14px', borderBottom: '1px solid rgba(255,255,255,.12)' }}>
        <b style={{ flex: 1, fontSize: 15 }}>{ui.waiterName}</b>
        <button type="button" aria-label={ui.close} data-testid="waiter-close" onClick={close} style={{ ...btn, width: 34, height: 34, padding: 0 }}>
          ✕
        </button>
      </header>
      <div ref={list} dir="rtl" lang="ku" style={{ overflowY: 'auto', padding: '10px 12px', display: 'grid', alignContent: 'start', gap: 8, minHeight: 0 }}>
        {!here && !msgs.length ? <p style={{ margin: 0, opacity: 0.8, fontSize: 14 }}>{ui.waiterComing}</p> : null}
        {msgs.map((m, i) => (
          <p
            key={i}
            data-who={m.who}
            style={{ margin: 0, justifySelf: m.who === 'me' ? 'end' : 'start', maxWidth: '86%', padding: '8px 12px', borderRadius: 14, fontSize: 15, lineHeight: 1.6, background: m.who === 'me' ? '#f9f9ef' : 'rgba(255,255,255,.14)', color: m.who === 'me' ? '#3a2a22' : '#fff' }}
          >
            {m.text}
          </p>
        ))}
      </div>
      <footer dir="rtl" lang="ku" style={{ padding: 10, display: 'flex', flexWrap: 'wrap', gap: 6, borderTop: '1px solid rgba(255,255,255,.12)', maxHeight: '45%', overflowY: 'auto' }}>
        {!here ? null : stage.kind === 'topics' ? (
          <>
            {stage.at === 'order' && act.menu ? (
              <button type="button" style={{ ...btn, background: '#f9f9ef', color: '#3a2a22', fontWeight: 600 }} onClick={onMenu}>
                {ui.seeMenu}
              </button>
            ) : null}
            {WAITER_NEXT[stage.at].filter(offered).map((k) => (
              <button key={k} type="button" data-testid={`waiter-opt-${k}`} style={btn} onClick={() => choose(k)}>
                {k === 'start' ? words.other : words.topics[k].ask}
              </button>
            ))}
          </>
        ) : stage.kind === 'code' ? (
          <>
            <form
              style={{ display: 'flex', gap: 6, width: '100%' }}
              onSubmit={(e) => {
                e.preventDefault();
                void sendCode();
              }}
            >
              <input
                aria-label={ui.codeLabel}
                placeholder={ui.codeLabel}
                data-testid="waiter-code"
                dir="ltr"
                inputMode="text"
                autoComplete="off"
                maxLength={30}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                style={{ flex: 1, minWidth: 0, padding: '8px 12px', borderRadius: 999, border: 0, font: 'inherit', fontSize: 15 }}
              />
              <button type="submit" disabled={busy} style={{ ...btn, background: '#f9f9ef', color: '#3a2a22', fontWeight: 600 }} data-testid="waiter-send">
                {ui.send}
              </button>
            </form>
            <button type="button" style={btn} onClick={() => choose('start')}>
              {words.other}
            </button>
          </>
        ) : stage.kind === 'plea' ? (
          <>
            <button type="button" data-testid="waiter-spare" style={btn} onClick={() => void answer(true)}>
              {words.spare}
            </button>
            <button type="button" data-testid="waiter-nomercy" style={{ ...btn, background: '#b3362b', borderColor: '#b3362b', fontWeight: 600 }} onClick={() => void answer(false)}>
              {words.noMercy}
            </button>
          </>
        ) : stage.kind === 'bye' ? (
          <button
            type="button"
            style={btn}
            onClick={() => {
              setMsgs([{ who: 'waiter', text: words.topics.start.say }]);
              setStage({ kind: 'topics', at: 'start' });
            }}
          >
            {words.again}
          </button>
        ) : null}
      </footer>
    </section>
  );
}
