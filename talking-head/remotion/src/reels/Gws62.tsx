// Lyric video 9:16 · "GWS62" Ecko Show (bait Kerusuhan-Petinggi), variasi "lirik sebagai kode" dengan TIGA gaya penulisan:
// bait 1 bergaya Java (kerusuhan), bait 2 bergaya Python (tanah_air), bait 3 bergaya Rust (negeri, ditutup panic!). Nama bahasa tidak ditampilkan.
// Data: motion/proyek/2026-12-08-gws62/align.py + code.py -> gws-data.json.
// Efek besar-kecil: kata kode kecil diketik sinkron vokal (kata aktif membesar), 19 kata kunci "meledak" jadi teks raksasa,
// terminal kecil menjalankan tiap file di jeda antar bait. Tema per bait: sirene merah-biru (Java), asap-api (Python), merah darah (Rust).
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from "remotion";
import D from "./gws-data.json";

type Seg = { s: string; c: string; w: number };
type Word = { w: string; line: number; t: number; e: number };
type FileT = { name: string; lang: string; head: string[]; tail: string[]; lines: number[]; ind: number; run: string[] };
const WORDS = D.words as Word[];
const CODE = D.code as Seg[][];
const FILES = D.files as FileT[];
const BIG = D.big as { w: number; text: string }[];
const BEATS = D.beats as number[];
const VEND = WORDS[WORDS.length - 1].e;

const FS = 52, CW = FS * 0.6, LH = 84, GUT = 130, PADX = 36;
const THEME: Record<string, { acc: string; acc2: string; panel: string; icon: string; label: string }> = {
  java: { acc: "#FF3B3B", acc2: "#3B82FF", panel: "#140C0E", icon: "☕", label: "Java" },
  python: { acc: "#FF9A2A", acc2: "#FFD43B", panel: "#15100A", icon: "🐍", label: "Python" },
  rust: { acc: "#E5242B", acc2: "#FF6A3D", panel: "#150909", icon: "🦀", label: "Rust" },
};
const K = { bg: "#070506", base: "#E9DCCF", pn: "#8C7B70", kw: "#FF5E5B", call: "#FFB86B", prop: "#F3E3CF", id: "#EED2B0", str: "#FFD98A", cm: "#7C6A60", gut: "#5A4A44" };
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

