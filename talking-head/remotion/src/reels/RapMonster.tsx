// Lyric video 9:16 · "Rap Monster" (Rhosy Snap, potongan 2:22-3:10) dengan teknik "lirik sebagai kode" (lihat referensi/teknik-code-lyric-sazporto.md).
// Data: motion/proyek/2026-12-08-rap-monster/align.py (timing kata, beat) + code.py (lirik -> baris kode) -> rap-data.json.
// Editor kode 3D miring, kata diketik sinkron vokal, blok highlight + kursor, autocomplete palsu di punchline, cincin cahaya,
// depth of field per baris, bara api + abu (tema "bikin tabakar manyala"), kamera pindah sudut tiap baris + hentakan di beat.
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from "remotion";
import D from "./rap-data.json";

type Seg = { s: string; c: string; w: number };
type Word = { w: string; line: number; t: number; e: number };
const WORDS = D.words as Word[];
const CODE = D.code as Seg[][];
const BEATS = D.beats as number[];
const VEND = WORDS[WORDS.length - 1].e;

const FS = 50, CW = FS * 0.6, LH = 80, GUT = 150, PADX = 40, ROW0 = 2;
const K = {
  bg: "#0A0705", panel: "#130D09", line: "#1C130D", base: "#E3CDAF", pn: "#8E7763", kw: "#FF6B3D", call: "#FFB347", prop: "#F2D7B0",
  id: "#EBC79B", str: "#FFD98A", cm: "#7A6655", hl: "#FF9F1C", hlText: "#1A0E04", cur: "#FFC266", gut: "#5E4C3E", ember: "#FF8A2A",
};
const cl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ease = (t: number, a: number, b: number, v0 = 0, v1 = 1) => interpolate(t, [a, b], [v0, v1], { ...cl, easing: (x) => 1 - Math.pow(1 - x, 3) });
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const useFonts = () => {
  const [h] = React.useState(() => delayRender("fonts"));
  React.useEffect(() => {
    const fs = [["JBM", "rap/jbm-700.woff2", "700"], ["JBM", "rap/jbm-800.woff2", "800"], ["JBM", "rap/jbm-500.woff2", "500"], ["IDBlack", "fonts/InterDisplay-Black.ttf", "900"]].map(
      ([n, p, w]) => new FontFace(n, `url(${staticFile(p)})`, { weight: w }).load().then((ff) => (document as any).fonts.add(ff)));
    Promise.all(fs).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

// ---------- tata letak kode: baris header + baris lirik + penutup
type Cell = { text: string; c: string; w: number; col: number; reveal: number; dur: number };
const HEADER: Seg[][] = [
  [{ s: "// rap_monster.js · Rhosy Snap", c: "cm", w: -1 }],
  [{ s: "async", c: "kw", w: -1 }, { s: " ", c: "pn", w: -1 }, { s: "function", c: "kw", w: -1 }, { s: " ", c: "pn", w: -1 }, { s: "rapMonster", c: "call", w: -1 }, { s: "() {", c: "pn", w: -1 }],
];
const LAYOUT = (() => {
  const rows: Cell[][] = [];
  HEADER.forEach((segs) => { let col = 0; rows.push(segs.map((s) => { const c = { text: s.s, c: s.c, w: -1, col, reveal: -1, dur: 0 }; col += s.s.length; return c; })); });
  CODE.forEach((segs, li) => {
    let col = 2;
    const firstW = segs.find((s) => s.w >= 0)!.w;
    const lastW = [...segs].reverse().find((s) => s.w >= 0)!.w;
    const cells: Cell[] = [];
    segs.forEach((s, k) => {
      let reveal: number, dur = 0;
      if (s.w >= 0) { const W = WORDS[s.w]; reveal = W.t; dur = Math.min(0.22, Math.max(0.05, W.e - W.t)); }
      else {
        const nx = segs.slice(k + 1).find((q) => q.w >= 0);
        reveal = nx ? WORDS[nx.w].t - 0.01 : Math.min(WORDS[lastW].e, WORDS[lastW].t + 0.35);
      }
      cells.push({ text: s.s, c: s.c, w: s.w, col, reveal, dur }); col += s.s.length;
    });
    void firstW;
    rows.push(cells);
  });
  rows.push([{ text: "}", c: "pn", w: -1, col: 0, reveal: VEND + 0.2, dur: 0 }]);
  return rows;
})();
const WPOS = (() => {   // posisi tiap kata di bidang editor
  const p: { x: number; y: number; row: number; col: number; len: number }[] = [];
  LAYOUT.forEach((cells, r) => cells.forEach((c) => { if (c.w >= 0) p[c.w] = { x: GUT + PADX + (c.col + c.text.length / 2) * CW, y: r * LH + LH / 2, row: r, col: c.col, len: c.text.length }; }));
  return p;
})();
const LINE_T0 = D.lines.map((l: { w0: number }) => WORDS[l.w0].t);
const lineAt = (t: number) => { let k = 0; for (let i = 0; i < LINE_T0.length; i++) if (LINE_T0[i] <= t + 0.05) k = i; return k; };
const wordAt = (t: number) => { let k = 0; for (let i = 0; i < WORDS.length; i++) if (WORDS[i].t <= t) k = i; return k; };
const PUNCH: Record<string, string[]> = {
  project: ["project", "promise", "print", "proxy", "push"], kendali: ["kendali", "keys", "kill", "kind", "kick"],
  Rhosy: ["Rhosy", "return", "reduce", "replace", "resolve"], tabakar: ["tabakar", "throw", "toString", "then", "trim"],
  nyali: ["nyali", "null", "number", "new", "navigator"], pala: ["pala", "parse", "push", "padStart", "promise"],
  editan: ["editan", "every", "entries", "emit", "error"], gangster: ["gangster", "get", "global", "generate", "goto"],
  cinta: ["cinta", "catch", "concat", "console", "class"], sapu: ["sapu", "slice", "sort", "split", "splice"],
  heboh: ["heboh", "hasOwn", "handle", "hidden", "href"], bicara: ["bicara", "bind", "break", "buffer", "blob"],
  batu: ["batu", "bind", "body", "boolean", "blur"], bantai: ["bantai", "break", "buffer", "bind", "bubble"],
  sindiran: ["sindiran", "setTimeout", "split", "string", "symbol"],
};
const PUNCH_IDX = WORDS.map((w, i) => (PUNCH[w.w.replace(/[^\w-]/g, "")] ? i : -1)).filter((i) => i >= 0)
  .filter((i, k, a) => k === 0 || WORDS[i].t - WORDS[a[k - 1]].t > 1.2);

// ---------- kamera: rata-rata gaussian posisi kata (halus), sudut berganti tiap baris, outro mundur
const useCamera = (t: number) => {
  const { fps, durationInFrames } = useVideoConfig();
  const track = React.useMemo(() => {
    const out: { x: number; y: number }[] = [];
    for (let f = 0; f < durationInFrames; f++) {
      const tt = f / fps; let sx = 0, sy = 0, sw = 0;
      for (let i = 0; i < WORDS.length; i++) {
        const d = tt - WORDS[i].t; if (d < -0.15) break;
        const w = Math.exp(-((d - 0.1) * (d - 0.1)) / (2 * 0.32 * 0.32)) + 1e-6;
        sx += w * WPOS[i].x; sy += w * WPOS[i].y; sw += w;
      }
      let x = sw > 1e-4 ? sx / sw : WPOS[0].x, y = sw > 1e-4 ? sy / sw : WPOS[0].y - LH;
      // kata aktif harus tetap di layar: maks 140 unit di kanan / 170 di kiri titik kamera
      const a = wordAt(tt), ax = WPOS[a].x + (WPOS[a].len * CW) / 2;
      x = Math.min(Math.max(x, ax - 140), ax + 170);
      out.push({ x, y });
    }
    // haluskan ulang (EMA maju-mundur) supaya batas di atas tidak patah-patah
    for (const dir of [1, -1]) {
      const r = dir === 1 ? out.keys() : [...out.keys()].reverse();
      let px = -1e9, py = 0;
      for (const f of r) { if (px > -1e8) { out[f].x = px + (out[f].x - px) * 0.3; out[f].y = py + (out[f].y - py) * 0.3; } px = out[f].x; py = out[f].y; }
    }
    return out;
  }, [fps, durationInFrames]);
  const f = Math.min(track.length - 1, Math.max(0, Math.round(t * fps)));
  return track[f];
};
const ANG = (l: number) => ({ ry: [24, -20, 16, -26][l % 4], rx: [12, 8, 14, 9][l % 4], rz: [-3, 2.5, -1.5, 3][l % 4], s: [1.45, 1.6, 1.4, 1.65][l % 4] });

// ---------- partikel bara api + abu (ruang layar)
const Embers: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: 70 }, (_, i) => {
      const big = i < 8;
      const sp = 60 + rnd(i) * 140 * (big ? 2.2 : 1);
      const y = 1980 - ((t * sp + rnd(i + 9) * 2100) % 2150);
      const x = rnd(i + 3) * 1080 + Math.sin(t * (0.6 + rnd(i + 5)) + i) * (30 + rnd(i) * 50);
      const sz = big ? 22 + rnd(i + 2) * 26 : 3 + rnd(i + 2) * 7;
      const fl = 0.55 + 0.45 * Math.sin(t * (6 + rnd(i) * 8) + i * 3);
      const ash = i % 5 === 4;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: sz, height: ash ? sz * 0.6 : sz, borderRadius: ash ? 2 : "50%",
        background: ash ? "#3a2c24" : `radial-gradient(circle, #FFE6A8 0%, ${K.ember} 45%, rgba(255,80,20,0) 72%)`,
        opacity: (ash ? 0.5 : fl) * (big ? 0.55 : 0.9), filter: big ? "blur(7px)" : ash ? "blur(0.5px)" : "blur(0.4px)",
        transform: ash ? `rotate(${t * 90 + i * 40}deg)` : undefined }} />;
    })}
  </AbsoluteFill>
);

