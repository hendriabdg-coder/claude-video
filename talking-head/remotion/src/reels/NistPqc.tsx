// Reel 9:16 · "NIST: 8 raksasa tech kompak, Prince sudah di-briefing, Cloudflare 2027, perisai ML-KEM/ML-DSA/SLH-DSA" · VO manual Endrich (65,8 dtk).
// Timing: motion/proyek/2026-12-05-nist-pqc/align.py -> nist-data.json. Helper sama dengan PeringatanPqc.tsx (palet dibalik: dasar SIGNAL biru-cyan, aksen EMBER merah).
// Gaya campuran: SIGNAL (logo, alur), PAPER (pernyataan bersama), TERMINAL (unggahan + sensor), EMBER (peringatan), PULSE (2029 -> 2027).
// Logo 8 perusahaan dari gambar kiriman Endrich (public/nist/logo); visual lain dibuat sendiri (CSS 3D).
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from "remotion";
import D from "./nist-data.json";

const T: number[] = D.T;
const K = { k: "#060A12", r: "#FF4F3A", r2: "#FF8A6B", cr: "#EEF3FA", gy: "#8A96A8", y: "#FFB020", card: "#0F1726", b: "#3DD6F5", ok: "#22C55E" };
const f = (n: string) => staticFile(`nist/${n}`);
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

const Words: React.FC<{ text: string; at: number; size: number; color?: string; top: number; accent?: string[]; stagger?: number; ac?: string }> =
  ({ text, at, size, color = K.cr, top, accent = [], stagger = 0.07, ac = K.y }) => {
    const sp = useSp();
    return (
      <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", fontFamily: "IDBlack", fontSize: size, lineHeight: 1.02,
        letterSpacing: "-0.02em", color, perspective: 900, textShadow: "0 6px 30px rgba(0,0,0,.7)" }}>
        {text.split(" ").map((w, i) => {
          const s = sp(at + i * stagger, 12, 0.5);
          const isA = accent.includes(w.replace(/[^\w%+-]/g, "").toUpperCase());
          return (
            <span key={i} style={{ display: "inline-block", marginRight: size * 0.22, opacity: s, color: isA ? ac : color,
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
      letterSpacing: ".04em", whiteSpace: "nowrap", opacity: Math.min(1, s * 1.5), transform: `scale(${0.5 + 0.5 * s})` }}>{children}</div>;
  };

const Stamp: React.FC<{ at: number; text: string; color: string; top: number; size?: number; rot?: number }> = ({ at, text, color, top, size = 70, rot = -8 }) => {
  const { t } = useT();
  const p = ease(t, at, at + 0.22);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", opacity: p, transform: `scale(${2.2 - 1.2 * p})` }}>
      <span style={{ display: "inline-block", fontFamily: "IDBlack", fontSize: size, color, border: `8px solid ${color}`, borderRadius: 16,
        padding: "4px 30px 10px", transform: `rotate(${rot}deg)`, background: "rgba(6,10,18,.82)" }}>{text}</span>
    </div>
  );
};

// ---------- latar: partikel 3D + grid lantai (merah) + garis scan
const Particles: React.FC = () => {
  const { t } = useT();
  const pts = React.useMemo(() => Array.from({ length: 70 }, (_, i) => ({ x: ((i * 397) % 1000) / 1000, y: ((i * 613) % 1000) / 1000, z: ((i * 271) % 1000) / 1000 })), []);
  return (
    <AbsoluteFill style={{ perspective: 800, overflow: "hidden" }}>
      {pts.map((p, i) => {
        const z = ((p.z + t * 0.06) % 1);
        const sc = 0.3 + z * 1.8;
        const x = 540 + (p.x - 0.5) * 1400 * sc, y = 960 + (p.y - 0.5) * 2200 * sc;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 6 * sc, height: 6 * sc, borderRadius: "50%", background: i % 4 ? K.b : K.r,
          opacity: 0.1 + z * 0.3, filter: `blur(${(1 - z) * 2}px)` }} />;
      })}
      <div style={{ position: "absolute", left: -600, right: -600, bottom: -200, height: 900, transform: "rotateX(72deg)", transformOrigin: "50% 100%",
        backgroundImage: `linear-gradient(rgba(61,214,245,.16) 2px, transparent 2px), linear-gradient(90deg, rgba(61,214,245,.16) 2px, transparent 2px)`,
        backgroundSize: "90px 90px", backgroundPosition: `0 ${(t * 60) % 90}px`, opacity: 0.5,
        maskImage: "linear-gradient(transparent, black 60%)", WebkitMaskImage: "linear-gradient(transparent, black 60%)" }} />
    </AbsoluteFill>
  );
};