// ---------- tata letak: tiga panel ditumpuk miring-zigzag di bidang yang sama
type Cell = { text: string; c: string; w: number; col: number; reveal: number; dur: number };
type Row = { cells: Cell[]; num: number; lyric: number };
type Panel = { f: FileT; x: number; y: number; rows: Row[]; t0: number; t1: number; w: number };
const PANELS: Panel[] = (() => {
  const out: Panel[] = []; let y = 0;
  FILES.forEach((f, pi) => {
    const rows: Row[] = []; let num = 1;
    const t0 = WORDS.find((w) => w.line === f.lines[0])!.t;
    const lastLine = f.lines[f.lines.length - 1];
    const lw = [...WORDS].reverse().find((w) => w.line === lastLine)!; const t1 = Math.min(lw.e, lw.t + 0.6);
    f.head.forEach((h) => rows.push({ cells: [{ text: h, c: "kw", w: -1, col: 0, reveal: t0 - 0.9, dur: 0.5 }], num: num++, lyric: -1 }));
    f.lines.forEach((li) => {
      const segs = CODE[li]; let col = f.ind;
      const lastW = [...segs].reverse().find((s) => s.w >= 0)!.w;
      const cells = segs.map((s, k) => {
        let reveal: number, dur = 0;
        if (s.w >= 0) { const W = WORDS[s.w]; reveal = W.t; dur = Math.min(0.28, Math.max(0.06, W.e - W.t)); }
        else { const nx = segs.slice(k + 1).find((q) => q.w >= 0); reveal = nx ? WORDS[nx.w].t - 0.01 : Math.min(WORDS[lastW].e, WORDS[lastW].t + 0.4); }
        const c: Cell = { text: s.s, c: s.c, w: s.w, col, reveal, dur }; col += s.s.length; return c;
      });
      rows.push({ cells, num: num++, lyric: li });
    });
    f.tail.forEach((h) => rows.push({ cells: [{ text: h, c: "pn", w: -1, col: 0, reveal: t1 + 0.2, dur: 0 }], num: num++, lyric: -1 }));
    const w = GUT + PADX * 2 + Math.max(...rows.map((r) => r.cells.reduce((m, c) => Math.max(m, c.col + c.text.length), 0))) * CW + 80;
    out.push({ f, x: [0, 260, -140][pi], y, rows, t0, t1, w });
    y += rows.length * LH + 520;
  });
  return out;
})();
const WPOS = (() => {
  const p: { x: number; y: number; row: number; col: number; len: number; panel: number }[] = [];
  PANELS.forEach((P, pi) => P.rows.forEach((r, ri) => r.cells.forEach((c) => {
    if (c.w >= 0) p[c.w] = { x: P.x + GUT + PADX + (c.col + c.text.length / 2) * CW, y: P.y + ri * LH + LH / 2, row: ri, col: c.col, len: c.text.length, panel: pi };
  })));
  return p;
})();
const LINE_T0 = D.lines.map((l: { w0: number }) => WORDS[l.w0].t);
const lineAt = (t: number) => { let k = 0; for (let i = 0; i < LINE_T0.length; i++) if (LINE_T0[i] <= t + 0.05) k = i; return k; };
const wordAt = (t: number) => { let k = 0; for (let i = 0; i < WORDS.length; i++) if (WORDS[i].t <= t) k = i; return k; };
const focusW = (t: number) => {   // bobot halus tiap panel (jumlah 1): transisi 0,7 dtk sebelum bait berikut
  const w = PANELS.map((P, i) => ease(t, P.t0 - 1.0, P.t0 - 0.3) * (i + 1 < PANELS.length ? 1 - ease(t, PANELS[i + 1].t0 - 1.0, PANELS[i + 1].t0 - 0.3) : 1));
  if (t < PANELS[0].t0 - 1.0) w[0] = 1;
  const s = w.reduce((a, b) => a + b, 0) || 1; return w.map((v) => v / s);
};
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const lerpC = (cs: string[], w: number[]) => { const v = [0, 0, 0]; cs.forEach((c, i) => hex(c).forEach((x, j) => (v[j] += x * w[i]))); return `rgb(${v.map(Math.round).join(",")})`; };
const panelAt = (t: number) => { let k = 0; PANELS.forEach((P, i) => { if (t >= P.t0 - 1.0) k = i; }); return k; };

const useCamera = (t: number) => {
  const { fps, durationInFrames } = useVideoConfig();
  const track = React.useMemo(() => {
    const out: { x: number; y: number }[] = [];
    for (let f = 0; f < durationInFrames; f++) {
      const tt = f / fps; let sx = 0, sy = 0, sw = 0;
      for (let i = 0; i < WORDS.length; i++) {
        const d = tt - WORDS[i].t; if (d < -0.15) break;
        const w = Math.exp(-((d - 0.1) * (d - 0.1)) / (2 * 0.35 * 0.35)) + 1e-6;
        sx += w * WPOS[i].x; sy += w * WPOS[i].y; sw += w;
      }
      let x = sw > 1e-4 ? sx / sw : WPOS[0].x, y = sw > 1e-4 ? sy / sw : WPOS[0].y - LH;
      // jeda antar bait: kamera sudah meluncur ke panel berikutnya
      const nxt = PANELS.find((P) => tt < P.t0 && tt > P.t0 - 1.0);
      if (nxt) { const k = ease(tt, nxt.t0 - 1.0, nxt.t0 - 0.1); const fp = WPOS[WORDS.findIndex((w) => w.t >= nxt.t0 - 0.01)]; x += (fp.x - 200 - x) * k; y += (fp.y - y) * k; }
      const a = wordAt(tt), ax = WPOS[a].x + (WPOS[a].len * CW) / 2;
      if (!nxt) x = Math.min(Math.max(x, ax - 150), ax + 170);
      out.push({ x, y });
    }
    for (const dir of [1, -1]) {
      const r = dir === 1 ? out.keys() : [...out.keys()].reverse(); let px = -1e9, py = 0;
      for (const f of r) { if (px > -1e8) { out[f].x = px + (out[f].x - px) * 0.3; out[f].y = py + (out[f].y - py) * 0.3; } px = out[f].x; py = out[f].y; }
    }
    return out;
  }, [fps, durationInFrames]);
  return track[Math.min(track.length - 1, Math.max(0, Math.round(t * fps)))];
};
const ANG = (l: number) => ({ ry: [22, -18, 15, -24][l % 4], rx: [12, 8, 15, 9][l % 4], rz: [-2.5, 2, -1.5, 2.8][l % 4], s: [1.4, 1.55, 1.35, 1.6][l % 4] });

