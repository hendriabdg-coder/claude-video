// Reel 9:16 · "Makin pinter AI-nya, makin penting rem-nya" (recursive self-improvement, METR & jeda 14 hari Anthropic) · VO manual Endrich (47,4 dtk).
// Timing: motion/proyek/2026-12-01-rem-model-ai/align.py -> rem-data.json. Helper sama dengan reel Remotion lain. Semua visual dibuat sendiri (CSS 3D).
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from "remotion";
import D from "./rem-data.json";

const T: number[] = D.T;
const K = { k: "#07070D", g: "#8B5CF6", g2: "#C4B5FD", r: "#FF4F3A", cr: "#F1EFF7", gy: "#8C8AA0", y: "#F5B301", card: "#13121E", b: "#38BDF8", ok: "#22C55E" };
const f = (n: string) => staticFile(`rem/${n}`);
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

// ---------- S1 hook: AI bangun AI bangun AI
const S1: React.FC = () => {
  const { t } = useT();
  const op = win(t, 0, T[18] - 0.05, 0.01);
  const sp = useSp();
  const cubes = [[T[3], 130, "AI", K.b, 230, 1170], [T[8], 190, "AI 2", K.g, 520, 950], [T[13], 260, "AI 3", K.y, 820, 720]] as const;
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1400 }}>
      <Words text="PERNAH KEBAYANG?" at={0} size={100} top={330} />
      {cubes.map(([at, s, l, c, x, y], i) => {
        const k = sp(at, 11, 0.6);
        return <div key={i} style={{ position: "absolute", left: x - s / 2, top: y - s / 2, opacity: Math.min(1, k * 1.5), transform: `scale(${k})` }}>
          <Cube s={s} label={l} c={c} rot={t * 50 + i * 30} glow={0.6} /></div>;
      })}
      {[[T[6], 300, 1120, 440, 1010], [T[12], 600, 880, 720, 790]].map(([at, x1, y1, x2, y2], i) => {
        const p = ease(t, at, at + 0.5);
        return <svg key={i} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }}>
          <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={K.cr} strokeWidth={6} strokeDasharray="12 10" strokeDashoffset={-t * 60} /></svg>;
      })}
      <Words text="MAKIN PINTAR LAGI" at={T[15]} size={70} top={1340} color={K.y} />
    </AbsoluteFill>
  );
};

// ---------- S2 recursive self-improvement
const S2: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[18] - 0.08, T[28] - 0.05);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1400 }}>
      <Words text="RECURSIVE" at={T[19]} size={120} top={330} color={K.g2} />
      <Words text="SELF-IMPROVEMENT" at={T[21]} size={78} top={470} color={K.g2} />
      <div style={{ position: "absolute", left: 240, top: 620, width: 600, height: 600 }}>
        <div style={{ position: "absolute", inset: 0 }}><Ring size={600} speed={t * 120} c={K.g} /></div>
        <div style={{ position: "absolute", left: 200, top: 200 }}><Cube s={200} label="AI" c={K.g} rot={t * 70} /></div>
      </div>
      <Stamp at={T[24]} text="BUKAN FIKSI LAGI" color={K.r} top={1250} size={80} />
    </AbsoluteFill>
  );
};

