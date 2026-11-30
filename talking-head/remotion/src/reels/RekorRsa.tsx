// Reel 9:16 · "Rekor RSA pecah 2x dalam 16 hari, dua-duanya pakai AI" (RSA-250 2020, RSA-260 3 Sep, RSA-896 19 Sep 2026) · VO manual Endrich (61,4 dtk).
// Timing: motion/proyek/2026-11-30-rekor-rsa/align.py -> rsa-data.json. Helper sama dengan reel Remotion lain. Semua visual dibuat sendiri (CSS 3D).
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from "remotion";
import D from "./rsa-data.json";

const T: number[] = D.T;
const K = { k: "#05090A", g: "#22C55E", g2: "#4ADE80", r: "#FF4F3A", cr: "#EEF2EE", gy: "#86918A", y: "#F5B301", card: "#0E1512", b: "#38BDF8" };
const f = (n: string) => staticFile(`rsa/${n}`);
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
        backgroundImage: `linear-gradient(rgba(34,197,94,.2) 2px, transparent 2px), linear-gradient(90deg, rgba(34,197,94,.2) 2px, transparent 2px)`,
        backgroundSize: "90px 90px", backgroundPosition: `0 ${(t * 60) % 90}px`, opacity: 0.5,
        maskImage: "linear-gradient(transparent, black 60%)", WebkitMaskImage: "linear-gradient(transparent, black 60%)" }} />
    </AbsoluteFill>
  );
};

