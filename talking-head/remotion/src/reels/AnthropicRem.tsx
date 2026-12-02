// Reel 9:16 · "Anthropic nginjak rem sendiri" (tunda pelatihan, 100+ staf ke keamanan, usulan batas kecepatan 60–90 hari, kritik lobi) · VO manual Endrich (45,9 dtk).
// Timing: motion/proyek/2026-12-02-anthropic-rem/align.py -> arem-data.json. Helper + Cube/Ring sama dengan RemModel.tsx. Semua visual dibuat sendiri (CSS 3D).
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from "remotion";
import D from "./arem-data.json";

const T: number[] = D.T;
const K = { k: "#07070D", g: "#8B5CF6", g2: "#C4B5FD", r: "#FF4F3A", cr: "#F1EFF7", gy: "#8C8AA0", y: "#F5B301", card: "#13121E", b: "#38BDF8", ok: "#22C55E" };
const f = (n: string) => staticFile(`arem/${n}`);
const fontCss = `
@font-face { font-family: IDBlack; src: url(${staticFile("fonts/InterDisplay-Black.ttf")}); }
@font-face { font-family: IDBold; src: url(${staticFile("fonts/InterDisplay-Bold.ttf")}); }
@font-face { font-family: IDSemi; src: url(${staticFile("fonts/InterDisplay-SemiBold.ttf")}); }`;

const useFonts = () => {
  const [h] = React.useState(() => delayRender("fonts"));
  React.useEffect(() => {
    const fs = [["IDBlack", "InterDisplay-Black.ttf"], ["IDBold", "InterDisplay-Bold.ttf"], ["IDSemi", "InterDisplay-SemiBold.ttf"]].map(
      ([n, p]) => new FontFace(n, `url(${staticFile("fonts/" + p)})`).load().then((ff) => (document as any).fonts.add(ff)));
    Promise.all(fs).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

// ---------- helpers waktu
const useT = () => { const fr = useCurrentFrame(), { fps } = useVideoConfig(); return { t: fr / fps, fr, fps }; };
const cl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const useSp = () => { const { fr, fps } = useT(); return (t0: number, damping = 13, mass = 0.6) => spring({ frame: fr - Math.round(t0 * fps), fps, config: { damping, mass } }); };
const win = (t: number, a: number, b: number, fi = 0.18, fo = 0.2) => interpolate(t, [a, a + fi, b - fo, b], [0, 1, 1, 0], cl);
const ease = (t: number, a: number, b: number, v0 = 0, v1 = 1) => interpolate(t, [a, b], [v0, v1], { ...cl, easing: (x) => 1 - Math.pow(1 - x, 3) });

// teks kata per kata (masuk dari bawah + sedikit rotasi 3D)
const Words: React.FC<{ text: string; at: number; size: number; color?: string; top: number; accent?: string[]; stagger?: number }> =
  ({ text, at, size, color = K.cr, top, accent = [], stagger = 0.07 }) => {
    const sp = useSp();
    return (
      <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", fontFamily: "IDBlack", fontSize: size, lineHeight: 1.02,
        letterSpacing: "-0.02em", color, perspective: 900, textShadow: "0 6px 30px rgba(0,0,0,.7)" }}>
        {text.split(" ").map((w, i) => {
          const s = sp(at + i * stagger, 12, 0.5);
          const isA = accent.includes(w.replace(/[^\w%+-]/g, "").toUpperCase());
          return (
            <span key={i} style={{ display: "inline-block", marginRight: size * 0.22, opacity: s, color: isA ? K.g2 : color,
              transform: `translateY(${(1 - s) * 60}px) rotateX(${(1 - s) * -70}deg)`, transformOrigin: "50% 100%" }}>{w}</span>
          );
        })}
      </div>
    );
  };

const Chip: React.FC<{ at: number; left: number; top: number; bg: string; color?: string; children: React.ReactNode; size?: number }> =
  ({ at, left, top, bg, color = K.k, children, size = 34 }) => {
    const s = useSp()(at, 10, 0.5);
    return <div style={{ position: "absolute", left, top, padding: "12px 26px", borderRadius: 40, background: bg, color, fontFamily: "IDBold", fontSize: size,
      letterSpacing: ".05em", whiteSpace: "nowrap", opacity: Math.min(1, s * 1.5), transform: `scale(${0.5 + 0.5 * s})` }}>{children}</div>;
  };

const Stamp: React.FC<{ at: number; text: string; color: string; top: number; size?: number; rot?: number }> = ({ at, text, color, top, size = 70, rot = -8 }) => {
  const { t } = useT();
  const p = ease(t, at, at + 0.22);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", opacity: p, transform: `scale(${2.2 - 1.2 * p})` }}>
      <span style={{ display: "inline-block", fontFamily: "IDBlack", fontSize: size, color, border: `8px solid ${color}`, borderRadius: 16,
        padding: "4px 30px 10px", transform: `rotate(${rot}deg)`, background: "rgba(7,9,10,.75)" }}>{text}</span>
    </div>
  );
};