// ---------- partikel: bara + abu, warna ikut bait
const Embers: React.FC<{ t: number; acc: string; n: number }> = ({ t, acc, n }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: n }, (_, i) => {
      const big = i < 7; const sp = 50 + rnd(i) * 130 * (big ? 2 : 1);
      const y = 1980 - ((t * sp + rnd(i + 9) * 2100) % 2150);
      const x = rnd(i + 3) * 1080 + Math.sin(t * (0.6 + rnd(i + 5)) + i) * (30 + rnd(i) * 60);
      const sz = big ? 20 + rnd(i + 2) * 26 : 3 + rnd(i + 2) * 7; const ash = i % 4 === 3;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: sz, height: ash ? sz * 0.6 : sz, borderRadius: ash ? 2 : "50%",
        background: ash ? "#3a302c" : `radial-gradient(circle, #FFE1C2 0%, ${acc} 45%, rgba(0,0,0,0) 72%)`,
        opacity: (ash ? 0.55 : 0.6 + 0.3 * Math.sin(t * (1.5 + rnd(i) * 2.5) + i * 3)) * (big ? 0.5 : 0.9), filter: big ? "blur(7px)" : "blur(0.5px)",
        transform: ash ? `rotate(${t * 90 + i * 40}deg)` : undefined }} />;
    })}
  </AbsoluteFill>
);
const Smoke: React.FC<{ t: number; amt: number; tint: string }> = ({ t, amt, tint }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: amt }}>
    {Array.from({ length: 7 }, (_, i) => {
      const x = ((rnd(i) * 1400 + t * (14 + rnd(i + 1) * 20)) % 1700) - 300, y = 300 + rnd(i + 4) * 1400 - Math.sin(t * 0.3 + i) * 80;
      const s = 500 + rnd(i + 7) * 500;
      return <div key={i} style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%",
        background: `radial-gradient(circle, ${tint} 0%, rgba(0,0,0,0) 65%)`, filter: "blur(30px)" }} />;
    })}
  </AbsoluteFill>
);