// ---------- S3 METR: laju ±2x, penyebab utama AI riset AI
const S3: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[28] - 0.08, T[60] - 0.05);
  const sp = useSp();
  const s = sp(T[28], 14);
  const p1 = ease(t, T[33], T[36] + 0.3), p2 = ease(t, T[36], T[40] + 0.6);
  const ph2 = ease(t, T[43] - 0.2, T[43] + 0.1);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <div style={{ position: "absolute", left: 90, top: 330, width: 900, padding: "24px 32px", borderRadius: 26, background: K.card, border: `3px solid ${K.b}`,
        opacity: s, transform: `rotateX(${(1 - s) * 60}deg)` }}>
        <div style={{ fontFamily: "IDBold", fontSize: 24, letterSpacing: ".14em", color: K.gy }}>EVALUATOR INDEPENDEN · 5 NOV 2026</div>
        <div style={{ fontFamily: "IDBlack", fontSize: 72, color: K.cr }}>METR <span style={{ fontSize: 34, color: K.b }}>menilai Anthropic</span></div>
      </div>
      <div style={{ opacity: 1 - ph2 }}>
        <svg viewBox="0 0 900 560" style={{ position: "absolute", left: 90, top: 560, width: 900, height: 560 }}>
          <line x1="60" y1="500" x2="880" y2="500" stroke={K.gy} strokeWidth={3} /><line x1="60" y1="500" x2="60" y2="20" stroke={K.gy} strokeWidth={3} />
          <line x1="60" y1="500" x2={60 + 400 * p1} y2={500 - 160 * p1} stroke={K.gy} strokeWidth={10} strokeLinecap="round" />
          <line x1="460" y1="340" x2={460 + 400 * p2} y2={340 - 310 * p2} stroke={K.g2} strokeWidth={12} strokeLinecap="round" />
          <text x="80" y="540" fontFamily="IDBold" fontSize="26" fill={K.gy}>Mar 2024 – Okt 2025</text>
          <text x="520" y="540" fontFamily="IDBold" fontSize="26" fill={K.g2}>sejak Okt 2025</text>
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", opacity: ease(t, T[38], T[38] + 0.3) }}>
          <span style={{ fontFamily: "IDBlack", fontSize: 110, color: K.g2 }}>±2×</span>
          <div style={{ fontFamily: "IDBold", fontSize: 32, color: K.cr }}>laju kemajuan kemampuan AI-nya</div></div>
      </div>
      <div style={{ opacity: ph2 }}>
        <Words text="PENYEBAB UTAMANYA" at={T[43]} size={80} top={580} color={K.y} />
        <div style={{ position: "absolute", left: 240, top: 720, width: 600, height: 600 }}>
          <div style={{ position: "absolute", inset: 0 }}><Ring size={600} speed={t * 160} c={K.y} /></div>
          <div style={{ position: "absolute", left: 180, top: 180, opacity: ease(t, T[50], T[50] + 0.3) }}><Cube s={240} label="AI" c={K.g} rot={t * 80} /></div>
        </div>
        <Chip at={T[55]} left={170} top={1360} bg={K.cr} size={36}>AI dipakai buat bikin AI berikutnya</Chip>
      </div>
    </AbsoluteFill>
  );
};

// ---------- S4 kenapa was-was
const S4: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[60] - 0.08, T[73] - 0.05);
  const speed = Math.pow(Math.max(0, t - T[60]), 2) * 120 + (t - T[60]) * 200;
  const blur = ease(t, T[69], T[72] + 0.4, 0, 10);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Words text="KENAPA BIKIN WAS-WAS?" at={T[60] - 0.05} size={68} top={340} color={K.r} />
      <div style={{ position: "absolute", left: 290, top: 520, width: 500, height: 500, filter: `blur(${blur * 0.4}px)` }}>
        <Ring size={500} speed={speed} c={K.r} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", fontFamily: "IDBlack", fontSize: 60, color: K.cr }}>SIKLUS</div>
      </div>
      <div style={{ position: "absolute", left: 390, top: 1060, width: 300, height: 160, opacity: ease(t, T[69], T[69] + 0.3) }}>
        <svg viewBox="0 0 100 60" style={{ width: 300, height: 180 }} fill="none" stroke={K.cr} strokeWidth={4}>
          <path d="M4 30 C25 2 75 2 96 30 C75 58 25 58 4 30z" /><circle cx={50 + Math.sin(t * 14) * 14} cy="30" r="11" fill={K.cr} /></svg>
      </div>
      <Words text="MANUSIA MAKIN SUSAH NGAWASIN" at={T[69]} size={60} top={1270} />
    </AbsoluteFill>
  );
};