// ---------- latar: medan partikel 3D + grid lantai
const Particles: React.FC = () => {
  const { t } = useT();
  const pts = React.useMemo(() => Array.from({ length: 70 }, (_, i) => ({ x: ((i * 397) % 1000) / 1000, y: ((i * 613) % 1000) / 1000, z: ((i * 271) % 1000) / 1000 })), []);
  return (
    <AbsoluteFill style={{ perspective: 800, overflow: "hidden" }}>
      {pts.map((p, i) => {
        const z = ((p.z + t * 0.06) % 1);
        const sc = 0.3 + z * 1.8;
        const x = 540 + (p.x - 0.5) * 1400 * sc, y = 960 + (p.y - 0.5) * 2200 * sc;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 6 * sc, height: 6 * sc, borderRadius: "50%", background: K.g,
          opacity: 0.12 + z * 0.35, filter: `blur(${(1 - z) * 2}px)` }} />;
      })}
      <div style={{ position: "absolute", left: -600, right: -600, bottom: -200, height: 900, transform: "rotateX(72deg)", transformOrigin: "50% 100%",
        backgroundImage: `linear-gradient(rgba(139,92,246,.2) 2px, transparent 2px), linear-gradient(90deg, rgba(139,92,246,.2) 2px, transparent 2px)`,
        backgroundSize: "90px 90px", backgroundPosition: `0 ${(t * 60) % 90}px`, opacity: 0.5,
        maskImage: "linear-gradient(transparent, black 60%)", WebkitMaskImage: "linear-gradient(transparent, black 60%)" }} />
    </AbsoluteFill>
  );
};

// ---------- kubus AI 3D
const Cube: React.FC<{ s: number; label: string; c: string; rot: number; glow?: number }> = ({ s, label, c, rot, glow = 0.5 }) => {
  const face = (tr: string, op = 1): React.CSSProperties => ({ position: "absolute", width: s, height: s, background: `linear-gradient(135deg, ${c}, #1b1530)`,
    border: `3px solid ${c}`, opacity: op, transform: tr, display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "IDBlack", fontSize: s * 0.26, color: "#fff", boxShadow: `0 0 ${40 * glow}px ${c}` });
  return (
    <div style={{ position: "relative", width: s, height: s, transformStyle: "preserve-3d", transform: `rotateX(-22deg) rotateY(${rot}deg)` }}>
      <div style={face(`translateZ(${s / 2}px)`)}>{label}</div>
      <div style={face(`rotateY(180deg) translateZ(${s / 2}px)`)}>{label}</div>
      <div style={face(`rotateY(90deg) translateZ(${s / 2}px)`)}>{label}</div>
      <div style={face(`rotateY(-90deg) translateZ(${s / 2}px)`)}>{label}</div>
      <div style={face(`rotateX(90deg) translateZ(${s / 2}px)`, 0.9)} />
      <div style={face(`rotateX(-90deg) translateZ(${s / 2}px)`, 0.9)} />
    </div>
  );
};
const Ring: React.FC<{ size: number; speed: number; c: string; t0?: number }> = ({ size, speed, c }) => {
  const { t } = useT();
  return (
    <svg viewBox="0 0 200 200" style={{ width: size, height: size, transform: `rotate(${speed}deg)` }}>
      <circle cx="100" cy="100" r="88" fill="none" stroke={`${c}33`} strokeWidth={10} />
      <path d="M100 12 A88 88 0 1 1 22 70" fill="none" stroke={c} strokeWidth={10} strokeLinecap="round" />
      <path d="M22 70 l-6 -26 l24 10" fill={c} />
    </svg>
  );
};