// ---------- komponen
const Lock: React.FC<{ size: number; crack: number; crack2: number; open?: number; color?: string }> = ({ size, crack, crack2, open = 0, color = K.y }) => (
  <svg viewBox="0 0 200 240" style={{ width: size, height: size * 1.2, overflow: "visible" }}>
    <path d={`M55 110 V70 a45 45 0 0 1 90 0 V${110 - open * 40}`} fill="none" stroke={K.cr} strokeWidth={18} strokeLinecap="round" />
    <rect x="25" y="105" width="150" height="125" rx="22" fill={color} />
    <text x="100" y="185" textAnchor="middle" fontFamily="IDBlack" fontSize="48" fill={K.k}>RSA</text>
    <path d="M100 105 L88 140 L108 160 L92 200 L104 230" fill="none" stroke={K.k} strokeWidth={6} strokeDasharray={200} strokeDashoffset={200 * (1 - crack)} />
    <path d="M25 150 L60 160 L52 185 L90 195" fill="none" stroke={K.k} strokeWidth={6} strokeDasharray={160} strokeDashoffset={160 * (1 - crack2)} />
  </svg>
);
const Chip3: React.FC<{ label: string; color: string; size?: number }> = ({ label, color, size = 220 }) => (
  <div style={{ width: size, height: size, position: "relative" }}>
    <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} fill="none" stroke={color} strokeWidth={4}>
      <rect x="22" y="22" width="56" height="56" rx="8" fill="#0E1512" />
      <path d="M34 10v12M50 10v12M66 10v12M34 78v12M50 78v12M66 78v12M10 34h12M10 50h12M10 66h12M78 34h12M78 50h12M78 66h12" /></svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "IDBlack", fontSize: size * 0.17, color }}>{label}</div>
  </div>
);
const BitBar: React.FC<{ bits: number; max: number; color: string; label: string; sub?: string; p: number; top: number }> = ({ bits, max, color, label, sub, p, top }) => (
  <div style={{ position: "absolute", left: 90, top, width: 900 }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "IDBold", fontSize: 34, color: K.cr, marginBottom: 10 }}>
      <span>{label}</span><span style={{ fontFamily: "IDBlack", color }}>{Math.round(bits * p)} bit</span></div>
    <div style={{ height: 50, borderRadius: 14, background: "rgba(238,242,238,.1)", overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${(bits / max) * 100 * p}%`, background: color, borderRadius: 14 }} /></div>
    {sub && <div style={{ fontFamily: "IDBold", fontSize: 24, color: K.gy, marginTop: 8 }}>{sub}</div>}
  </div>
);
const Hex: React.FC<{ top: number; op: number }> = ({ top, op }) => {
  const { t } = useT();
  const row = (k: number) => Array.from({ length: 30 }, (_, i) => "0123456789abcdef"[(i * 7 + k * 13 + Math.floor(t * 12)) % 16]).join("");
  return <div style={{ position: "absolute", left: 60, right: 60, top, fontFamily: "Consolas, 'Courier New', monospace", fontSize: 30, lineHeight: 1.35, color: "rgba(74,222,128,.45)", opacity: op, whiteSpace: "nowrap", overflow: "hidden" }}>
    {[0, 1, 2, 3].map((k) => <div key={k}>{row(k)}</div>)}</div>;
};

// ---------- S1 hook
const S1: React.FC = () => {
  const { t } = useT();
  const op = win(t, 0, T[17] - 0.05, 0.01);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Words text="REKOR RSA BERTAHAN 6 TAHUN" at={0} size={58} top={345} accent={["6"]} />
      <div style={{ position: "absolute", left: 340, top: 520, width: 400, height: 480, transform: `rotateY(${Math.sin(t * 1.2) * 25}deg) scale(${1 + ease(t, T[7], T[7] + 0.15) * 0.05})` }}>
        <Lock size={400} crack={ease(t, T[7], T[7] + 0.3)} crack2={ease(t, T[9], T[9] + 0.3)} open={ease(t, T[14], T[14] + 0.6)} />
      </div>
      <Chip at={T[7]} left={250} top={1100} bg={K.r} color={K.cr} size={50}>PECAH 2× · 16 HARI</Chip>
      <Chip at={T[14]} left={260} top={1230} bg={K.g} size={50}>🤖 DUA-DUANYA PAKAI AI</Chip>
    </AbsoluteFill>
  );
};

// ---------- S2 2020: RSA-250 829 bit, CPU 2.700 tahun
const S2: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[17] - 0.08, T[36] - 0.05);
  const yrs = Math.round(ease(t, T[30], T[31] + 0.5, 0, 2700));
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1200 }}>
      <Words text="2020" at={T[17] - 0.05} size={170} top={320} color={K.y} />
      <Hex top={530} op={0.8} />
      <BitBar bits={829} max={2048} color={K.y} label="RSA-250 dipecahkan" sub="pakai CPU · algoritma GNFS" p={ease(t, T[22], T[24] + 0.5)} top={740} />
      <div style={{ position: "absolute", left: 120, top: 960, opacity: ease(t, T[25], T[25] + 0.3), transform: `rotateY(${Math.sin(t) * 20}deg)` }}><Chip3 label="CPU" color={K.y} /></div>
      <div style={{ position: "absolute", left: 400, top: 990, opacity: ease(t, T[30], T[30] + 0.3) }}>
        <div style={{ fontFamily: "IDBlack", fontSize: 110, color: K.cr, lineHeight: 1 }}>{yrs.toLocaleString("id-ID")}</div>
        <div style={{ fontFamily: "IDBold", fontSize: 32, color: K.gy }}>tahun kerja 1 inti prosesor</div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 1430, fontFamily: "IDBold", fontSize: 20, letterSpacing: ".14em", color: K.gy }}>ANGKA HEKSA = ILUSTRASI</div>
    </AbsoluteFill>
  );
};

// ---------- S3 tak tersentuh sampai Sep 2026
const S3: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[36] - 0.08, T[43] - 0.05);
  const y = Math.round(ease(t, T[37], T[42], 2020, 2026));
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1200 }}>
      <Words text="NGGAK TERSENTUH" at={T[36] - 0.05} size={100} top={330} />
      <div style={{ position: "absolute", left: 290, top: 560, width: 500, height: 400, borderRadius: 40, background: K.cr, color: K.k, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", transform: `rotateX(${(Math.round(t * 6) % 2) * 0 + Math.sin(t * 4) * 6}deg)`, boxShadow: "0 40px 90px rgba(0,0,0,.6)" }}>
        <div style={{ fontFamily: "IDBold", fontSize: 40, color: "#666", letterSpacing: ".1em", opacity: ease(t, T[41], T[41] + 0.2) }}>SEPTEMBER</div>
        <div style={{ fontFamily: "IDBlack", fontSize: 190, lineHeight: 1 }}>{y}</div>
      </div>
      <Chip at={T[38]} left={330} top={1060} bg="#1C2A22" color={K.cr} size={40}>🏆 829 bit · ±6 tahun</Chip>
    </AbsoluteFill>
  );
};

// ---------- S4 Cognition / Devin 862
const S4: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[43] - 0.08, T[55] - 0.05);
  const sp = useSp();
  const s = sp(T[45], 13);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Chip at={T[43] - 0.05} left={60} top={330} bg={K.b} size={44}>3 SEP 2026</Chip>
      <Words text="REKOR #1 PECAH" at={T[43]} size={92} top={430} color={K.b} />
      <div style={{ position: "absolute", left: 140, top: 600, width: 800, padding: "36px 40px", borderRadius: 30, background: K.card, border: `3px solid ${K.b}`,
        opacity: s, transform: `rotateY(${(1 - s) * 60 - 8}deg) rotateX(6deg)` }}>
        <div style={{ fontFamily: "IDBold", fontSize: 26, letterSpacing: ".14em", color: K.gy }}>ENGINEER COGNITION</div>
        <div style={{ fontFamily: "IDBlack", fontSize: 72, color: K.cr, marginTop: 8 }}>+ Devin <span style={{ fontSize: 34, color: K.b }}>(AI coding)</span></div>
      </div>
      <BitBar bits={862} max={2048} color={K.b} label="RSA-260" sub="sebelumnya: 829 bit (2020)" p={ease(t, T[52], T[54] + 0.5)} top={930} />
    </AbsoluteFill>
  );
};

// ---------- S5 Anthropic / Claude 896, CPU -> GPU, 2048 GPU nganggur
const S5: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[55] - 0.08, T[79] - 0.05);
  const mv = ease(t, T[63], T[67] + 0.3);
  const ph2 = ease(t, T[68] - 0.2, T[68] + 0.1);
  const lit = ease(t, T[69], T[74] + 0.5);
  const N = 256;
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Chip at={T[55] - 0.05} left={60} top={330} bg={K.g} size={44}>+16 HARI · 19 SEP</Chip>
      <Words text="REKOR #2 PECAH" at={T[55]} size={92} top={430} color={K.g2} />
      <div style={{ opacity: 1 - ph2 }}>
        <div style={{ position: "absolute", left: 140, top: 580, width: 800, padding: "26px 34px", borderRadius: 26, background: K.card, border: `3px solid ${K.g}`, opacity: ease(t, T[58], T[58] + 0.3) }}>
          <div style={{ fontFamily: "IDBold", fontSize: 24, letterSpacing: ".14em", color: K.gy }}>PENELITI ANTHROPIC</div>
          <div style={{ fontFamily: "IDBlack", fontSize: 60, color: K.cr }}>+ Claude</div>
        </div>
        <div style={{ position: "absolute", left: 120, top: 860, opacity: ease(t, T[62], T[62] + 0.3) }}><Chip3 label="CPU" color={K.gy} /></div>
        <div style={{ position: "absolute", left: 740, top: 860, opacity: ease(t, T[62], T[62] + 0.3) }}><Chip3 label="GPU" color={K.g2} /></div>
        <div style={{ position: "absolute", left: 300 + mv * 400, top: 930 - Math.sin(mv * Math.PI) * 160, padding: "12px 20px", borderRadius: 14, background: K.cr, color: K.k,
          fontFamily: "Consolas, monospace", fontSize: 30, opacity: ease(t, T[63], T[63] + 0.2), transform: `rotate(${mv * 360}deg) scale(${1 - Math.sin(mv * Math.PI) * -0.2})` }}>{"{ software }"}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1140, textAlign: "center", fontFamily: "IDBold", fontSize: 32, color: K.cr, opacity: ease(t, T[66], T[66] + 0.3) }}>
          software pemecah dipindah ke GPU</div>
      </div>
      <div style={{ opacity: ph2 }}>
        <div style={{ position: "absolute", left: 90, top: 580, width: 900, height: 450, transformStyle: "preserve-3d", transform: `rotateX(48deg) rotateZ(${-10 + Math.sin(t * 0.5) * 6}deg)` }}>
          {Array.from({ length: N }, (_, i) => {
            const on = (i * 37) % N < lit * N;
            return <div key={i} style={{ position: "absolute", left: (i % 32) * 28, top: Math.floor(i / 32) * 54, width: 22, height: 44, borderRadius: 4,
              background: on ? K.g2 : "#16221B", boxShadow: on ? "0 0 12px rgba(74,222,128,.7)" : "none", transform: `translateZ(${on ? 14 : 0}px)` }} />;
          })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", opacity: ease(t, T[70], T[70] + 0.3) }}>
          <span style={{ fontFamily: "IDBlack", fontSize: 72, color: K.cr }}>±2.048 GPU</span>
          <div style={{ fontFamily: "IDBold", fontSize: 30, color: K.gy }}>dipakai saat lagi nganggur · ±10 hari</div></div>
        <BitBar bits={896} max={2048} color={K.g2} label="RSA-896" sub="rekor publik terbesar" p={ease(t, T[76], T[77] + 0.6)} top={1180} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- S6 poin penting
const S6: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[79] - 0.08, T[95] - 0.05);
  const x = ease(t, T[84], T[85] + 0.3);
  const needle = ease(t, T[87] + 0.3, T[93] + 0.4, -110, 80);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Words text="POIN PENTINGNYA" at={T[79] - 0.05} size={100} top={330} color={K.y} />
      <div style={{ position: "absolute", left: 90, top: 520, width: 900, height: 200, borderRadius: 30, background: K.card, border: "3px solid rgba(255,79,58,.6)",
        display: "flex", alignItems: "center", gap: 30, padding: "0 40px", opacity: ease(t, T[82], T[82] + 0.3) }}>
        <div style={{ fontSize: 100 }}>🪄</div>
        <div style={{ position: "relative", fontFamily: "IDBlack", fontSize: 64, color: K.cr }}>Rumus ajaib
          <i style={{ position: "absolute", left: "-4%", top: "48%", width: "108%", height: 12, borderRadius: 6, background: K.r, transform: `scaleX(${x})`, transformOrigin: "0 50%" }} /></div>
      </div>
      <div style={{ position: "absolute", left: 290, top: 800, width: 500, height: 300, opacity: ease(t, T[87], T[87] + 0.3) }}>
        <svg viewBox="0 0 200 120" style={{ width: 500, height: 300 }}>
          <path d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke="rgba(238,242,238,.15)" strokeWidth={14} strokeLinecap="round" />
          <path d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke={K.g2} strokeWidth={14} strokeLinecap="round" strokeDasharray={252} strokeDashoffset={252 * (1 - (needle + 110) / 190)} />
          <line x1="100" y1="110" x2="100" y2="45" stroke={K.cr} strokeWidth={6} strokeLinecap="round" transform={`rotate(${needle} 100 110)`} />
          <circle cx="100" cy="110" r="10" fill={K.cr} /></svg>
      </div>
      <Words text="ALAT LAMA, JAUH LEBIH CEPAT" at={T[89]} size={66} top={1150} color={K.g2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1260, textAlign: "center", fontFamily: "IDBold", fontSize: 24, letterSpacing: ".12em", color: K.gy, opacity: ease(t, T[90], T[90] + 0.3) }}>
        ALGORITMA SAMA (GNFS) · AI BANTU REKAYASA & ORKESTRASI</div>
    </AbsoluteFill>
  );
};

// ---------- S7 skala kunci
const S7: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[95] - 0.08, T[120] - 0.05);
  const sp = useSp();
  const bars = [[829, "2020", K.y, T[95]], [862, "Sep", K.b, T[95] + 0.15], [896, "Sep", K.g2, T[95] + 0.3], [1024, "RENTAN*", K.r, T[97]], [2048, "AMAN", K.g, T[108]]] as const;
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1400 }}>
      <Words text="UKURAN KUNCI RSA" at={T[95] - 0.05} size={92} top={330} />
      <div style={{ position: "absolute", left: 90, top: 1300, width: 900, height: 760, transformStyle: "preserve-3d", transform: `rotateX(18deg) rotateY(${-16 + Math.sin(t * 0.5) * 8}deg)`, transformOrigin: "50% 0" }}>
        {bars.map(([b, l, c, at], i) => {
          const s = sp(at, 14);
          const h = (b / 2048) * 700 * s;
          return <div key={i} style={{ position: "absolute", left: i * 180 + 10, bottom: 760, width: 140, height: h, background: c, borderRadius: "14px 14px 0 0", opacity: Math.min(1, s * 2),
            boxShadow: `0 0 30px ${c}55`, transform: "translateZ(0)" }}>
            <div style={{ position: "absolute", top: -84, left: -20, right: -20, textAlign: "center", fontFamily: "IDBlack", fontSize: 38, color: c }}>{b}</div>
            <div style={{ position: "absolute", top: -44, left: -20, right: -20, textAlign: "center", fontFamily: "IDBold", fontSize: 22, color: K.cr }}>{l}</div>
          </div>;
        })}
      </div>
      <Chip at={T[112]} left={110} top={1340} bg="#26282A" color={K.cr} size={32}>Rumor 2048 jebol: belum ada bukti</Chip>
      <div style={{ position: "absolute", left: 90, top: 1440, fontFamily: "IDBold", fontSize: 20, color: K.gy, opacity: ease(t, T[100], T[100] + 0.3) }}>
        *menurut peneliti RSA-896: bagi pihak dengan GPU skala data center</div>
    </AbsoluteFill>
  );
};

// ---------- S8/S9 ganti kunci + follow (chibi)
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
const S8: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[120] - 0.08, D.dur + 1, 0.18, 0.01);
  const flip = ease(t, T[128], T[129] + 0.3, 0, 180);
  const fol = ease(t, T[131] - 0.2, T[131] + 0.1);
  const tap = ease(t, T[132] + 0.3, T[132] + 0.45);
  const face = (back: boolean): React.CSSProperties => ({ position: "absolute", inset: 0, borderRadius: 26, backfaceVisibility: "hidden", display: "flex", alignItems: "center",
    justifyContent: "center", gap: 20, fontFamily: "IDBlack", fontSize: 52, color: back ? K.k : K.cr, background: back ? K.g : "#3A1515",
    border: `4px solid ${back ? K.g2 : K.r}`, transform: back ? "rotateX(180deg)" : undefined });
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1200 }}>
      <div style={{ opacity: 1 - fol }}>
        <Words text="KANTORMU MASIH 1024-BIT?" at={T[120] - 0.05} size={60} top={345} color={K.r} />
        <div style={{ position: "absolute", left: 190, top: 460, width: 700, height: 150, transformStyle: "preserve-3d", transform: `rotateX(${flip}deg)` }}>
          <div style={face(false)}>🔑 KUNCI 1024-BIT ⚠</div>
          <div style={face(true)}>🔑 GANTI → 2048-BIT+</div>
        </div>
      </div>
      <div style={{ opacity: fol }}>
        <Words text="UPDATE KEAMANAN SIBER" at={T[131]} size={64} top={345} color={K.g2} />
        <div style={{ position: "absolute", left: 300, top: 460, width: 480, height: 110, borderRadius: 55, background: tap > 0.5 ? K.g : K.cr, color: K.k,
          fontFamily: "IDBlack", fontSize: 46, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - Math.sin(tap * Math.PI) * 0.06})` }}>
          {tap > 0.5 ? "Following ✓" : "+ Follow"}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 600, textAlign: "center", fontFamily: "IDBold", fontSize: 30, color: K.gy, opacity: ease(t, T[137], T[137] + 0.3) }}>yang jelas sumbernya</div>
      </div>
      <Chibi />
    </AbsoluteFill>
  );
};

export const RekorRsa: React.FC = () => {
  useFonts();
  const { t } = useT();
  const flash = Math.max(...[T[7], T[9], T[53], T[77], T[97]].map((a) => (t >= a && t < a + 0.25 ? 0.3 * (1 - (t - a) / 0.25) : 0)));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 40%, #0D1A12 0%, ${K.k} 70%)`, overflow: "hidden" }}>
      <style>{fontCss}</style>
      <Audio src={f("vo.mp3")} />
      <Particles />
      <S1 /><S2 /><S3 /><S4 /><S5 /><S6 /><S7 /><S8 />
      <div style={{ position: "absolute", left: 60, top: 262, display: "flex", alignItems: "center", gap: 12, fontFamily: "IDBold", fontSize: 24,
        letterSpacing: ".18em", color: K.cr }}><i style={{ width: 12, height: 12, borderRadius: 6, background: K.g, display: "inline-block" }} />KEAMANAN SIBER · KRIPTO</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1525, textAlign: "center", fontFamily: "IDBlack", fontSize: 36, color: K.cr }}>
        Endrich<span style={{ color: K.g2 }}>Tech</span></div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