// ---------- S5 Anthropic tunda + jeda 14 hari
const S5: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[73] - 0.08, T[99] - 0.05);
  const flip = ease(t, T[77], T[78] + 0.4, 0, 180);
  const ph2 = ease(t, T[83] - 0.2, T[83] + 0.1);
  const pause = ease(t, T[92], T[94] + 0.8);
  const card = (back: boolean): React.CSSProperties => ({ position: "absolute", inset: 0, borderRadius: 30, background: back ? K.ok : K.cr, color: K.k, backfaceVisibility: "hidden",
    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: back ? "rotateY(180deg)" : undefined, boxShadow: "0 40px 90px rgba(0,0,0,.6)" });
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <div style={{ opacity: 1 - ph2 }}>
        <Words text="ANTHROPIC NGEREM" at={T[73] - 0.05} size={84} top={340} color={K.y} />
        <div style={{ position: "absolute", left: 290, top: 540, width: 500, height: 420, transformStyle: "preserve-3d", transform: `rotateY(${flip}deg)` }}>
          <div style={card(false)}><div style={{ fontFamily: "IDBold", fontSize: 36, color: "#666" }}>RENCANA LATIH</div><div style={{ fontFamily: "IDBlack", fontSize: 140 }}>NOV</div></div>
          <div style={card(true)}><div style={{ fontFamily: "IDBold", fontSize: 36 }}>DIUNDUR KE</div><div style={{ fontFamily: "IDBlack", fontSize: 120 }}>JAN</div><div style={{ fontFamily: "IDBold", fontSize: 40 }}>2027</div></div>
        </div>
        <Chip at={T[80]} left={210} top={1040} bg={K.cr} size={40}>📜 + mengusulkan aturan</Chip>
      </div>
      <div style={{ opacity: ph2 }}>
        <Words text="ATURANNYA" at={T[83]} size={100} top={330} color={K.g2} />
        {[["🧠", "AI baru jauh lebih pintar", T[85], K.g], ["⏸", "JEDA 14 HARI", T[92], K.y], ["🔁", "baru boleh dipakai bikin generasi berikutnya", T[95], K.cr]].map(([ic, txt, at, c], i) => {
          const s = useSp()(at as number, 13);
          return <div key={i} style={{ position: "absolute", left: 110, top: 520 + i * 260, width: 860, minHeight: 190, borderRadius: 30, background: K.card, border: `3px solid ${c}`,
            display: "flex", alignItems: "center", gap: 28, padding: "20px 34px", opacity: s, transform: `rotateX(${(1 - s) * 70}deg)` }}>
            <div style={{ fontSize: 80 }}>{ic}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "IDBlack", fontSize: i === 1 ? 70 : 44, color: c as string, lineHeight: 1.1 }}>{txt}</div>
              {i === 1 && <div style={{ height: 22, borderRadius: 11, background: "rgba(241,239,247,.12)", marginTop: 14, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pause * 100}%`, background: K.y }} /></div>}
            </div>
          </div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- S6 inti + follow (chibi)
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
const S6: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[99] - 0.08, D.dur + 1, 0.18, 0.01);
  const fol = ease(t, T[106] - 0.2, T[106] + 0.1);
  const tap = ease(t, T[107] + 0.2, T[107] + 0.35);
  const spin = Math.max(0, 1 - ease(t, T[104], T[105] + 0.6)) * t * 400;
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ opacity: 1 - fol }}>
        <Words text="MAKIN PINTER AI-NYA," at={T[100]} size={74} top={330} />
        <Words text="MAKIN PENTING REM-NYA" at={T[103]} size={62} top={430} color={K.y} />
        <div style={{ position: "absolute", left: 60, top: 560, width: 180, height: 180, opacity: ease(t, T[104], T[104] + 0.3), transform: `rotate(${spin}deg)` }}>
          <svg viewBox="0 0 100 100" style={{ width: 180, height: 180 }} fill="none" stroke={K.y} strokeWidth={6}>
            <circle cx="50" cy="50" r="42" /><circle cx="50" cy="50" r="14" />{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={50 + Math.cos(a * Math.PI / 180) * 28} cy={50 + Math.sin(a * Math.PI / 180) * 28} r="4" fill={K.y} />)}</svg>
        </div>
      </div>
      <div style={{ opacity: fol }}>
        <Words text="UPDATE AI, BAHASA SEDERHANA" at={T[106]} size={54} top={345} color={K.g2} />
        <div style={{ position: "absolute", left: 300, top: 460, width: 480, height: 110, borderRadius: 55, background: tap > 0.5 ? K.g : K.cr, color: tap > 0.5 ? "#fff" : K.k,
          fontFamily: "IDBlack", fontSize: 46, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - Math.sin(tap * Math.PI) * 0.06})` }}>
          {tap > 0.5 ? "Following ✓" : "+ Follow"}</div>
      </div>
      <Chibi />
    </AbsoluteFill>
  );
};

export const RemModel: React.FC = () => {
  useFonts();
  const { t } = useT();
  const flash = Math.max(...[T[24], T[38], T[77], T[92]].map((a) => (t >= a && t < a + 0.25 ? 0.25 * (1 - (t - a) / 0.25) : 0)));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 40%, #171230 0%, ${K.k} 70%)`, overflow: "hidden" }}>
      <style>{fontCss}</style>
      <Audio src={f("vo.mp3")} />
      <Particles />
      <S1 /><S2 /><S3 /><S4 /><S5 /><S6 />
      <div style={{ position: "absolute", left: 60, top: 262, display: "flex", alignItems: "center", gap: 12, fontFamily: "IDBold", fontSize: 24,
        letterSpacing: ".18em", color: K.cr }}><i style={{ width: 12, height: 12, borderRadius: 6, background: K.g, display: "inline-block" }} />BERITA AI · KEAMANAN AI</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1525, textAlign: "center", fontFamily: "IDBlack", fontSize: 36, color: K.cr }}>
        Endrich<span style={{ color: K.g2 }}>Tech</span></div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
