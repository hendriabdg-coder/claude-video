// Reel perkenalan 9:16 · "100+ video AI · Hai, aku Endrich" — gaya reel portofolio titik merah (referensi/teknik-portfolio-reddot-hamzajilani.md).
// Satu benang merah: titik merah (isi angka 0, titik huruf i, tanda titik, bola memantul, lubang hitam, kotak penghitung, gelombang).
// Tanpa VO, musik Eleven Music. Waktu adegan di-snap ke beat musik (profil-data.json dari motion/proyek/2026-12-10-profil-endrich/beats.py).
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from "remotion";
import D from "./profil-data.json";

const S = D.scenes as Record<string, number>;     // awal tiap adegan (detik, sudah di-snap ke beat)
const BEAT = D.beat as number;                      // durasi satu ketukan
const RED = "#DC2626", LIGHT = "#E7E7E7", INK = "#0B0B0B", GREY = "#8A8A8A";
const f = (n: string) => staticFile(`profil/${n}`);
const cl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const eo = (x: number) => 1 - Math.pow(1 - x, 4);
const ease = (t: number, a: number, b: number, v0 = 0, v1 = 1) => interpolate(t, [a, b], [v0, v1], { ...cl, easing: eo });
const eio = (t: number, a: number, b: number, v0 = 0, v1 = 1) => interpolate(t, [a, b], [v0, v1], { ...cl, easing: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) });
const win = (t: number, a: number, b: number, fi = 0.15, fo = 0.15) => interpolate(t, [a, a + fi, b - fo, b], [0, 1, 1, 0], cl);

const useFonts = () => {
  const [h] = React.useState(() => delayRender("fonts"));
  React.useEffect(() => {
    const fs = [["IDBlack", "fonts/InterDisplay-Black.ttf", "900"], ["IDBold", "fonts/InterDisplay-Bold.ttf", "700"], ["IDSemi", "fonts/InterDisplay-SemiBold.ttf", "600"], ["JBM", "rap/jbm-500.woff2", "500"]].map(
      ([n, p, w]) => new FontFace(n, `url(${staticFile(p)})`, { weight: w }).load().then((ff) => (document as any).fonts.add(ff)));
    Promise.all(fs).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};
const Mono: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) =>
  <div style={{ fontFamily: "JBM", fontSize: 24, letterSpacing: ".14em", textTransform: "uppercase", ...style }}>{children}</div>;

// teks masuk: naik + blur kecil; keluar: naik + memudar + blur
const Rise: React.FC<{ t: number; a: number; b?: number; children: React.ReactNode; style?: React.CSSProperties; d?: number }> = ({ t, a, b = 999, children, style, d = 40 }) => {
  const i = ease(t, a, a + 0.35), o = ease(t, b - 0.25, b);
  return <div style={{ opacity: i * (1 - o), transform: `translateY(${(1 - i) * d - o * d}px)`, filter: i < 0.99 || o > 0.01 ? `blur(${((1 - i) + o) * 8}px)` : undefined, ...style }}>{children}</div>;
};
const Dot: React.FC<{ x: number; y: number; r: number; sx?: number; sy?: number; color?: string; op?: number }> = ({ x, y, r, sx = 1, sy = 1, color = RED, op = 1 }) =>
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: color, opacity: op, transform: `scale(${sx}, ${sy})` }} />;