// ---------- editor
const Editor: React.FC<{ t: number; act: number; activeRow: number }> = ({ t, act, activeRow }) => {
  const width = GUT + PADX * 2 + 82 * CW, height = LAYOUT.length * LH;
  const W = WORDS[act];
  const curRow = WPOS[act].row;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width, height, fontFamily: "JBM", fontWeight: 700, fontSize: FS, whiteSpace: "pre" }}>
      {/* panel */}
      <div style={{ position: "absolute", left: 0, top: -150, width, height: height + 260, borderRadius: 28, background: K.panel, border: "2px solid #2a1d14",
        boxShadow: "0 0 160px rgba(255,120,30,.12), 0 60px 160px rgba(0,0,0,.8)" }}>
        <div style={{ position: "absolute", left: 30, top: 30, display: "flex", gap: 16 }}>{["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} style={{ width: 22, height: 22, borderRadius: 11, background: c, display: "block" }} />)}</div>
        <div style={{ position: "absolute", left: 150, top: 18, padding: "8px 26px", borderRadius: 10, background: "#1E140E", fontSize: 30, fontWeight: 500, color: K.pn }}>JS  rap_monster.js</div>
        <div style={{ position: "absolute", left: 30, bottom: 26, fontSize: 28, fontWeight: 500, color: K.gut }}>⎇ main</div>
      </div>
      {/* baris */}
      {LAYOUT.map((cells, r) => {
        const vis = r < ROW0 || cells.some((c) => c.reveal <= t);
        if (!vis) return null;
        const dist = Math.abs(r - activeRow);
        const blur = Math.min(7, dist * 1.7);
        const isAct = r === activeRow;
        return (
          <div key={r} style={{ position: "absolute", left: 0, top: r * LH, height: LH, width, filter: blur > 0.2 ? `blur(${blur}px)` : undefined, opacity: isAct ? 1 : Math.max(0.35, 1 - dist * 0.16) }}>
            {isAct && <div style={{ position: "absolute", left: -400, right: -1200, top: 0, bottom: 0, background: "linear-gradient(90deg, rgba(255,140,40,.22), rgba(255,140,40,.12) 60%, rgba(255,140,40,0))",
              borderLeft: `8px solid ${K.hl}` }} />}
            <div style={{ position: "absolute", left: 0, width: GUT - 30, top: 0, lineHeight: `${LH}px`, textAlign: "right", color: isAct ? K.cur : K.gut, fontWeight: 500, fontSize: FS * 0.8 }}>{r + 1}</div>
            <div style={{ position: "absolute", left: GUT + PADX, top: 0, lineHeight: `${LH}px` }}>
              {cells.map((c, k) => {
                if (c.reveal > t) return null;
                const n = c.dur > 0 ? Math.max(1, Math.ceil(c.text.length * Math.min(1, (t - c.reveal) / c.dur))) : c.text.length;
                const txt = c.text.slice(0, n);
                const on = c.w === act && isAct && t < VEND + 0.1;
                const col = c.c === "kw" ? K.kw : c.c === "call" ? K.call : c.c === "prop" ? K.prop : c.c === "id" ? K.id : c.c === "str" ? K.str : c.c === "cm" ? K.cm : K.pn;
                return <span key={k} style={{ position: "absolute", left: c.col * CW, color: on ? K.hlText : col, fontStyle: c.c === "cm" ? "italic" : undefined,
                  background: on ? K.hl : undefined, borderRadius: on ? 10 : undefined, boxShadow: on ? `0 0 34px ${K.hl}aa` : undefined, padding: on ? "4px 0" : undefined }}>{txt}</span>;
              })}
            </div>
          </div>
        );
      })}
      {/* kursor */}
      {(() => {
        const cells = LAYOUT[curRow];
        let endCol = 2;
        cells.forEach((c) => { if (c.reveal <= t) { const n = c.dur > 0 ? Math.ceil(c.text.length * Math.min(1, (t - c.reveal) / c.dur)) : c.text.length; endCol = Math.max(endCol, c.col + n); } });
        const blink = t - W.t > 0.3 ? (Math.floor(t * 2.4) % 2 ? 0.15 : 1) : 1;
        return <div style={{ position: "absolute", left: GUT + PADX + endCol * CW + 4, top: curRow * LH + 12, width: 6, height: LH - 24, background: K.cur, opacity: blink, boxShadow: `0 0 18px ${K.cur}` }} />;
      })()}
      {/* autocomplete + cincin di punchline */}
      {PUNCH_IDX.map((i) => {
        const a = WORDS[i].t, life = t - a;
        if (life < -0.05 || life > 1.1) return null;
        const p = WPOS[i];
        const op = ease(life, 0, 0.08) * (1 - ease(life, 0.85, 1.1));
        const items = PUNCH[WORDS[i].w.replace(/[^\w-]/g, "")];
        const icon = ["{}", "ƒ", "x", "ƒ", "ƒ"];
        const icc = ["#FFB347", "#c792ea", "#82aaff", "#c792ea", "#c792ea"];
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: GUT + PADX + p.col * CW - 20, top: (p.row + 1) * LH + 6, width: 560, borderRadius: 14, background: "#1B120C",
              border: "2px solid #3a2718", boxShadow: "0 30px 60px rgba(0,0,0,.6)", opacity: op, fontSize: FS * 0.78, padding: "10px 0",
              transform: `translateY(${(1 - ease(life, 0, 0.12)) * -20}px)` }}>
              {items.map((it, k) => {
                const typed = Math.max(1, Math.min(it.length, Math.ceil(it.length * Math.min(1, life / 0.2))));
                return <div key={it + k} style={{ display: "flex", gap: 20, padding: "6px 22px", background: k === 0 ? "rgba(255,159,28,.18)" : undefined, color: k === 0 ? K.base : "#9b8572" }}>
                  <span style={{ color: icc[k], width: 50, fontWeight: 800 }}>{icon[k]}</span>
                  <span><b style={{ color: K.hl }}>{it.slice(0, k === 0 ? typed : 1)}</b>{it.slice(k === 0 ? typed : 1)}</span></div>;
              })}
            </div>
            {[0, 0.18, 0.36].map((d) => {
              const q = ease(life, d, d + 0.8);
              return <div key={d} style={{ position: "absolute", left: p.x - 60 - q * 260, top: p.y - 30 - q * 130, width: 120 + q * 520, height: 60 + q * 260, borderRadius: "50%",
                border: `3px solid ${K.hl}`, opacity: (1 - q) * 0.8 * (life > d ? 1 : 0), boxShadow: `0 0 30px ${K.hl}66` }} />;
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const RapMonster: React.FC = () => {
  useFonts();
  const fr = useCurrentFrame(), { fps, durationInFrames } = useVideoConfig();
  const t = fr / fps, DUR = durationInFrames / fps;
  const act = wordAt(t);
  const line = lineAt(t);
  const activeRow = t < WORDS[0].t ? ROW0 : WPOS[act].row;
  const cam = useCamera(t);
  // sudut kamera: transisi 0,55 dtk ke sudut baris baru
  const a0 = ANG(Math.max(0, line - 1)), a1 = ANG(line);
  const k = ease(t, LINE_T0[line], LINE_T0[line] + 0.55);
  const mix = (p: number, q: number) => p + (q - p) * (line === 0 ? 1 : k);
  let ry = mix(a0.ry, a1.ry) + Math.sin(t * 0.7) * 3, rx = mix(a0.rx, a1.rx), rz = mix(a0.rz, a1.rz), sc = mix(a0.s, a1.s);
  // hentakan beat
  let lb = -9; for (const b of BEATS) if (b <= t) lb = b;
  const bump = Math.exp(-(t - lb) / 0.1) * (t - lb < 0.5 ? 1 : 0);
  sc *= 1 + bump * 0.035;
  // outro: mundur memperlihatkan seluruh file
  const out = ease(t, VEND + 0.1, VEND + 1.6);
  const fullX = GUT + PADX + 40 * CW, fullY = (LAYOUT.length * LH) / 2;
  const cx = cam.x + (fullX - cam.x) * out, cy = cam.y + (fullY - cam.y) * out;
  sc = sc * (1 - out) + 0.3 * out; ry = ry * (1 - out) + -14 * out; rx = rx * (1 - out) + 10 * out; rz = rz * (1 - out);
  const sx = out < 0.5 ? (lb > 0 ? Math.sin(t * 90) * 5 * bump : 0) : 0;
  // guncangan di kata kasar
  const shakeW = WORDS.findIndex((w) => /f-ck|b-ngsat/.test(w.w) && t >= w.t && t < w.t + 0.35);
  const shake = shakeW >= 0 ? Math.sin(t * 120) * 10 * (1 - (t - WORDS[shakeW].t) / 0.35) : 0;
  const endFade = ease(t, DUR - 1.0, DUR - 0.2);
  return (
    <AbsoluteFill style={{ background: K.bg, overflow: "hidden" }}>
      <Audio src={staticFile("rap/song.mp3")} />
      <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 70%, rgba(255,90,20,.22) 0%, rgba(10,7,5,0) 70%), radial-gradient(70% 40% at 30% 20%, rgba(255,160,60,.08), rgba(0,0,0,0) 70%)" }} />
      <AbsoluteFill style={{ perspective: 1300, perspectiveOrigin: "50% 45%", transform: `translate(${sx + shake}px, ${shake * 0.4}px)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0",
          transform: `translate(${480}px, ${930}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc}) translate(${-cx}px, ${-cy}px)` }}>
          <Editor t={t} act={act} activeRow={activeRow} />
        </div>
      </AbsoluteFill>
      <Embers t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.75) 100%)", pointerEvents: "none" }} />
      {/* kredit + watermark */}
      <div style={{ position: "absolute", left: 60, top: 262, fontFamily: "JBM", fontWeight: 700, fontSize: 26, letterSpacing: ".08em", color: "#E3CDAF", opacity: 0.85 }}>
        <span style={{ color: K.hl }}>♪</span> Rhosy Snap · Rap Monster</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1525, textAlign: "center", fontFamily: "IDBlack", fontSize: 36, color: "#F4ECE2", opacity: 0.9 }}>
        Endrich<span style={{ color: K.hl }}>Tech</span></div>
      {/* kartu penutup */}
      <AbsoluteFill style={{ background: `rgba(10,7,5,${endFade * 0.85})`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: ease(t, VEND + 0.9, VEND + 1.4) }}>
        <div style={{ fontFamily: "JBM", fontWeight: 800, fontSize: 92, color: K.hl, textShadow: `0 0 40px ${K.hl}88` }}>rapMonster()</div>
        <div style={{ fontFamily: "JBM", fontWeight: 700, fontSize: 40, color: K.base, marginTop: 18 }}>Rhosy Snap</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