// ---------- S1 hook: injak rem
const S1: React.FC = () => {
  const { t } = useT();
  const op = win(t, 0, T[6] - 0.05, 0.01);
  const press = ease(t, T[3], T[3] + 0.35);
  const needle = ease(t, T[3], T[5] + 0.4, 70, -60);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1200 }}>
      <Words text="ANTHROPIC NGINJAK REM" at={0} size={64} top={345} color={K.y} />
      <div style={{ position: "absolute", left: 140, top: 560, width: 360, height: 520, transformStyle: "preserve-3d", transform: `rotateY(28deg) rotateX(${12 + press * 22}deg)`, transformOrigin: "50% 100%" }}>
        <div style={{ position: "absolute", left: 40, top: 0, width: 280, height: 380, borderRadius: 40, background: "linear-gradient(#3a3550,#1c1830)", border: `6px solid ${K.y}`,
          backgroundImage: "repeating-linear-gradient(0deg, transparent 0 34px, rgba(245,179,1,.35) 34px 44px)" }} />
        <div style={{ position: "absolute", left: 160, top: 370, width: 40, height: 150, background: "#555", borderRadius: 10 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: "IDBlack", fontSize: 54, color: K.cr }}>REM</div>
      </div>
      <div style={{ position: "absolute", left: 560, top: 640, width: 400, height: 300 }}>
        <svg viewBox="0 0 200 130" style={{ width: 400, height: 260 }}>
          <path d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke="rgba(241,239,247,.15)" strokeWidth={14} strokeLinecap="round" />
          <path d="M140 40 A80 80 0 0 1 180 110" fill="none" stroke={K.r} strokeWidth={14} strokeLinecap="round" />
          <line x1="100" y1="110" x2="100" y2="40" stroke={K.cr} strokeWidth={6} strokeLinecap="round" transform={`rotate(${needle} 100 110)`} />
          <circle cx="100" cy="110" r="10" fill={K.cr} /></svg>
        <div style={{ textAlign: "center", fontFamily: "IDBold", fontSize: 30, color: K.gy }}>laju pengembangan</div>
      </div>
      <Chip at={T[4]} left={330} top={1180} bg={K.r} color={K.cr} size={46}>SENDIRI, SUKARELA</Chip>
    </AbsoluteFill>
  );
};

// ---------- S2 tunda 6 minggu, bukan insiden, perketat keamanan
const S2: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[6] - 0.08, T[28] - 0.05);
  const flip = ease(t, T[16], T[18] + 0.3, 0, 180);
  const card = (back: boolean): React.CSSProperties => ({ position: "absolute", inset: 0, borderRadius: 30, background: back ? K.ok : K.cr, color: K.k, backfaceVisibility: "hidden",
    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: back ? "rotateY(180deg)" : undefined, boxShadow: "0 40px 90px rgba(0,0,0,.6)" });
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Words text="TUNDA PELATIHAN MODEL" at={T[6] - 0.05} size={64} top={345} />
      <div style={{ position: "absolute", left: 140, top: 500, width: 420, height: 380, transformStyle: "preserve-3d", transform: `rotateY(${flip}deg)` }}>
        <div style={card(false)}><div style={{ fontFamily: "IDBold", fontSize: 30, color: "#666" }}>RENCANA</div><div style={{ fontFamily: "IDBlack", fontSize: 130 }}>NOV</div></div>
        <div style={card(true)}><div style={{ fontFamily: "IDBold", fontSize: 30 }}>JADI</div><div style={{ fontFamily: "IDBlack", fontSize: 120 }}>JAN</div><div style={{ fontFamily: "IDBold", fontSize: 32 }}>2027</div></div>
      </div>
      <Chip at={T[12]} left={600} top={620} bg={K.y} size={52}>+6 minggu</Chip>
      <div style={{ position: "absolute", left: 600, top: 740, fontFamily: "IDBold", fontSize: 28, color: K.gy, opacity: ease(t, T[12], T[12] + 0.3) }}>minimal</div>
      <div style={{ position: "absolute", left: 110, top: 960, width: 860, padding: "26px 34px", borderRadius: 26, background: K.card, border: "3px solid rgba(241,239,247,.2)",
        display: "flex", alignItems: "center", gap: 24, opacity: ease(t, T[19], T[19] + 0.3) }}>
        <div style={{ fontSize: 70, position: "relative" }}>🚨<i style={{ position: "absolute", left: -6, top: "48%", width: 100, height: 10, background: K.r, borderRadius: 5, transform: `rotate(-30deg) scaleX(${ease(t, T[21], T[22])})` }} /></div>
        <div style={{ fontFamily: "IDBlack", fontSize: 50, color: K.cr }}>Bukan karena insiden</div>
      </div>
      <div style={{ position: "absolute", left: 110, top: 1150, width: 860, padding: "26px 34px", borderRadius: 26, background: K.card, border: `3px solid ${K.ok}`,
        display: "flex", alignItems: "center", gap: 24, opacity: ease(t, T[23], T[23] + 0.3) }}>
        <div style={{ fontSize: 70 }}>🛡</div><div style={{ fontFamily: "IDBlack", fontSize: 50, color: K.ok }}>Perketat keamanan dulu</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- S3 100+ staf pindah ke keamanan