// ---------- A-B: 100+ dengan cairan merah mengisi angka 0, lalu zoom masuk ke 0 sampai layar merah
const ZX0 = 280, ZX1 = 502;   // batas horizontal angka 0 pertama (dicek dari still)
const SceneNumber: React.FC<{ t: number }> = ({ t }) => {
  const a = S.A, b = S.B, c = S.C;
  if (t > c + 0.05) return null;
  const drop = ease(t, a + 0.1, a + 0.55);                 // garis merah jatuh
  const fill = ease(t, a + 0.5, b - 0.1);                  // tinggi cairan
  const wob = Math.sin(t * 9) * 6 * (1 - fill);
  const zoom = Math.pow(eio(t, b, c), 2.2);
  const sc = 1 + zoom * 60;
  // pusat angka 0 pertama sebagai titik zoom
  const ox = (ZX0 + ZX1) / 2, oy = 915;
  return (
    <AbsoluteFill style={{ background: LIGHT }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${ox}px ${oy}px`, transform: `scale(${sc})` }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <clipPath id="zone"><rect x={ZX0} y={700} width={ZX1 - ZX0} height={340} /></clipPath>
            <clipPath id="zero"><text x={540} y={1000} textAnchor="middle" fontFamily="IDBlack" fontSize={330} letterSpacing="-10">100+</text></clipPath>
          </defs>
          <text x={540} y={1000} textAnchor="middle" fontFamily="IDBlack" fontSize={330} letterSpacing="-10" fill={INK}>100+</text>
          <g clipPath="url(#zero)">
            <path d={`M270 ${1000 - fill * 240} Q 380 ${1000 - fill * 240 - wob} 430 ${1000 - fill * 240} T 530 ${1000 - fill * 240} V 1020 H 270 Z`} fill={RED} clipPath="url(#zone)" />
          </g>
        </svg>
        <div style={{ position: "absolute", left: ox - 4, top: 560, width: 8, height: (oy - 560) * drop, background: `linear-gradient(${RED}00, ${RED})`, opacity: 1 - fill * 0.9, borderRadius: 4 }} />
        <Mono style={{ position: "absolute", left: 0, right: 0, top: 1040, textAlign: "center", color: GREY, opacity: 1 - zoom * 4 }}>Video AI</Mono>
      </div>
      <AbsoluteFill style={{ background: RED, opacity: ease(t, c - 0.18, c - 0.02) }} />
    </AbsoluteFill>
  );
};

// ---------- C-E: "Hai" (titik i = titik merah), perkenalan, "Aku bikin AI masuk akal."
const SceneHello: React.FC<{ t: number }> = ({ t }) => {
  const c = S.C, d = S.D, e = S.E, fF = S.F;
  if (t < c - 0.05 || t > fF + 0.3) return null;
  const toLight = ease(t, c, c + 0.25);
  // titik merah: dari layar penuh mengecil jadi titik huruf i, lalu memantul ke akhir baris
  const shrink = eio(t, c, c + 0.35);
  const r = 1300 * (1 - shrink) + 34 * shrink;
  const bounce = Math.abs(Math.sin(Math.max(0, t - (c + 0.35)) * Math.PI / BEAT)) * 26 * (t < d ? 1 : 0);
  const helloOut = ease(t, d - 0.15, d + 0.1);
  return (
    <AbsoluteFill style={{ background: LIGHT }}>
      <AbsoluteFill style={{ background: RED, opacity: 1 - toLight }} />
      {/* Hai besar */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center", fontFamily: "IDBlack", fontSize: 360, color: INK, letterSpacing: "-0.04em",
        opacity: ease(t, c + 0.1, c + 0.3) * (1 - helloOut), transform: `scale(${1 - helloOut * 0.4})`, lineHeight: 1 }}>
        Ha<span style={{ position: "relative" }}>ı</span></div>
      {t < d + 0.1 && <Dot x={685} y={735 - bounce} r={r} sx={1 + (bounce < 3 && t > c + 0.4 ? 0.15 : 0)} sy={1 - (bounce < 3 && t > c + 0.4 ? 0.12 : 0)} op={1 - helloOut} />}
      {/* perkenalan baris demi baris */}
      <div style={{ position: "absolute", left: 110, top: 620, fontFamily: "IDBlack", fontSize: 92, lineHeight: 1.08, color: INK, letterSpacing: "-0.02em" }}>
        <Rise t={t} a={d} b={e}>Hai, aku</Rise>
        <Rise t={t} a={d + BEAT} b={e}>Endrich.</Rise>
        <Rise t={t} a={d + BEAT * 2} b={e}><span>Kreator AI & tech</span><span style={{ color: RED }}>.</span></Rise>
      </div>
      <div style={{ position: "absolute", left: 110, top: 720, fontFamily: "IDBlack", fontSize: 110, lineHeight: 1.04, color: INK, letterSpacing: "-0.02em" }}>
        <Rise t={t} a={e} b={fF}>Aku bikin AI</Rise>
        <Rise t={t} a={e + BEAT * 0.5} b={fF}>masuk akal<span style={{ color: RED }}>.</span></Rise>
      </div>
    </AbsoluteFill>
  );
};

// ---------- F: YANG AKU KERJAKAN, daftar keahlian bergulir + penghitung 01 / 08
const SKILLS = ["Riset berita AI", "Naskah 30 detik", "Voice clone", "Motion graphic 3D", "Lyric video kode", "Mixing audio", "Cover & caption", "Keamanan siber"];
const SceneSkills: React.FC<{ t: number }> = ({ t }) => {
  const a = S.F, b = S.G;
  if (t < a - 0.1 || t > b + 0.4) return null;
  const step = (b - a) / SKILLS.length;
  const k = Math.min(SKILLS.length - 1, Math.max(0, Math.floor((t - a) / step)));
  return (
    <AbsoluteFill style={{ background: LIGHT }}>
      <div style={{ position: "absolute", left: 110, top: 760, opacity: win(t, a, b + 0.2, 0.15, 0.3) }}>
        <Mono style={{ color: GREY, marginBottom: 14 }}>Yang aku kerjakan</Mono>
        <div style={{ position: "relative", height: 130 }}>
          {SKILLS.map((s, i) => {
            const st = a + i * step, en = st + step;
            if (t < st - 0.05 || t > en + 0.25) return null;
            const inn = ease(t, st, st + 0.18), out = i < SKILLS.length - 1 ? ease(t, en, en + 0.22) : 0;
            return <div key={s} style={{ position: "absolute", left: 0, top: 0, whiteSpace: "nowrap", fontFamily: "IDBlack", fontSize: 92, letterSpacing: "-0.02em",
              opacity: inn * (1 - out * 0.85), transform: `translateY(${(1 - inn) * 50 - out * 60}px) scale(${1 - out * 0.35})`, transformOrigin: "0 100%",
              filter: out > 0.01 || inn < 0.99 ? `blur(${(out + (1 - inn)) * 6}px)` : undefined, color: out > 0.3 ? GREY : INK }}>
              {s}<span style={{ color: RED }}>.</span></div>;
          })}
        </div>
      </div>
      <Mono style={{ position: "absolute", right: 90, top: 1430, color: GREY, opacity: win(t, a, b + 0.2) }}>
        {SKILLS[k]} <b style={{ color: INK }}>{String(k + 1).padStart(2, "0")}</b> / {String(SKILLS.length).padStart(2, "0")}</Mono>
    </AbsoluteFill>
  );
};

// ---------- G: titik jatuh-memantul (squash & stretch), lalu jadi lubang hitam -> mode gelap
const SceneDrop: React.FC<{ t: number }> = ({ t }) => {
  const a = S.G, b = S.H;
  if (t < a - 0.05 || t > b + 0.1) return null;
  const T = (b - a);
  const p = (t - a) / (T * 0.62);                     // fase pantulan
  let y = 900, sx = 1, sy = 1;
  if (p < 1) {
    const bounces = 3; const ph = p * bounces; const n = Math.floor(ph), fr = ph - n;
    const h = 520 * Math.pow(0.45, n);
    y = 1180 - h * 4 * fr * (1 - fr);
    const imp = Math.max(0, 1 - Math.min(fr, 1 - fr) * 14);
    sx = 1 + imp * 0.35; sy = 1 - imp * 0.3;
  } else { y = 1180 - ease(t, a + T * 0.62, a + T * 0.75, 0, 280); }
  const grow = Math.pow(eio(t, a + T * 0.72, b), 1.6);
  const r = 30 + grow * 1500;
  return (
    <AbsoluteFill style={{ background: LIGHT }}>
      <Dot x={540} y={y} r={30} sx={sx} sy={sy} op={1 - ease(t, a + T * 0.7, a + T * 0.78)} />
      {/* lubang hitam: cincin abu lalu membesar */}
      <div style={{ position: "absolute", left: 540 - r, top: 900 - r, width: r * 2, height: r * 2, borderRadius: "50%", background: INK,
        boxShadow: `0 0 0 ${10 + grow * 30}px rgba(0,0,0,.08)`, opacity: ease(t, a + T * 0.68, a + T * 0.74) }} />
      <Dot x={540} y={900} r={12} op={ease(t, a + T * 0.72, a + T * 0.8) * (1 - ease(t, b - 0.12, b))} />
    </AbsoluteFill>
  );
};

// ---------- H: mode gelap, "AKU UBAH / berita AI jadi cerita 30 detik." + potongan UI buram
const UICard: React.FC<{ kind: number; style: React.CSSProperties }> = ({ kind, style }) => (
  <div style={{ position: "absolute", width: 520, borderRadius: 22, background: "#151515", border: "2px solid #262626", padding: 26, ...style }}>
    {kind === 0 && <><Mono style={{ color: "#777", fontSize: 18 }}>naskah.md</Mono>{[0.9, 0.7, 0.8, 0.5].map((w, i) => <div key={i} style={{ height: 14, width: `${w * 100}%`, background: i === 1 ? RED : "#333", borderRadius: 7, marginTop: 16 }} />)}</>}
    {kind === 1 && <><Mono style={{ color: "#777", fontSize: 18 }}>vo.mp3</Mono><div style={{ display: "flex", alignItems: "center", gap: 5, height: 90, marginTop: 10 }}>
      {Array.from({ length: 40 }, (_, i) => <i key={i} style={{ width: 7, height: 15 + Math.abs(Math.sin(i * 1.7)) * 70, background: i > 26 && i < 31 ? RED : "#444", borderRadius: 4, display: "block" }} />)}</div></>}
    {kind === 2 && <><Mono style={{ color: "#777", fontSize: 18 }}>timeline</Mono>{[0, 1, 2].map((r) => <div key={r} style={{ display: "flex", gap: 8, marginTop: 14 }}>
      {[0.3, 0.2, 0.35, 0.15].map((w, i) => <div key={i} style={{ height: 26, width: `${w * 100}%`, background: (r + i) % 3 === 0 ? "#3a3a3a" : (r === 1 && i === 2) ? RED : "#262626", borderRadius: 6 }} />)}</div>)}</>}
  </div>
);
const SceneIdeas: React.FC<{ t: number }> = ({ t }) => {
  const a = S.H, b = S.I;
  if (t < a - 0.05 || t > b + 0.3) return null;
  const up = ease(t, a + (b - a) * 0.45, a + (b - a) * 0.6);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <div style={{ position: "absolute", left: 110, top: 760 - up * 260 }}>
        <Rise t={t} a={a + 0.1} b={b}><Mono style={{ color: "#9a9a9a" }}>Aku ubah</Mono></Rise>
        <div style={{ fontFamily: "IDBlack", fontSize: 104 - up * 30, lineHeight: 1.05, color: "#fff", letterSpacing: "-0.02em", marginTop: 12 }}>
          <Rise t={t} a={a + 0.15} b={b}>berita AI jadi</Rise>
          <Rise t={t} a={a + 0.15 + BEAT * 0.5} b={b}>cerita 30 detik<span style={{ color: RED }}>.</span></Rise>
        </div>
      </div>
      {[0, 1, 2].map((k) => {
        const st = a + (b - a) * (0.5 + k * 0.14), en = st + (b - a) * 0.3;
        const o = win(t, st, Math.min(en, b), 0.2, 0.25);
        return <UICard key={k} kind={k} style={{ left: 200 + k * 60, top: 860 + k * 40, opacity: o, transform: `scale(${0.9 + o * 0.1}) translateY(${(1 - o) * 40}px)`,
          filter: `blur(${k === 2 ? 0 : 3 - k}px)` }} />;
      })}
    </AbsoluteFill>
  );
};

// ---------- I: SEMUA TAHAP — Riset. Naskah. Suara. Motion. Mixing. Tayang.
const STAGES = ["Riset", "Naskah", "Suara", "Motion", "Mixing", "Tayang"];
const SceneStages: React.FC<{ t: number }> = ({ t }) => {
  const a = S.I, b = S.J;
  if (t < a - 0.05 || t > b + 0.3) return null;
  const step = (b - a - 0.6) / STAGES.length;
  const out = ease(t, b - 0.4, b);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <div style={{ position: "absolute", left: 110, top: 560, opacity: 1 - out }}>
        <Rise t={t} a={a}><Mono style={{ color: "#9a9a9a" }}>Aku pegang</Mono></Rise>
        <Rise t={t} a={a + 0.1}><div style={{ fontFamily: "IDBlack", fontSize: 76, color: "#fff", marginTop: 8 }}>semua tahap<span style={{ color: RED }}>.</span></div></Rise>
        <div style={{ marginTop: 60, position: "relative" }}>
          {STAGES.map((s, i) => {
            const st = a + 0.5 + i * step;
            if (t < st) return null;
            const cur = t < st + step || i === STAGES.length - 1;
            const inn = ease(t, st, st + 0.2);
            const small = cur ? 0 : ease(t, st + step, st + step + 0.2);
            const fs = 120 - small * 74;
            return <div key={s} style={{ fontFamily: cur ? "IDBlack" : "IDBold", fontSize: fs, lineHeight: 1.08, color: cur ? "#fff" : "#6b6b6b", letterSpacing: "-0.02em",
              opacity: inn, transform: `translateY(${(1 - inn) * 40}px)` }}>{s}<span style={{ color: cur ? RED : "#6b6b6b" }}>.</span></div>;
          })}
        </div>
      </div>
      <Dot x={540} y={1080} r={16} op={ease(t, b - 0.35, b - 0.1)} />
    </AbsoluteFill>
  );
};

// ---------- J-K: kotak merah menghitung 2→4→…→100+, grid thumbnail berlipat, lalu grid jadi halftone
const COVERS = Array.from({ length: 21 }, (_, i) => `covers/c${String(i + 1).padStart(2, "0")}.jpg`);
const SceneCount: React.FC<{ t: number }> = ({ t }) => {
  const a = S.J, b = S.K, c = S.L;
  if (t < a - 0.05 || t > c + 0.3) return null;
  const counts = [2, 4, 8, 16, 32, 64, 100];
  const step = (b - a - 0.3) / counts.length;
  const k = Math.min(counts.length - 1, Math.max(0, Math.floor((t - a - 0.3) / step)));
  const n = t < a + 0.3 ? 0 : counts[k];
  const pulse = 1 + 0.12 * Math.exp(-((t - a - 0.3) % step) / 0.08);
  const half = ease(t, b, b + 0.6);                        // grid -> halftone
  const cols = 10, cell = 96;
  const tiles = Array.from({ length: 100 }, (_, i) => i);
  const order = (i: number) => { const x = i % cols, y = Math.floor(i / cols); return Math.hypot(x - 4.5, y - 4.5) + ((i * 37) % 10) / 20; };
  const ranked = [...tiles].sort((p, q) => order(p) - order(q));
  const rank = new Map(ranked.map((v, i) => [v, i]));
  const out = ease(t, c - 0.3, c);
  return (
    <AbsoluteFill style={{ background: INK, opacity: 1 - out }}>
      <div style={{ position: "absolute", left: 540 - (cols * cell) / 2, top: 960 - (cols * cell) / 2 }}>
        {tiles.map((i) => {
          const on = rank.get(i)! < n;
          if (!on) return null;
          const x = (i % cols) * cell, y = Math.floor(i / cols) * cell;
          const age = ease(t, a + 0.3 + Math.max(0, counts.findIndex((c2) => c2 > rank.get(i)!)) * step, a + 0.3 + Math.max(0, counts.findIndex((c2) => c2 > rank.get(i)!)) * step + 0.2);
          const dotR = 8 + ((i * 13) % 5);
          return (
            <div key={i} style={{ position: "absolute", left: x + 8, top: y + 8, width: cell - 16, height: cell - 16, borderRadius: 18 - half * 0, overflow: "hidden",
              background: "#1d1d1d", transform: `scale(${age * (1 - half) + (dotR / 40) * half})`, opacity: age }}>
              <Img src={f(COVERS[i % COVERS.length])} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 * (1 - half) }} />
              <AbsoluteFill style={{ background: "#d9d9d9", opacity: half, borderRadius: "50%" }} />
            </div>
          );
        })}
      </div>
      {/* kotak merah + angka di tengah */}
      <div style={{ position: "absolute", left: 540 - 140, top: 960 - 90, width: 280, height: 180, borderRadius: 26, background: half > 0.5 ? "#111" : "#0f0f0f",
        border: "2px solid #2a2a2a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: ease(t, a + 0.2, a + 0.4),
        boxShadow: "0 20px 60px rgba(0,0,0,.8)" }}>
        <div style={{ fontFamily: "IDBlack", fontSize: 96, color: "#fff", lineHeight: 1 }}>{n >= 100 ? "100+" : n}</div>
        <Mono style={{ color: "#777", fontSize: 18, marginTop: 6 }}>Video</Mono>
      </div>
      <div style={{ position: "absolute", left: 540 - 38 + Math.sin(k * 2.1) * 120 * (1 - half), top: 960 - 210 + Math.cos(k * 1.3) * 40 * (1 - half), width: 76, height: 76, borderRadius: 16,
        background: RED, transform: `scale(${pulse * (1 - half * 0.6)})`, opacity: ease(t, a, a + 0.2) * (1 - ease(t, b + 0.5, b + 0.8)) }} />
    </AbsoluteFill>
  );
};

// ---------- L: kolase karya miring 3D + "Video berikutnya buat kamu."
const SceneCollage: React.FC<{ t: number }> = ({ t }) => {
  const a = S.L, b = S.M;
  if (t < a - 0.35 || t > b + 0.3) return null;
  const z = eio(t, a - 0.3, b);
  const sc = 1.9 - z * 0.75;
  const fade = ease(t, b - 0.35, b);
  return (
    <AbsoluteFill style={{ background: INK, opacity: (1 - fade) * ease(t, a - 0.35, a), perspective: 1600 }}>
      <div style={{ position: "absolute", left: 540, top: 900, transform: `translate(-50%,-50%) rotateX(28deg) rotateZ(-24deg) scale(${sc})`, transformStyle: "preserve-3d" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 230px)", gap: 30 }}>
          {Array.from({ length: 36 }, (_, i) => (
            <div key={i} style={{ width: 230, height: 409, borderRadius: 22, overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,.6)",
              transform: `translateY(${(i % 2 ? 1 : -1) * ((t - a) * 60 % 120)}px)` }}>
              <Img src={f(COVERS[(i * 5) % COVERS.length])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          ))}
        </div>
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 45%, rgba(0,0,0,.92) 78%)" }} />
      <div style={{ position: "absolute", left: 90, top: 1240 }}>
        <Rise t={t} a={a + 0.4}><Mono style={{ color: "#cfcfcf", fontSize: 26, letterSpacing: ".06em", textTransform: "none" }}>100+ video · berita AI tiap minggu · ribuan penonton</Mono></Rise>
        <Rise t={t} a={a + 0.4 + BEAT}><div style={{ fontFamily: "IDBlack", fontSize: 76, color: "#fff", marginTop: 14, letterSpacing: "-0.02em" }}>Video berikutnya buat kamu<span style={{ color: RED }}>.</span></div></Rise>
      </div>
    </AbsoluteFill>
  );
};

// ---------- M: reveal chibi + nama, ditutup gelombang merah
const SceneReveal: React.FC<{ t: number }> = ({ t }) => {
  const a = S.M, b = S.N;
  if (t < a - 0.05 || t > b + 0.6) return null;
  const card = ease(t, a, a + 0.4);
  const name = "Endrich";
  const typed = Math.min(name.length, Math.floor((t - a - 0.4) / 0.06) + 1);
  const wave = eio(t, b - 0.9, b + 0.4);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <div style={{ position: "absolute", left: 110, top: 620, width: 260, height: 260, borderRadius: 28, overflow: "hidden", background: `radial-gradient(circle at 50% 30%, #3b1212, ${RED})`,
        transform: `scale(${0.6 + card * 0.4})`, transformOrigin: "0 100%", opacity: card }}>
        <Img src={f("pose/pose_5_keren.png")} style={{ position: "absolute", left: -10, top: 0, width: 280, objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", left: 110, top: 910, fontFamily: "IDBlack", fontSize: 120, color: "#fff", letterSpacing: "-0.03em", lineHeight: 1 }}>
        {t > a + 0.4 ? name.slice(0, typed) : ""}{typed >= name.length && <span style={{ color: RED }}>.</span>}</div>
      <Rise t={t} a={a + 1.0}><Mono style={{ position: "absolute", left: 110, top: 1060, color: "#9a9a9a" }}>Kreator AI · Endrich Tech</Mono></Rise>
      <Rise t={t} a={a + 1.2}><div style={{ position: "absolute", left: 110, top: 1110, fontFamily: "IDSemi", fontSize: 34, color: "#cfcfcf" }}>Berita AI, dibuat masuk akal.</div></Rise>
      {/* gelombang merah naik dari bawah */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {[0, 1, 2, 3].map((k) => {
          const h = 1920 - wave * (900 + k * 260) + k * 120;
          const ph = t * 3 + k;
          return <path key={k} d={`M0 ${h} C 270 ${h - 60 * Math.sin(ph)}, 540 ${h + 60 * Math.cos(ph)}, 810 ${h - 40 * Math.sin(ph + 1)} S 1080 ${h + 30}, 1080 ${h} V 1920 H 0 Z`}
            fill={["#fca5a5", "#f87171", "#ef4444", RED][k]} opacity={0.95} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- N: outro, 100+ dengan ikon IG menggantikan angka 0, handle
const IG: React.FC<{ s: number; grad: number }> = ({ s, grad }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <defs><linearGradient id="igg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#feda75" /><stop offset=".35" stopColor="#fa7e1e" /><stop offset=".6" stopColor="#d62976" /><stop offset="1" stopColor="#4f5bd5" /></linearGradient></defs>
    <rect x="6" y="6" width="88" height="88" rx="26" fill="none" stroke={grad > 0.5 ? "url(#igg)" : "#fff"} strokeWidth="9" />
    <circle cx="50" cy="50" r="20" fill="none" stroke={grad > 0.5 ? "url(#igg)" : "#fff"} strokeWidth="9" />
    <circle cx="74" cy="26" r="6" fill={grad > 0.5 ? "#d62976" : "#fff"} />
  </svg>
);
const SceneOutro: React.FC<{ t: number }> = ({ t }) => {
  const a = S.N;
  if (t < a - 0.1) return null;
  const inn = ease(t, a, a + 0.5);
  const ig = ease(t, a + 0.6, a + 1.0);
  const grad = Math.floor((t - a) / (BEAT * 2)) % 2;
  return (
    <AbsoluteFill style={{ background: "#2E2E2E", opacity: inn }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, textAlign: "center", fontFamily: "IDBlack", fontSize: 300, color: INK, letterSpacing: "-0.04em", lineHeight: 1 }}>
        1<span style={{ opacity: 1 - ig }}>0</span>0+</div>
      <div style={{ position: "absolute", left: 391 - 93, top: 850, transform: `scale(${ig})`, opacity: ig }}><IG s={210} grad={grad} /></div>
      <Mono style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", color: "#d0d0d0", fontSize: 32, opacity: ease(t, a + 0.9, a + 1.3) }}>@end.rich9</Mono>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1210, textAlign: "center", fontFamily: "IDSemi", fontSize: 30, color: "#a0a0a0", opacity: ease(t, a + 1.3, a + 1.7) }}>
        Follow buat seri berikutnya<span style={{ color: RED }}>.</span></div>
    </AbsoluteFill>
  );
};

export const ProfilEndrich: React.FC = () => {
  useFonts();
  const fr = useCurrentFrame(), { fps } = useVideoConfig();
  const t = fr / fps;
  const dark = t >= S.H - 0.05 && t < S.N - 0.1;
  const ink = dark ? "#fff" : INK;
  return (
    <AbsoluteFill style={{ background: LIGHT, overflow: "hidden" }}>
      <Audio src={f("music.mp3")} />
      <SceneNumber t={t} />
      <SceneHello t={t} />
      <SceneSkills t={t} />
      <SceneDrop t={t} />
      <SceneIdeas t={t} />
      <SceneStages t={t} />
      <SceneCount t={t} />
      <SceneCollage t={t} />
      <SceneReveal t={t} />
      <SceneOutro t={t} />
      {/* watermark handle kecil (seperti referensi) + EndrichTech */}
      {t < S.N && <div style={{ position: "absolute", right: 70, top: 262, display: "flex", alignItems: "center", gap: 12, opacity: 0.75 }}>
        <svg width={34} height={34} viewBox="0 0 100 100"><rect x="8" y="8" width="84" height="84" rx="24" fill="none" stroke={ink} strokeWidth="9" /><circle cx="50" cy="50" r="19" fill="none" stroke={ink} strokeWidth="9" /><circle cx="73" cy="27" r="6" fill={ink} /></svg>
        <Mono style={{ color: ink, fontSize: 20, letterSpacing: ".08em" }}>@end.rich9</Mono></div>}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1525, textAlign: "center", fontFamily: "IDBlack", fontSize: 32, color: ink, opacity: t < S.N ? 0.5 : 0 }}>
        Endrich<span style={{ color: RED }}>Tech</span></div>
    </AbsoluteFill>
  );
};