// ---------- panel editor
const PanelView: React.FC<{ P: Panel; pi: number; t: number; act: number; activeRow: number; activePanel: number; focus: number; rowF: number }> = ({ P, pi, t, act, activeRow, activePanel, focus, rowF }) => {
  const th = THEME[P.f.lang];
  const appear = ease(t, P.t0 - 1.1, P.t0 - 0.4);
  if (appear <= 0) return null;
  const height = P.rows.length * LH;
  const isAP = pi === activePanel;
  const dim = 1 - focus;
  return (
    <div style={{ position: "absolute", left: P.x, top: P.y, width: P.w, height, fontFamily: "JBM", fontWeight: 700, fontSize: FS, whiteSpace: "pre",
      opacity: appear * (1 - dim * 0.55), filter: dim > 0.02 ? `blur(${dim * 4}px)` : undefined,
      transform: `translateZ(${(1 - appear) * -900}px) rotateX(${(1 - appear) * 50}deg)`, transformOrigin: "50% 0" }}>
      <div style={{ position: "absolute", left: 0, top: -150, width: P.w, height: height + 250, borderRadius: 28, background: th.panel, border: `2px solid ${th.acc}44`,
        boxShadow: `0 0 160px ${th.acc}22, 0 60px 160px rgba(0,0,0,.8)` }}>
        <div style={{ position: "absolute", left: 30, top: 32, display: "flex", gap: 16 }}>{["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} style={{ width: 22, height: 22, borderRadius: 11, background: c, display: "block" }} />)}</div>
        <div style={{ position: "absolute", left: 140, top: 16, padding: "8px 24px", borderRadius: 10, background: "rgba(255,255,255,.05)", border: `2px solid ${th.acc}66`,
          fontSize: 30, fontWeight: 700, color: K.base }}>{P.f.name}</div>
        <div style={{ position: "absolute", left: 30, bottom: 24, fontSize: 26, fontWeight: 500, color: K.gut }}>⎇ main · UTF-8</div>
      </div>
      {P.rows.map((r, ri) => {
        if (!r.cells.some((c) => c.reveal <= t)) return null;
        const isAct = isAP && ri === activeRow;
        const dist = isAP ? Math.abs(ri - rowF) : 2;
        const blur = Math.min(5, dist * 1.4);
        return (
          <div key={ri} style={{ position: "absolute", left: 0, top: ri * LH, height: LH, width: P.w, filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined, opacity: Math.max(0.35, 1 - Math.max(0, dist - 0.15) * 0.17) }}>
            {isAct && <div style={{ position: "absolute", left: -400, right: -1200, top: 0, bottom: 0, background: `linear-gradient(90deg, ${th.acc}38, ${th.acc}1c 60%, rgba(0,0,0,0))`, borderLeft: `8px solid ${th.acc}` }} />}
            <div style={{ position: "absolute", left: 0, width: GUT - 28, lineHeight: `${LH}px`, textAlign: "right", color: isAct ? th.acc2 : K.gut, fontWeight: 500, fontSize: FS * 0.78 }}>{r.num}</div>
            <div style={{ position: "absolute", left: GUT + PADX, top: 0, lineHeight: `${LH}px` }}>
              {r.cells.map((c, k) => {
                if (c.reveal > t) return null;
                const n = c.dur > 0 ? Math.max(1, Math.ceil(c.text.length * Math.min(1, (t - c.reveal) / c.dur))) : c.text.length;
                const on = c.w === act && isAct && t < VEND + 0.1;
                const pop = on ? 1 + 0.28 * (1 - ease(t, WORDS[c.w].t + 0.05, WORDS[c.w].t + 0.35)) + 0.1 : 1;
                const col = c.c === "kw" ? K.kw : c.c === "call" ? K.call : c.c === "prop" ? K.prop : c.c === "id" ? K.id : c.c === "str" ? K.str : c.c === "cm" ? K.cm : K.pn;
                return <span key={k} style={{ position: "absolute", left: c.col * CW, color: on ? "#150707" : col, fontStyle: c.c === "cm" ? "italic" : undefined,
                  background: on ? th.acc2 === "#3B82FF" ? th.acc : th.acc2 : undefined, borderRadius: on ? 10 : undefined, boxShadow: on ? `0 0 36px ${th.acc}` : undefined,
                  transform: `scale(${pop})`, transformOrigin: "50% 60%", display: "inline-block", lineHeight: `${LH - 16}px`, marginTop: 8 }}>{c.text.slice(0, n)}</span>;
              })}
            </div>
          </div>
        );
      })}
      {isAP && (() => {
        const r = P.rows[activeRow]; if (!r) return null; let endCol = P.f.ind;
        r.cells.forEach((c) => { if (c.reveal <= t) { const n = c.dur > 0 ? Math.ceil(c.text.length * Math.min(1, (t - c.reveal) / c.dur)) : c.text.length; endCol = Math.max(endCol, c.col + n); } });
        const blink = t - WORDS[act].t > 0.3 ? (Math.floor(t * 2.4) % 2 ? 0.15 : 1) : 1;
        return <div style={{ position: "absolute", left: GUT + PADX + endCol * CW + 6, top: activeRow * LH + 12, width: 6, height: LH - 24, background: th.acc2, opacity: blink, boxShadow: `0 0 18px ${th.acc2}` }} />;
      })()}
    </div>
  );
};

// ---------- kata raksasa (efek besar)
const BigWords: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {BIG.map((b, k) => {
      const a = WORDS[b.w].t;
      const next = k + 1 < BIG.length ? WORDS[BIG[k + 1].w].t : a + 1.6;
      const end = Math.min(a + 1.25, next - 0.02);
      if (t < a - 0.02 || t > end + 0.25) return null;
      const life = t - a;
      const th = THEME[PANELS[WPOS[b.w].panel].f.lang];
      const inP = ease(life, 0, 0.2), outP = ease(t, end, end + 0.3);
      const top = k % 2 ? 1110 : 360;
      const len = b.text.length;
      const size = Math.min(230, 940 / (len * 0.74));
      const hollow = k % 3 === 1;
      const sc = (1.6 - 0.6 * inP) * (1 + life * 0.04) * (1 - outP * 0.25);
      const skew = k % 2 ? -6 : 5;
      return (
        <div key={k} style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", opacity: inP * (1 - outP), transform: `scale(${sc}) skewY(${skew * 0.3}deg) rotate(${skew * 0.4}deg)`,
          filter: inP < 0.98 ? `blur(${((1 - inP) * 6).toFixed(1)}px)` : undefined }}>
          <div style={{ fontFamily: "IDBlack", fontSize: size, lineHeight: 0.95, letterSpacing: "-0.02em",
            color: hollow ? "transparent" : th.acc, WebkitTextStroke: hollow ? `4px ${th.acc}` : `2px rgba(255,255,255,.35)`,
            textShadow: hollow ? `0 0 40px ${th.acc}88` : `0 0 60px ${th.acc}aa, 0 10px 0 rgba(0,0,0,.5)` }}>{b.text}</div>
          <div style={{ fontFamily: "JBM", fontWeight: 500, fontSize: 26, color: "#E9DCCF", opacity: 0.75, marginTop: 10, letterSpacing: ".12em" }}>
            {`// ${PANELS[WPOS[b.w].panel].f.name} : ${WPOS[b.w].row + 1}`}</div>
        </div>
      );
    })}
  </AbsoluteFill>
);