// ---------- gembok 3D (badan + shackle), open: 0..1 shackle naik, broken: retak
const Lock: React.FC<{ s: number; c: string; label?: string; open?: number; rot?: number; crack?: number }> = ({ s, c, label = "", open = 0, rot = 0, crack = 0 }) => (
  <div style={{ position: "relative", width: s, height: s * 1.25, transformStyle: "preserve-3d", transform: `rotateY(${rot}deg)` }}>
    <div style={{ position: "absolute", left: s * 0.2, top: -open * s * 0.25, width: s * 0.6, height: s * 0.7, border: `${s * 0.1}px solid #b9b3b0`, borderBottom: "none",
      borderRadius: `${s * 0.3}px ${s * 0.3}px 0 0`, transform: `translateZ(-6px) rotateY(${open * 40}deg)`, transformOrigin: "100% 100%" }} />
    {[0, 1].map((k) => (
      <div key={k} style={{ position: "absolute", left: 0, top: s * 0.5, width: s, height: s * 0.75, borderRadius: s * 0.12, background: k ? `linear-gradient(135deg, ${c}, #2a1312)` : "#120a0a",
        border: `4px solid ${c}`, transform: `translateZ(${k ? 18 : -18}px)`, display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "IDBlack", fontSize: s * 0.2, color: "#fff", boxShadow: k ? `0 0 50px ${c}88` : undefined }}>{k ? label : ""}</div>
    ))}
    {crack > 0 && (
      <svg viewBox="0 0 100 75" style={{ position: "absolute", left: 0, top: s * 0.5, width: s, height: s * 0.75, transform: "translateZ(20px)" }}>
        <path d="M50 0 L44 22 L58 34 L40 52 L52 75" fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="120" strokeDashoffset={120 * (1 - crack)} />
      </svg>
    )}
  </div>
);