const S3: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[28] - 0.08, T[40] - 0.05);
  const n = Math.round(ease(t, T[30], T[33] + 0.8, 0, 100));
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 320, textAlign: "center" }}>
        <span style={{ fontFamily: "IDBlack", fontSize: 170, color: K.g2 }}>{n}+</span>
        <div style={{ fontFamily: "IDBold", fontSize: 36, color: K.cr }}>staf teknis dipindah</div></div>
      <div style={{ position: "absolute", left: 60, top: 650, width: 960, height: 640, transformStyle: "preserve-3d", transform: "rotateX(30deg)" }}>
        {[["TIM MODEL", 0, K.gy], ["KEAMANAN & PENGAWASAN", 520, K.ok]].map(([lab, x, c]) => (
          <div key={lab as string} style={{ position: "absolute", left: x as number, top: 0, width: 440, height: 560, borderRadius: 28, border: `3px dashed ${c}`, background: "rgba(255,255,255,.02)" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 570, textAlign: "center", fontFamily: "IDBlack", fontSize: 32, color: c as string }}>{lab}</div></div>
        ))}
        {Array.from({ length: 100 }, (_, i) => {
          const at = T[32] + (i % 25) * 0.04 + Math.floor(i / 25) * 0.15;
          const m = ease(t, at, at + 0.5);
          const col = i % 10, row = Math.floor(i / 10);
          const x = 30 + col * 40 + m * 520, y = 40 + row * 50 - Math.sin(m * Math.PI) * 80;
          return <div key={i} style={{ position: "absolute", left: x, top: y, width: 26, height: 26, borderRadius: 13, background: m > 0.5 ? K.ok : K.gy, transform: `translateZ(${Math.sin(m * Math.PI) * 60}px)` }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- S4 Amodei minta batas kecepatan
const S4: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[40] - 0.08, T[57] - 0.05);
  const sp = useSp();
  const s = sp(T[46], 13);
  const sign = sp(T[53], 11);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Words text="TAPI YANG BIKIN HEBOH…" at={T[40] - 0.05} size={76} top={330} color={K.y} />
      <div style={{ position: "absolute", left: 110, top: 470, width: 860, padding: "22px 32px", borderRadius: 26, background: K.card, border: `3px solid ${K.g}`, opacity: s,
        transform: `rotateX(${(1 - s) * 60}deg)` }}>
        <div style={{ fontFamily: "IDBold", fontSize: 24, letterSpacing: ".14em", color: K.gy }}>CEO ANTHROPIC · ESAI 30 NOV 2026</div>
        <div style={{ fontFamily: "IDBlack", fontSize: 60, color: K.cr }}>Dario Amodei <span style={{ fontSize: 30, color: K.g2 }}>→ ke pemerintah AS</span></div>
      </div>
      <div style={{ position: "absolute", left: 290, top: 700, width: 500, height: 640, transformStyle: "preserve-3d", transform: `rotateY(${(1 - sign) * 90 + Math.sin(t) * 12}deg)`, opacity: Math.min(1, sign * 2) }}>
        <div style={{ position: "absolute", left: 230, top: 440, width: 40, height: 200, background: "#888" }} />
        <div style={{ position: "absolute", left: 30, top: 0, width: 440, height: 440, borderRadius: "50%", background: "#fff", border: `40px solid ${K.r}`,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 80px rgba(0,0,0,.6)" }}>
          <div style={{ fontFamily: "IDBlack", fontSize: 120, color: K.k, lineHeight: 1 }}>AI</div>
          <div style={{ fontFamily: "IDBold", fontSize: 30, color: K.k }}>BATAS KECEPATAN</div></div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- S5 aturan: jeda 60–90 hari
const S5: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[57] - 0.08, T[79] - 0.05);
  const sp = useSp();
  const tm = ease(t, T[73], T[78] + 0.3);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Words text="USULAN ATURANNYA" at={T[57] - 0.05} size={80} top={340} color={K.g2} />
      <div style={{ position: "absolute", left: 120, top: 560, opacity: sp(T[58], 12) }}><Cube s={200} label="AI" c={K.g} rot={t * 50} /></div>
      <div style={{ position: "absolute", left: 760, top: 560, opacity: sp(T[70], 12) }}><Cube s={200} label="AI+" c={K.y} rot={t * 50} /></div>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
        <line x1="340" y1="660" x2={340 + 400 * ease(t, T[66], T[72])} y2="660" stroke={K.cr} strokeWidth={8} strokeDasharray="16 12" />
      </svg>
      <div style={{ position: "absolute", left: 470, top: 600, width: 140, height: 120, borderRadius: 20, background: K.r, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "IDBlack", fontSize: 70, opacity: ease(t, T[64], T[64] + 0.2), transform: `scale(${0.6 + 0.4 * ease(t, T[64], T[64] + 0.3)})` }}>✋</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", fontFamily: "IDBold", fontSize: 34, color: K.cr, opacity: ease(t, T[64], T[64] + 0.3) }}>
        nggak boleh langsung dipakai bikin model berikutnya</div>
      <div style={{ position: "absolute", left: 190, top: 980, width: 700, height: 340, borderRadius: 40, background: K.card, border: `4px solid ${K.y}`, opacity: ease(t, T[73], T[73] + 0.3),
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: "IDBold", fontSize: 32, color: K.gy, letterSpacing: ".1em" }}>WAJIB NUNGGU</div>
        <div style={{ fontFamily: "IDBlack", fontSize: 140, color: K.y, lineHeight: 1 }}>60–90</div>
        <div style={{ fontFamily: "IDBlack", fontSize: 50, color: K.cr }}>HARI</div>
        <div style={{ width: 560, height: 18, borderRadius: 9, background: "rgba(241,239,247,.12)", marginTop: 14, overflow: "hidden" }}><div style={{ height: "100%", width: `${tm * 100}%`, background: K.y }} /></div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- S6 masalahnya: 14 hari vs 60–90; kritik lobi
const S6: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[79] - 0.08, T[100] - 0.05);
  const ph2 = ease(t, T[87] - 0.2, T[87] + 0.1);
  const b1 = ease(t, T[80], T[80] + 0.8), b2 = ease(t, T[84], T[86] + 0.5);
  const sp = useSp();
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Words text="MASALAHNYA…" at={T[79] - 0.05} size={110} top={330} color={K.r} />
      <div style={{ opacity: 1 - ph2 }}>
        {[["Usulan buat pemerintah", "60–90 hari", 90, K.y, b1, 560], ["Anthropic sendiri", "14 hari (2 minggu)", 14, K.r, b2, 800]].map(([l, v, d, c, p, y], i) => (
          <div key={i} style={{ position: "absolute", left: 90, top: y as number, width: 900 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "IDBold", fontSize: 36, color: K.cr, marginBottom: 12 }}><span>{l}</span><span style={{ color: c as string, fontFamily: "IDBlack" }}>{v}</span></div>
            <div style={{ height: 70, borderRadius: 18, background: "rgba(241,239,247,.08)" }}>
              <div style={{ height: "100%", width: `${((d as number) / 90) * 100 * (p as number)}%`, background: c as string, borderRadius: 18 }} /></div>
          </div>
        ))}
      </div>
      <div style={{ opacity: ph2 }}>
        <div style={{ position: "absolute", left: 110, top: 520, width: 860, padding: "34px 40px", borderRadius: 30, background: "#F2EDE2", color: "#141414",
          transform: `rotateX(${(1 - sp(T[87], 13)) * 70}deg) rotateZ(-1.5deg)`, opacity: sp(T[87], 13), boxShadow: "0 40px 90px rgba(0,0,0,.6)" }}>
          <div style={{ fontFamily: "IDBold", fontSize: 26, letterSpacing: ".14em", color: "#8a2b16" }}>KATA KRITIKUS</div>
          <div style={{ fontFamily: "IDBlack", fontSize: 58, marginTop: 10, lineHeight: 1.1 }}>"Dulu justru ngelobi nolak aturan AI yang ketat"</div>
          <div style={{ fontFamily: "IDSemi", fontSize: 28, color: "#555", marginTop: 16 }}>contoh: SB 1047 California (2024), Anthropic minta banyak perubahan</div>
        </div>
        <Chip at={T[95]} left={200} top={1000} bg="#2A2440" color={K.cr} size={34}>tuduhan: "regulatory capture"</Chip>
      </div>
    </AbsoluteFill>
  );
};

// ---------- S7 CTA A/B + chibi
const POSES = ["netral", "lambai", "tunjuk", "mikir", "kaget", "keren", "bicara", "kedip"];
const Chibi: React.FC = () => {
  const { t } = useT();
  const track = D.track as [number, string][];
  let pose = "netral";
  for (const [tt, p] of track) if (tt <= t) pose = p;
  const inn = ease(t, D.ctaIn, D.ctaIn + 0.5);
  const bob = Math.sin((t - D.ctaIn) * Math.PI / 0.6) * 5;
  const em = (D.emph as number[]).reduce((a, e) => (t >= e && t < e + 0.35 ? 1 - (t - e) / 0.35 : a), 0);
  const w = 470, h = Math.round(w * 1680 / 944);
  return (
    <div style={{ position: "absolute", left: 305, top: 650 + (1 - inn) * 700 + bob, width: w, height: h, opacity: inn > 0 ? 1 : 0,
      transform: `scale(${1 + em * 0.04}, ${1 - em * 0.06})`, transformOrigin: "50% 100%" }}>
      {POSES.map((p, i) => <Img key={p} src={f(`pose/pose_${i}_${p}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: p === pose ? 1 : 0 }} />)}
    </div>
  );
};
const S7: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[100] - 0.08, D.dur + 1, 0.18, 0.01);
  const opt = (at: number, l: string, txt: string, c: string, x: number) => {
    const s = useSp()(at, 10, 0.5);
    return <div style={{ position: "absolute", left: x, top: 470, width: 420, height: 130, borderRadius: 24, background: c, color: K.k, display: "flex", alignItems: "center",
      gap: 16, padding: "0 24px", fontFamily: "IDBlack", fontSize: 38, lineHeight: 1.05, opacity: s, transform: `scale(${0.5 + 0.5 * s})` }}>
      <div style={{ width: 64, height: 64, borderRadius: 32, background: K.k, color: c, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{l}</div>{txt}</div>;
  };
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <Words text="MENURUTMU?" at={T[100] - 0.05} size={100} top={330} />
      {opt(T[102], "A", "Niat tulus jaga keamanan", K.ok, 100)}
      {opt(T[107], "B", "Strategi nulis aturan", K.y, 560)}
      <Chip at={T[113]} left={290} top={620} bg={K.cr} size={40}>💬 Tulis di komentar</Chip>
      <Chibi />
    </AbsoluteFill>
  );
};

export const AnthropicRem: React.FC = () => {
  useFonts();
  const { t } = useT();
  const flash = Math.max(...[T[3], T[17], T[53], T[75], T[85]].map((a) => (t >= a && t < a + 0.25 ? 0.25 * (1 - (t - a) / 0.25) : 0)));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 40%, #171230 0%, ${K.k} 70%)`, overflow: "hidden" }}>
      <style>{fontCss}</style>
      <Audio src={f("vo.mp3")} />
      <Particles />
      <S1 /><S2 /><S3 /><S4 /><S5 /><S6 /><S7 />
      <div style={{ position: "absolute", left: 60, top: 262, display: "flex", alignItems: "center", gap: 12, fontFamily: "IDBold", fontSize: 24,
        letterSpacing: ".18em", color: K.cr }}><i style={{ width: 12, height: 12, borderRadius: 6, background: K.g, display: "inline-block" }} />BERITA AI · KEBIJAKAN</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1525, textAlign: "center", fontFamily: "IDBlack", fontSize: 36, color: K.cr }}>
        Endrich<span style={{ color: K.g2 }}>Tech</span></div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