// ---------- terminal kecil di jeda antar bait (efek kecil)
const Terminal: React.FC<{ t: number }> = ({ t }) => (
  <>
    {PANELS.map((P, pi) => {
      const a = P.t1 + 0.1, b = a + (pi + 1 < PANELS.length ? 2.2 : 2.6);
      if (t < a || t > b + 0.3) return null;
      const op = ease(t, a, a + 0.15) * (1 - ease(t, b, b + 0.3));
      const th = THEME[P.f.lang];
      const per = (b - a - 0.2) / P.f.run.length;
      return (
        <div key={pi} style={{ position: "absolute", left: 70, top: 1345, width: 940, padding: "14px 24px", borderRadius: 18, background: "rgba(8,6,6,.92)", border: `2px solid ${th.acc}88`,
          fontFamily: "JBM", fontWeight: 700, fontSize: 25, lineHeight: 1.4, opacity: op, boxShadow: "0 30px 80px rgba(0,0,0,.7)", transform: `translateY(${(1 - op) * 30}px)` }}>
          {P.f.run.map((l, i) => {
            const s = a + 0.05 + i * per; if (t < s) return null;
            const n = Math.ceil(l.length * Math.min(1, (t - s) / Math.max(0.15, per * 0.7)));
            return <div key={i} style={{ color: i === 0 ? "#9fe0a0" : i === 1 ? th.acc : "#E9DCCF", whiteSpace: "pre" }}>{l.slice(0, n)}</div>;
          })}
        </div>
      );
    })}
  </>
);