// ---------- S1 hook: 8 raksasa kompak + logo muncul saat disebut
const LOGOS: [string, number][] = [["google", 8], ["apple", 9], ["openai", 10], ["anthropic", 11], ["microsoft", 12], ["amazon", 13], ["cloudflare", 14], ["oracle", 16]];
const S1: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, 0, T[17] - 0.05, 0.01);
  const n = sp(0.05, 9, 0.6);
  const all = ease(t, T[16] + 0.3, T[16] + 0.8);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1400 }}>
      <div style={{ position: "absolute", left: 70, top: 300, display: "flex", alignItems: "center", gap: 26 }}>
        <span style={{ fontFamily: "IDBlack", fontSize: 230, lineHeight: 1, color: K.b, display: "inline-block", transform: `rotateY(${(1 - n) * 180}deg) scale(${0.5 + 0.5 * n})`,
          textShadow: `0 0 50px ${K.b}` }}>8</span>
        <div style={{ fontFamily: "IDBlack", fontSize: 76, color: K.cr, lineHeight: 1.02, opacity: ease(t, T[1] - 0.1, T[1] + 0.2) }}>RAKSASA<br />TEKNOLOGI</div>
      </div>
      <Chip at={T[6]} left={70} top={560} bg={K.y} size={44}>📢 KOMPAK BERSUARA</Chip>
      <div style={{ position: "absolute", left: 60, top: 680, width: 960, height: 760, transformStyle: "preserve-3d", transform: `rotateX(${10 - all * 10}deg) rotateY(${Math.sin(t * 0.9) * 5}deg)` }}>
        {LOGOS.map(([nm, wi], i) => {
          const s = sp(T[wi] - 0.08, 11, 0.5);
          const col = i % 2, row = Math.floor(i / 2);
          return (
            <div key={nm} style={{ position: "absolute", left: col * 490, top: row * 180, width: 470, height: 160, borderRadius: 24, background: "#fff", display: "flex",
              alignItems: "center", justifyContent: "center", opacity: Math.min(1, s * 1.4), transform: `translateZ(${(1 - s) * 500}px) rotateX(${(1 - s) * -80}deg)`,
              boxShadow: `0 20px 50px rgba(0,0,0,.5), 0 0 ${all * 34}px ${K.b}`, border: `4px solid ${all > 0.05 ? K.b : "transparent"}` }}>
              <Img src={f(`logo/${nm}.png`)} style={{ maxWidth: 390, maxHeight: 118, objectFit: "contain" }} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- S2 pernyataan bersama 2 Des: pindah ke PQC standar NIST secepat mungkin (PAPER)
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[17] - 0.08, T[32] - 0.05);
  const p = sp(T[17] - 0.05, 13);
  const hl = ease(t, T[24], T[27] + 0.3);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1400 }}>
      <Words text="2 DESEMBER 2026" at={T[17] - 0.05} size={74} top={320} color={K.b} />
      <div style={{ position: "absolute", left: 100, top: 460, width: 880, padding: "40px 46px", borderRadius: 18, background: "#F4F1EA", color: "#141414",
        transform: `rotateX(${(1 - p) * 75}deg) rotateZ(-1.2deg)`, transformOrigin: "50% 0", opacity: p, boxShadow: "0 50px 100px rgba(0,0,0,.6)" }}>
        <div style={{ fontFamily: "IDBold", fontSize: 26, letterSpacing: ".18em", color: "#9a3412" }}>PERNYATAAN BERSAMA · 8 PERUSAHAAN</div>
        <div style={{ height: 3, background: "#141414", margin: "16px 0 22px" }} />
        <div style={{ fontFamily: "IDBlack", fontSize: 62, lineHeight: 1.12 }}>
          Pindah ke <span style={{ background: `linear-gradient(90deg, ${K.y} ${hl * 100}%, transparent ${hl * 100}%)`, padding: "0 6px" }}>enkripsi pasca-kuantum</span>
          {" "}standar <span style={{ color: "#1d4ed8" }}>NIST</span>
        </div>
        {[0.9, 0.75, 0.82].map((w, i) => <div key={i} style={{ height: 16, width: `${w * 100}%`, background: "#d6d1c6", borderRadius: 8, marginTop: 20 }} />)}
      </div>
      <Chip at={T[28]} left={620} top={1000} bg={K.b} size={40}>NIST</Chip>
      <Stamp at={T[30]} text="SECEPAT MUNGKIN" color={K.r} top={1100} size={80} />
    </AbsoluteFill>
  );
};

// ---------- S3 menyusul imbauan pemerintah AS & NSA
const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[32] - 0.08, T[39] - 0.05);
  const a = sp(T[35] - 0.1, 12), b = sp(T[38] - 0.1, 12);
  const ln = ease(t, T[36], T[38] + 0.4);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Words text="MENYUSUL IMBAUAN" at={T[32] - 0.05} size={84} top={330} />
      {[["🏛", "PEMERINTAH AS", a, 90], ["🛡", "NSA", b, 570]].map(([ic, l, s, x]) => (
        <div key={l as string} style={{ position: "absolute", left: x as number, top: 520, width: 420, height: 300, borderRadius: 30, background: K.card, border: `4px solid ${K.r}`,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: s as number, transform: `rotateY(${(1 - (s as number)) * 90}deg)` }}>
          <div style={{ fontSize: 110 }}>{ic}</div><div style={{ fontFamily: "IDBlack", fontSize: 48, color: K.cr }}>{l}</div></div>
      ))}
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
        <line x1="540" y1="830" x2="540" y2={830 + 220 * ln} stroke={K.b} strokeWidth={8} strokeDasharray="16 12" strokeDashoffset={-t * 50} />
      </svg>
      <div style={{ position: "absolute", left: 140, top: 1070, width: 800, display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", opacity: ln }}>
        {LOGOS.map(([nm]) => <div key={nm} style={{ width: 180, height: 70, borderRadius: 14, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={f(`logo/${nm}.png`)} style={{ maxWidth: 150, maxHeight: 50, objectFit: "contain" }} /></div>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- S4 Prince: "jangan abaikan ini" + detail disensor (TERMINAL/EMBER)
const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[39] - 0.08, T[65] - 0.05);
  const c = sp(T[42], 13);
  const lines: [string, number, string][] = [["Jangan abaikan ini.", 48, K.cr], ["Jangan remehkan.", 51, K.cr], ["Kami sudah di-briefing soal sesuatu.", 53, K.y], ["Dan ini serius.", 58, K.r]];
  const red = ease(t, T[61], T[63] + 0.3);
  const shake = t > T[39] && t < T[39] + 0.4 ? Math.sin(t * 90) * 6 * (1 - (t - T[39]) / 0.4) : 0;
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <div style={{ transform: `translateX(${shake}px)` }}><Words text="YANG BIKIN MERINDING…" at={T[39] - 0.05} size={72} top={320} color={K.r} /></div>
      <div style={{ position: "absolute", left: 90, top: 450, width: 900, padding: "30px 36px", borderRadius: 30, background: K.card, border: `3px solid ${K.gy}55`,
        opacity: c, transform: `rotateX(${(1 - c) * 70}deg)`, boxShadow: "0 40px 90px rgba(0,0,0,.6)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 90, height: 90, borderRadius: 45, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Img src={f("logo/cloudflare.png")} style={{ width: 80, height: 40, objectFit: "cover", objectPosition: "0 50%" }} /></div>
          <div><div style={{ fontFamily: "IDBlack", fontSize: 42, color: K.cr }}>Matthew Prince</div>
            <div style={{ fontFamily: "IDBold", fontSize: 28, color: K.gy }}>CEO Cloudflare · di X, 3 Des 2026</div></div>
        </div>
        {t < T[48] - 0.05 && <div style={{ fontFamily: "IDBlack", fontSize: 52, color: K.b, marginTop: 20, opacity: Math.sin(t * 12) > 0 ? 1 : 0.2 }}>menulis… ▍</div>}
        {lines.map(([l, wi, col]) => {
          const s = sp(T[wi] - 0.05, 12, 0.5);
          return <div key={l} style={{ fontFamily: "IDBlack", fontSize: 52, color: col, marginTop: 20, lineHeight: 1.1, opacity: s, transform: `translateX(${(1 - s) * -40}px)` }}>{l}</div>;
        })}
        <div style={{ marginTop: 26, opacity: ease(t, T[61], T[61] + 0.2) }}>
          <div style={{ fontFamily: "IDBold", fontSize: 30, color: K.gy, marginBottom: 12 }}>Detailnya:</div>
          {[0.95, 0.7, 0.85].map((w, i) => <div key={i} style={{ height: 34, width: `${w * 100 * Math.min(1, red * 1.6 - i * 0.25)}%`, background: "#000", border: "2px solid #333", marginTop: 10 }} />)}
        </div>
        <div style={{ fontFamily: "IDSemi", fontSize: 24, color: K.gy, marginTop: 20 }}>terjemahan bebas dari unggahan & pernyataan Prince</div>
      </div>
      <Stamp at={T[63]} text="BELUM BISA DIBUKA" color={K.r} top={1290} size={64} rot={-5} />
    </AbsoluteFill>
  );
};

// ---------- S5 sehari kemudian: Cloudflare 2029 -> 2027 (PULSE)
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[65] - 0.08, T[75] - 0.05);
  const flip = ease(t, T[73] - 0.1, T[74] + 0.3, 0, 180);
  const card = (back: boolean): React.CSSProperties => ({ position: "absolute", inset: 0, borderRadius: 34, background: back ? K.r : K.cr, color: back ? "#fff" : K.k,
    backfaceVisibility: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: back ? "rotateY(180deg)" : undefined,
    boxShadow: "0 40px 90px rgba(0,0,0,.6)" });
  const bar = ease(t, T[71], T[74] + 0.4);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Words text="SEHARI KEMUDIAN" at={T[65] - 0.05} size={84} top={320} color={K.b} />
      <div style={{ position: "absolute", left: 340, top: 440, width: 400, height: 110, borderRadius: 22, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
        opacity: sp(T[67], 12) }}><Img src={f("logo/cloudflare.png")} style={{ maxWidth: 340, maxHeight: 70, objectFit: "contain" }} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center", fontFamily: "IDBold", fontSize: 36, color: K.gy, opacity: ease(t, T[69], T[69] + 0.3) }}>
        target full pasca-kuantum</div>
      <div style={{ position: "absolute", left: 290, top: 660, width: 500, height: 380, transformStyle: "preserve-3d", transform: `rotateY(${flip}deg)` }}>
        <div style={card(false)}><div style={{ fontFamily: "IDBold", fontSize: 32, color: "#666" }}>RENCANA AWAL</div><div style={{ fontFamily: "IDBlack", fontSize: 170 }}>2029</div></div>
        <div style={card(true)}><div style={{ fontFamily: "IDBold", fontSize: 32 }}>DIMAJUKAN JADI</div><div style={{ fontFamily: "IDBlack", fontSize: 170 }}>2027</div></div>
      </div>
      <div style={{ position: "absolute", left: 140, top: 1110, width: 800 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "IDBold", fontSize: 28, color: K.gy }}><span>2026</span><span>2027</span><span>2029</span></div>
        <div style={{ position: "relative", height: 26, borderRadius: 13, background: "rgba(238,243,250,.1)", marginTop: 10 }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${100 - 66 * bar}%`, borderRadius: 13, background: `linear-gradient(90deg, ${K.b}, ${K.r})` }} /></div>
      </div>
      <Chip at={T[74]} left={360} top={1220} bg={K.y} size={44}>2 tahun lebih cepat</Chip>
    </AbsoluteFill>
  );
};

// ---------- S6 kenapa buru-buru: panen sekarang, bongkar nanti (SIGNAL)
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[75] - 0.08, T[97] - 0.05);
  const steps: [string, string, string, number][] = [["1", "SADAP HARI INI", "📡", 88], ["2", "SIMPAN", "🗃", 91], ["3", "BONGKAR SAAT TEKNIK MATANG", "🔓", 93]];
  const t2 = ease(t, T[81] - 0.15, T[81] + 0.1);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <div style={{ opacity: 1 - t2 }}><Words text="KENAPA BURU-BURU?" at={T[75] - 0.05} size={86} top={330} color={K.y} /></div>
      <div style={{ opacity: t2 }}>
        <Words text="PANEN SEKARANG, BONGKAR NANTI" at={T[81]} size={70} top={320} accent={["BONGKAR", "NANTI"]} ac={K.r} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", fontFamily: "IDBold", fontSize: 28, letterSpacing: ".16em", color: K.gy }}>
          “HARVEST NOW, DECRYPT LATER”</div>
      </div>
      <div style={{ position: "absolute", left: 100, top: 590, width: 880, height: 160, borderRadius: 26, background: K.card, border: `3px solid ${K.b}`,
        display: "flex", alignItems: "center", gap: 22, padding: "0 30px", opacity: ease(t, T[85] - 0.1, T[85] + 0.2) }}>
        <div style={{ fontSize: 70 }}>🔒</div>
        <div style={{ fontFamily: "IDBlack", fontSize: 46, color: K.cr }}>Data terenkripsi kamu</div>
      </div>
      {steps.map(([n, lab, ic, wi], i) => {
        const s = sp(T[wi] - 0.08, 12);
        return (
          <div key={n} style={{ position: "absolute", left: 100 + i * 0, top: 800 + i * 175, width: 880, height: 150, borderRadius: 26, background: K.card,
            border: `3px solid ${i === 2 ? K.r : K.gy + "66"}`, display: "flex", alignItems: "center", gap: 24, padding: "0 30px", opacity: s,
            transform: `rotateY(${(1 - s) * -60}deg)`, transformOrigin: "0 50%" }}>
            <div style={{ width: 74, height: 74, borderRadius: 37, background: i === 2 ? K.r : K.y, color: K.k, fontFamily: "IDBlack", fontSize: 42,
              display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{n}</div>
            <div style={{ fontSize: 62 }}>{ic}</div>
            <div style={{ fontFamily: "IDBlack", fontSize: 42, color: K.cr, lineHeight: 1.05 }}>{lab}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- S7 kabar baik: belum jebol, belum ada ancaman langsung meluas
const S7: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[97] - 0.08, T[114] - 0.05);
  const items: [string, string, number][] = [["Internet belum jebol hari ini", "", 99], ["Belum ada ancaman langsung yang meluas", "— kata lembaga AS sendiri", 108]];
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Words text="KABAR BAIKNYA…" at={T[97] - 0.05} size={96} top={330} color={K.ok} />
      {items.map(([l, sub, wi], i) => {
        const s = sp(T[wi] - 0.1, 11, 0.5);
        return <div key={i} style={{ position: "absolute", left: 100, top: 560 + i * 260, width: 880, minHeight: 210, borderRadius: 30, background: K.card, border: `4px solid ${K.ok}`,
          display: "flex", alignItems: "center", gap: 26, padding: "20px 34px", opacity: s, transform: `scale(${0.6 + 0.4 * s}) rotateX(${(1 - s) * 50}deg)` }}>
          <div style={{ width: 96, height: 96, borderRadius: 48, background: K.ok, color: K.k, fontFamily: "IDBlack", fontSize: 62, display: "flex", alignItems: "center",
            justifyContent: "center", flex: "none" }}>✓</div>
          <div><div style={{ fontFamily: "IDBlack", fontSize: 50, color: K.cr, lineHeight: 1.08 }}>{l}</div>
            {sub && <div style={{ fontFamily: "IDBold", fontSize: 30, color: K.gy, marginTop: 8 }}>{sub}</div>}</div></div>;
      })}
      <div style={{ position: "absolute", left: 340, top: 1120, width: 400, textAlign: "center", fontSize: 130, opacity: ease(t, T[99], T[99] + 0.3),
        transform: `translateY(${Math.sin(t * 2) * 10}px)` }}>🌐</div>
    </AbsoluteFill>
  );
};

// ---------- S8 perisai baru: ML-KEM, ML-DSA, SLH-DSA (NIST FIPS 203/204/205)
const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[114] - 0.08, T[123] - 0.05);
  const sh = sp(T[115], 12);
  const algos: [string, string, string, number][] = [["ML-KEM", "FIPS 203", "kunci enkripsi", 119], ["ML-DSA", "FIPS 204", "tanda tangan digital", 120], ["SLH-DSA", "FIPS 205", "tanda tangan cadangan", 122]];
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Words text="PERISAI BARUNYA SUDAH ADA" at={T[114] - 0.05} size={70} top={320} accent={["SUDAH", "ADA"]} ac={K.b} />
      <div style={{ position: "absolute", left: 400, top: 470, width: 280, height: 320, transformStyle: "preserve-3d", transform: `rotateY(${t * 70}deg) scale(${sh})` }}>
        {[0, 1].map((k) => (
          <svg key={k} viewBox="0 0 100 115" style={{ position: "absolute", inset: 0, width: 280, height: 320, transform: `translateZ(${k ? 14 : -14}px)` }}>
            <path d="M50 4 L92 20 V56 C92 82 72 102 50 111 C28 102 8 82 8 56 V20 Z" fill={k ? "#0d2a33" : "#061418"} stroke={K.b} strokeWidth={4} />
            {k ? <text x="50" y="66" textAnchor="middle" fontFamily="IDBlack" fontSize="22" fill={K.b}>PQC</text> : null}
          </svg>
        ))}
      </div>
      {algos.map(([a, fips, desc, wi], i) => {
        const s = sp(T[wi] - 0.08, 11, 0.5);
        return (
          <div key={a} style={{ position: "absolute", left: 100, top: 850 + i * 160, width: 880, height: 140, borderRadius: 24, background: K.card, border: `3px solid ${K.b}`,
            display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px", opacity: s, transform: `translateX(${(1 - s) * (i % 2 ? 300 : -300)}px)` }}>
            <div><div style={{ fontFamily: "IDBlack", fontSize: 58, color: K.cr }}>{a}</div>
              <div style={{ fontFamily: "IDBold", fontSize: 26, color: K.gy }}>{desc}</div></div>
            <div style={{ fontFamily: "IDBlack", fontSize: 34, color: K.b }}>{fips}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1340, textAlign: "center", fontFamily: "IDSemi", fontSize: 26, color: K.gy, opacity: ease(t, T[122], T[122] + 0.3) }}>
        standar resmi NIST, Agustus 2024</div>
    </AbsoluteFill>
  );
};

// ---------- S9 siapa pasang duluan -> CTA + chibi
const POSES = ["netral", "lambai", "tunjuk", "mikir", "kaget", "keren", "bicara", "kedip"];
const Chibi: React.FC = () => {
  const { t } = useT();
  const track = D.track as [number, string][];
  let pose = "netral";
  for (const [tt, p] of track) if (tt <= t) pose = p;
  const inn = ease(t, D.ctaIn, D.ctaIn + 0.5);
  const bob = Math.sin((t - D.ctaIn) * Math.PI / 0.6) * 5;
  const em = (D.emph as number[]).reduce((a, e) => (t >= e && t < e + 0.35 ? 1 - (t - e) / 0.35 : a), 0);
  const w = 380, h = Math.round(w * 1680 / 944);
  return (
    <div style={{ position: "absolute", left: 620, top: 838 + (1 - inn) * 900 + bob, width: w, height: h, opacity: inn > 0 ? 1 : 0,
      transform: `scale(${1 + em * 0.04}, ${1 - em * 0.06})`, transformOrigin: "50% 100%" }}>
      {POSES.map((p, i) => <Img key={p} src={f(`pose/pose_${i}_${p}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: p === pose ? 1 : 0 }} />)}
    </div>
  );
};
const S9: React.FC = () => {
  const { t } = useT();
  const op = win(t, T[123] - 0.08, D.dur + 1, 0.18, 0.01);
  const ph2 = ease(t, T[129] - 0.2, T[129] + 0.1);
  const race = ease(t, T[125], T[128] + 0.5);
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ opacity: 1 - ph2 }}>
        <Words text="SIAPA YANG PASANG DULUAN?" at={T[123] - 0.05} size={74} top={330} accent={["DULUAN"]} ac={K.y} />
        {["🏦 Bank", "🏥 Rumah sakit", "🏛 Pemerintah", "🛒 E-commerce"].map((l, i) => {
          const s = ease(t, T[125] + i * 0.25, T[125] + i * 0.25 + 0.3);
          return <div key={l} style={{ position: "absolute", left: 70, top: 560 + i * 125, width: 520, height: 105, borderRadius: 22, background: K.card, border: `3px solid ${K.b}66`,
            display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", opacity: s, transform: `translateX(${(1 - s) * -200}px)` }}>
            <span style={{ fontFamily: "IDBlack", fontSize: 38, color: K.cr }}>{l}</span>
            <span style={{ fontFamily: "IDBlack", fontSize: 50, color: K.y, opacity: 0.5 + 0.5 * Math.sin(t * 6 + i) }}>?</span></div>;
        })}
      </div>
      <div style={{ opacity: ph2 }}>
        <Words text="MENURUTMU?" at={T[129] - 0.05} size={100} top={330} color={K.y} />
        <div style={{ position: "absolute", left: 70, top: 540, width: 540, fontFamily: "IDBlack", fontSize: 52, color: K.cr, lineHeight: 1.1, opacity: ease(t, T[130], T[130] + 0.3) }}>
          Sektor apa di 🇮🇩 yang paling mendesak pindah?</div>
        {["🏦 Bank", "🏥 Kesehatan", "🏛 Pemerintah", "🛒 E-commerce"].map((s, i) => (
          <Chip key={s} at={T[135] + i * 0.2} left={70 + (i % 2) * 290} top={800 + Math.floor(i / 2) * 100} bg={i % 2 ? K.y : K.cr} size={30}>{s}</Chip>
        ))}
        <Chip at={T[138]} left={70} top={1030} bg={K.ok} size={40}>💬 Tulis di komentar</Chip>
      </div>
      <Chibi />
    </AbsoluteFill>
  );
};