export const Gws62: React.FC = () => {
  useFonts();
  const fr = useCurrentFrame(), { fps, durationInFrames } = useVideoConfig();
  const t = fr / fps, DUR = durationInFrames / fps;
  const act = wordAt(t), line = lineAt(t), ap = panelAt(t);
  const activeRow = t < WORDS[0].t ? 1 : WPOS[act].row;
  const lang = PANELS[ap].f.lang, th = THEME[lang];
  const fw = focusW(t);
  const acc = lerpC(PANELS.map((P) => THEME[P.f.lang].acc), fw);
  // baris aktif pecahan (blur antarbaris berpindah halus)
  const prevW = WORDS[Math.max(0, WORDS.findIndex((w) => w.line === line) - 1)];
  const rowPrev = WPOS[WORDS.indexOf(prevW)].panel === WPOS[act].panel ? WPOS[WORDS.indexOf(prevW)].row : WPOS[act].row;
  const cam = useCamera(t);
  const a0 = ANG(Math.max(0, line - 1)), a1 = ANG(line);
  const k = ease(t, LINE_T0[line], LINE_T0[line] + 0.55);
  const mix = (p: number, q: number) => p + (q - p) * (line === 0 ? 1 : k);
  let ry = mix(a0.ry, a1.ry) + Math.sin(t * 0.7) * 3, rx = mix(a0.rx, a1.rx), rz = mix(a0.rz, a1.rz), sc = mix(a0.s, a1.s);
  let lb = -9; for (const b of BEATS) if (b <= t) lb = b;
  const bump = Math.exp(-(t - lb) / 0.09) * (t - lb < 0.4 ? 1 : 0);
  sc *= 1 + bump * 0.025;
  // outro: mundur, tiga panel terlihat
  const out = ease(t, VEND + 0.6, VEND + 2.2);
  const allH = PANELS[2].y + PANELS[2].rows.length * LH;
  const cx = cam.x + (700 - cam.x) * out, cy = cam.y + (allH / 2 - cam.y) * out;
  sc = sc * (1 - out) + 0.3 * out; ry = ry * (1 - out) + -16 * out; rx = rx * (1 - out) + 8 * out; rz = rz * (1 - out);
  // guncangan di kata keras
  const hit = BIG.find((b) => t >= WORDS[b.w].t && t < WORDS[b.w].t + 0.25);
  const shake = hit ? Math.sin((t - WORDS[hit.w].t) * 40) * 4 * (1 - (t - WORDS[hit.w].t) / 0.25) : 0;
  // sirene (Java), langit memerah (Python), merah darah (Rust)
  const siren = fw[0];
  const sirenPh = 0.5 + 0.5 * Math.sin(t * Math.PI * 1.6);
  const skyRed = ease(t, WORDS.findIndex((w) => /memerah/.test(w.w)) >= 0 ? WORDS[WORDS.findIndex((w) => /memerah/.test(w.w))].t : 999, 999 + 1) ;
  const memT = WORDS[WORDS.findIndex((w) => /memerah/.test(w.w))].t;
  const red = ease(t, memT - 0.1, memT + 0.8) * (1 - ease(t, PANELS[2].t0 - 0.6, PANELS[2].t0)) * 0.2 + fw[2] * 0.08;
  void skyRed;
  const endFade = ease(t, DUR - 1.4, DUR - 0.3);
  return (
    <AbsoluteFill style={{ background: K.bg, overflow: "hidden" }}>
      <Audio src={staticFile("gws/song.mp3")} />
      <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 72%, ${acc.replace('rgb(', 'rgba(').replace(')', ',.19)')} 0%, rgba(0,0,0,0) 70%)` }} />
      <Smoke t={t} amt={0.45 + fw[1] * 0.45} tint="rgba(140,95,80,.3)" />
      <AbsoluteFill style={{ background: `rgba(220,30,10,${red})`, pointerEvents: "none" }} />
      <AbsoluteFill style={{ perspective: 1300, perspectiveOrigin: "50% 45%", transform: `translate(${shake}px, ${shake * 0.5}px)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transformStyle: "preserve-3d",
          transform: `translate(480px, 930px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc}) translate(${-cx}px, ${-cy}px)` }}>
          {PANELS.map((P, pi) => <PanelView key={pi} P={P} pi={pi} t={t} act={act} activeRow={pi === ap ? activeRow : -9} activePanel={ap}
            focus={Math.max(fw[pi], out)} rowF={rowPrev + (activeRow - rowPrev) * Math.min(1, k)} />)}
        </div>
      </AbsoluteFill>
      {siren > 0.01 && <>
        <AbsoluteFill style={{ pointerEvents: "none", opacity: siren * sirenPh, background: "radial-gradient(60% 40% at 0% 0%, rgba(255,40,40,.32), rgba(0,0,0,0) 70%)" }} />
        <AbsoluteFill style={{ pointerEvents: "none", opacity: siren * (1 - sirenPh), background: "radial-gradient(60% 40% at 100% 0%, rgba(50,110,255,.32), rgba(0,0,0,0) 70%)" }} />
      </>}
      <Embers t={t} acc={acc} n={60} />
      <BigWords t={t} />
      <Terminal t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.78) 100%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 60, top: 262, fontFamily: "JBM", fontWeight: 700, fontSize: 26, letterSpacing: ".08em", color: "#E9DCCF", opacity: 0.85 }}>
        <span style={{ color: acc }}>♪</span> Ecko Show · GWS62</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1525, textAlign: "center", fontFamily: "IDBlack", fontSize: 36, color: "#F4ECE2", opacity: 0.9 }}>
        Endrich<span style={{ color: acc }}>Tech</span></div>
      <AbsoluteFill style={{ background: `rgba(7,5,6,${endFade * 0.88})`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: ease(t, VEND + 1.6, VEND + 2.1) }}>
        <div style={{ fontFamily: "IDBlack", fontSize: 170, color: THEME.rust.acc, letterSpacing: "-0.02em", textShadow: `0 0 60px ${THEME.rust.acc}88` }}>GWS62</div>
        <div style={{ fontFamily: "JBM", fontWeight: 700, fontSize: 38, color: K.base, marginTop: 10 }}>Ecko Show</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