export const NistPqc: React.FC = () => {
  useFonts();
  const { t } = useT();
  const flash = Math.max(...[0.03, T[16], T[30], T[39], T[74], T[81], T[119]].map((a) => (t >= a && t < a + 0.25 ? 0.22 * (1 - (t - a) / 0.25) : 0)));
  const alarm = t > T[39] && t < T[65] ? 0.06 + 0.05 * Math.sin(t * 7) : 0;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 40%, #0f1d33 0%, ${K.k} 70%)`, overflow: "hidden" }}>
      <style>{fontCss}</style>
      <Audio src={f("vo.mp3")} />
      <Particles />
      <AbsoluteFill style={{ boxShadow: `inset 0 0 220px rgba(255,79,58,${alarm * 4})`, pointerEvents: "none" }} />
      <S1 /><S2 /><S3 /><S4 /><S5 /><S6 /><S7 /><S8 /><S9 />
      <div style={{ position: "absolute", left: 60, top: 262, display: "flex", alignItems: "center", gap: 12, fontFamily: "IDBold", fontSize: 24,
        letterSpacing: ".18em", color: K.cr }}><i style={{ width: 12, height: 12, borderRadius: 6, background: K.b, display: "inline-block" }} />BERITA TEKNOLOGI · ENKRIPSI</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1525, textAlign: "center", fontFamily: "IDBlack", fontSize: 36, color: K.cr }}>
        Endrich<span style={{ color: K.b }}>Tech</span></div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
