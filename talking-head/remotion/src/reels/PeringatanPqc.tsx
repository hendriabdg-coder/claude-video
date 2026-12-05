// Reel 9:16 · "Peringatan NSA + 8 raksasa tech: pindah ke enkripsi pasca-kuantum" · VO manual Endrich (65,2 dtk).
// Timing: motion/proyek/2026-12-05-peringatan-pqc/align.py -> pqc-data.json. Helper sama dengan AnthropicRem.tsx.
// Gaya campuran: EMBER (peringatan, merah-amber) + TERMINAL (stempel/log) + SIGNAL (alur sadap-simpan-bongkar) + PULSE (timeline target).
// Logo 8 perusahaan dari gambar kiriman Endrich (public/pqc/logo); visual lain dibuat sendiri (CSS 3D).
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from "remotion";
import D from "./pqc-data.json";

const T: number[] = D.T;
const K = { k: "#0A0708", r: "#FF4F3A", r2: "#FF8A6B", cr: "#F5EFEA", gy: "#9A8F8C", y: "#FFB020", card: "#1A1213", b: "#3DD6F5", ok: "#22C55E" };
const f = (n: string) => staticFile(`pqc/${n}`);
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
        padding: "4px 30px 10px", transform: `rotate(${rot}deg)`, background: "rgba(10,7,8,.8)" }}>{text}</span>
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
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 6 * sc, height: 6 * sc, borderRadius: "50%", background: i % 4 ? K.r : K.b,
          opacity: 0.1 + z * 0.3, filter: `blur(${(1 - z) * 2}px)` }} />;
      })}
      <div style={{ position: "absolute", left: -600, right: -600, bottom: -200, height: 900, transform: "rotateX(72deg)", transformOrigin: "50% 100%",
        backgroundImage: `linear-gradient(rgba(255,79,58,.18) 2px, transparent 2px), linear-gradient(90deg, rgba(255,79,58,.18) 2px, transparent 2px)`,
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

// ---------- S1 hook: 8 raksasa: pindah secepat mungkin
const S1: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, 0, T[13] - 0.1, 0.01);
  const n = sp(0.15, 9, 0.6);
  const pulse = 0.5 + 0.5 * Math.sin(t * 9);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1200 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", transform: `rotateX(${(1 - n) * 80}deg) scale(${0.6 + 0.4 * n})` }}>
        <span style={{ fontFamily: "IDBlack", fontSize: 360, lineHeight: 1, color: K.r, textShadow: `0 0 ${40 + pulse * 40}px ${K.r}` }}>8</span>
      </div>
      <Words text="RAKSASA TEKNOLOGI" at={T[2] - 0.1} size={80} top={690} />
      <div style={{ position: "absolute", left: 120, top: 840, width: 840, padding: "22px 30px", borderRadius: 24, background: K.r, color: "#fff", textAlign: "center",
        fontFamily: "IDBlack", fontSize: 58, opacity: ease(t, T[5], T[5] + 0.2), transform: `scale(${1 + 0.04 * pulse * ease(t, T[5], T[5] + 0.2)})` }}>
        ⚠ “PINDAH SECEPAT MUNGKIN”</div>
      <Chip at={T[8]} left={170} top={1040} bg={K.y} size={46}>🇮🇩 Bisnis Indonesia, dengar!</Chip>
    </AbsoluteFill>
  );
};

// ---------- S2 2 Desember: 8 logo + dukung imbauan pemerintah AS
const LOGOS: [string, number][] = [["google", 16], ["apple", 17], ["microsoft", 18], ["amazon", 19], ["openai", 20], ["anthropic", 21], ["cloudflare", 22], ["oracle", 24]];
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[13] - 0.12, T[30] - 0.05);
  const dc = sp(T[13] - 0.1, 12);
  const join = ease(t, T[25], T[26] + 0.4);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1400 }}>
      <div style={{ position: "absolute", left: 340, top: 300, width: 400, height: 150, borderRadius: 22, background: K.cr, color: K.k, textAlign: "center",
        transform: `rotateX(${(1 - dc) * 90}deg)`, opacity: dc, boxShadow: "0 30px 60px rgba(0,0,0,.6)" }}>
        <div style={{ background: K.r, color: "#fff", fontFamily: "IDBold", fontSize: 26, letterSpacing: ".2em", borderRadius: "22px 22px 0 0", padding: "6px 0" }}>DESEMBER 2026</div>
        <div style={{ fontFamily: "IDBlack", fontSize: 84, lineHeight: 1.15 }}>2 DES</div>
      </div>
      <div style={{ position: "absolute", left: 70, top: 500, width: 940, height: 600, transformStyle: "preserve-3d", transform: `rotateX(${14 - join * 14}deg) rotateY(${Math.sin(t * 0.8) * 6}deg)` }}>
        {LOGOS.map(([n, wi], i) => {
          const s = sp(T[wi] - 0.08, 11, 0.5);
          const col = i % 2, row = Math.floor(i / 2);
          const x = 20 + col * 460, y = row * 145;
          return (
            <div key={n} style={{ position: "absolute", left: x, top: y, width: 440, height: 128, borderRadius: 22, background: "#F1F1F1", display: "flex", alignItems: "center",
              justifyContent: "center", opacity: Math.min(1, s * 1.4), transform: `translateZ(${(1 - s) * 400}px) rotateY(${(1 - s) * 70}deg)`,
              boxShadow: `0 0 ${join * 30}px ${K.ok}`, border: `4px solid ${join > 0.05 ? K.ok : "transparent"}` }}>
              <Img src={f(`logo/${n}.png`)} style={{ maxWidth: 380, maxHeight: 108, objectFit: "contain" }} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 90, top: 1130, width: 900, padding: "20px 28px", borderRadius: 24, background: K.card, border: `3px solid ${K.ok}`,
        opacity: ease(t, T[25], T[25] + 0.3), transform: `translateY(${(1 - ease(t, T[25], T[25] + 0.3)) * 40}px)` }}>
        <div style={{ fontFamily: "IDBlack", fontSize: 50, color: K.ok }}>✓ DUKUNG PENUH</div>
        <div style={{ fontFamily: "IDBold", fontSize: 36, color: K.cr }}>imbauan pemerintah AS <span style={{ color: K.gy }}>(NSA)</span></div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- S3 pakai enkripsi pasca-kuantum standar NIST
const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[30] - 0.08, T[36] - 0.05);
  const sh = sp(T[32], 12);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Words text="SEGERA PAKAI" at={T[30] - 0.05} size={70} top={320} color={K.gy} />
      <Words text="ENKRIPSI PASCA-KUANTUM" at={T[32]} size={82} top={410} color={K.b} />
      <div style={{ position: "absolute", left: 390, top: 640, width: 300, height: 340, transformStyle: "preserve-3d", transform: `rotateY(${t * 60}deg) scale(${sh})` }}>
        {[0, 1].map((k) => (
          <svg key={k} viewBox="0 0 100 115" style={{ position: "absolute", inset: 0, width: 300, height: 340, transform: `translateZ(${k ? 14 : -14}px)` }}>
            <path d="M50 4 L92 20 V56 C92 82 72 102 50 111 C28 102 8 82 8 56 V20 Z" fill={k ? "#0d2a33" : "#061418"} stroke={K.b} strokeWidth={4} />
            {k ? <text x="50" y="66" textAnchor="middle" fontFamily="IDBlack" fontSize="22" fill={K.b}>PQC</text> : null}
          </svg>
        ))}
      </div>
      {[["FIPS 203", "ML-KEM", 0], ["FIPS 204", "ML-DSA", 1], ["FIPS 205", "SLH-DSA", 2]].map(([a, b, i]) => {
        const s = sp(T[34] + (i as number) * 0.15, 11, 0.5);
        return (
          <div key={a as string} style={{ position: "absolute", left: 80 + (i as number) * 315, top: 1060, width: 290, padding: "18px 0", borderRadius: 20, background: K.card,
            border: `3px solid ${K.b}`, textAlign: "center", opacity: s, transform: `translateY(${(1 - s) * 60}px)` }}>
            <div style={{ fontFamily: "IDBlack", fontSize: 40, color: K.cr }}>{a}</div>
            <div style={{ fontFamily: "IDBold", fontSize: 28, color: K.b }}>{b}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1230, textAlign: "center", fontFamily: "IDBold", fontSize: 30, color: K.gy, opacity: ease(t, T[35], T[35] + 0.3) }}>
        standar resmi NIST (Agustus 2024)</div>
    </AbsoluteFill>
  );
};

// ---------- S4 CEO Cloudflare: jangan diremehkan; bukan cuma urusan Amerika
const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[36] - 0.08, T[48] - 0.05);
  const q = sp(T[36], 13);
  const ph2 = ease(t, T[43] - 0.15, T[43] + 0.15);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <div style={{ opacity: 1 - ph2, transform: `translateY(${-ph2 * 120}px)` }}>
        <div style={{ position: "absolute", left: 100, top: 360, width: 880, padding: "34px 40px", borderRadius: 30, background: K.cr, color: K.k,
          transform: `rotateX(${(1 - q) * 70}deg) rotateZ(-1.5deg)`, opacity: q, boxShadow: "0 40px 90px rgba(0,0,0,.6)" }}>
          <div style={{ fontFamily: "IDBold", fontSize: 26, letterSpacing: ".14em", color: "#b4321f" }}>CEO CLOUDFLARE · MATTHEW PRINCE</div>
          <div style={{ fontFamily: "IDBlack", fontSize: 92, marginTop: 8, lineHeight: 1 }}>“Do not ignore this.”</div>
          <div style={{ fontFamily: "IDSemi", fontSize: 30, color: "#666", marginTop: 14 }}>menanggapi pernyataan bersama, Des 2026</div>
        </div>
        <Stamp at={T[39]} text="JANGAN DIREMEHKAN" color={K.r} top={780} size={78} />
        <Stamp at={T[41]} text="INI SERIUS" color={K.y} top={950} size={92} rot={5} />
      </div>
      <div style={{ opacity: ph2 }}>
        <Words text="BUKAN CUMA URUSAN AMERIKA" at={T[43]} size={76} top={360} accent={["AMERIKA"]} ac={K.r} />
        <div style={{ position: "absolute", left: 340, top: 640, width: 400, height: 400, borderRadius: "50%", transformStyle: "preserve-3d",
          background: `radial-gradient(circle at 35% 35%, #3a2a2a, #120a0a)`, border: `4px solid ${K.r}`, boxShadow: `0 0 80px ${K.r}66`, overflow: "hidden" }}>
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: `${((i * 12.5 + t * 8) % 100)}%`, width: 3, background: "rgba(255,138,107,.35)", borderRadius: "50%" }} />
          ))}
          {[25, 50, 75].map((y) => <div key={y} style={{ position: "absolute", left: 0, right: 0, top: `${y}%`, height: 3, background: "rgba(255,138,107,.35)" }} />)}
        </div>
        <Chip at={T[46]} left={330} top={1100} bg={K.y} size={48}>🇮🇩 Indonesia juga</Chip>
      </div>
    </AbsoluteFill>
  );
};

// ---------- S5 bank, pasien, logistik, database -> gembok yang sama: RSA & ECC
const SECT: [string, string, number][] = [["🏦", "Server bank", 48], ["🏥", "Data pasien", 50], ["🚚", "Logistik", 52], ["🗄", "Database", 55]];
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[48] - 0.08, T[68] - 0.05);
  const lk = sp(T[59], 12);
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <Words text="SEMUA PAKAI GEMBOK YANG SAMA" at={T[59] - 0.1} size={66} top={320} accent={["SAMA"]} />
      {SECT.map(([ic, lab, wi], i) => {
        const s = sp(T[wi] - 0.05, 11, 0.5);
        const x = 60 + i * 245;
        return (
          <div key={lab} style={{ position: "absolute", left: x, top: 500, width: 225, height: 210, borderRadius: 24, background: K.card, border: `3px solid ${K.gy}55`,
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: s, transform: `rotateX(${(1 - s) * 80}deg)` }}>
            <div style={{ fontSize: 80 }}>{ic}</div>
            <div style={{ fontFamily: "IDBold", fontSize: 30, color: K.cr }}>{lab}</div>
          </div>
        );
      })}
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
        {SECT.map((_, i) => {
          const x = 172 + i * 245, p = ease(t, T[59] + i * 0.08, T[60] + 0.3 + i * 0.08);
          return <line key={i} x1={x} y1={715} x2={x + (540 - x) * p} y2={715 + 165 * p} stroke={K.r} strokeWidth={5} strokeDasharray="12 10" strokeDashoffset={-t * 40} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 420, top: 820, opacity: lk, transform: `scale(${0.5 + 0.5 * lk})` }}>
        <Lock s={240} c={K.r} label={t > T[65] ? "RSA·ECC" : ""} rot={Math.sin(t * 1.5) * 25} />
      </div>
      <Chip at={T[65]} left={120} top={1200} bg={K.cr} size={36}>RSA</Chip>
      <Chip at={T[67]} left={800} top={1200} bg={K.cr} size={36}>ECC</Chip>
    </AbsoluteFill>
  );
};

// ---------- S6 sadap sekarang, simpan, bongkar nanti -> 5-10 tahun sudah bahaya
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[68] - 0.08, T[97] - 0.05);
  const ph2 = ease(t, T[84] - 0.15, T[84] + 0.15);
  const steps: [string, string, string, number][] = [["1", "SADAP HARI INI", "📡", 73], ["2", "SIMPAN BERTAHUN-TAHUN", "🗃", 77], ["3", "BONGKAR NANTI", "🔓", 80]];
  const yr = Math.round(ease(t, T[78], T[80], 2026, 2035));
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <div style={{ opacity: 1 - ph2 }}>
        <Words text="ANCAMANNYA SUDAH JALAN" at={T[68] - 0.05} size={74} top={320} accent={["SUDAH"]} ac={K.r} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", fontFamily: "IDBold", fontSize: 30, letterSpacing: ".16em", color: K.gy,
          opacity: ease(t, T[70], T[70] + 0.3) }}>“HARVEST NOW, DECRYPT LATER”</div>
        {steps.map(([n, lab, ic, wi], i) => {
          const s = sp(T[wi] - 0.05, 12);
          return (
            <div key={n} style={{ position: "absolute", left: 100, top: 580 + i * 200, width: 880, height: 170, borderRadius: 26, background: K.card,
              border: `3px solid ${i === 2 ? K.r : K.gy + "66"}`, display: "flex", alignItems: "center", gap: 26, padding: "0 30px", opacity: s,
              transform: `rotateY(${(1 - s) * -60}deg)`, transformOrigin: "0 50%" }}>
              <div style={{ width: 80, height: 80, borderRadius: 40, background: i === 2 ? K.r : K.y, color: K.k, fontFamily: "IDBlack", fontSize: 46,
                display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{n}</div>
              <div style={{ fontSize: 70 }}>{ic}</div>
              <div style={{ fontFamily: "IDBlack", fontSize: 46, color: K.cr, lineHeight: 1.05 }}>{lab}
                {i === 1 && <div style={{ fontFamily: "IDBold", fontSize: 30, color: K.y }}>{yr}…</div>}</div>
            </div>
          );
        })}
        {Array.from({ length: 6 }, (_, i) => {
          const p = ((t - T[73] + i * 0.25) % 1.5) / 1.5;
          return t > T[73] && t < T[84] ? <div key={i} style={{ position: "absolute", left: 990 - p * 60, top: 640 + p * 220, width: 18, height: 18, borderRadius: 4,
            background: K.b, opacity: 1 - p }} /> : null;
        })}
      </div>
      <div style={{ opacity: ph2 }}>
        <Words text="DATA RAHASIA JANGKA PANJANG" at={T[84]} size={70} top={330} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center" }}>
          <span style={{ fontFamily: "IDBlack", fontSize: 220, color: K.y, lineHeight: 1 }}>5–10</span>
          <div style={{ fontFamily: "IDBlack", fontSize: 60, color: K.cr }}>TAHUN KE DEPAN</div>
        </div>
        <div style={{ position: "absolute", left: 120, top: 920, width: 840, height: 40, borderRadius: 20, background: "rgba(245,239,234,.1)", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${ease(t, T[89], T[93]) * 100}%`, background: `linear-gradient(90deg, ${K.y}, ${K.r})` }} />
        </div>
        <Stamp at={T[94]} text="SUDAH DALAM BAHAYA" color={K.r} top={1040} size={76} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- S7 kabar baik + langkah pertama: petakan
const S7: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[97] - 0.08, T[124] - 0.05);
  const ph2 = ease(t, T[106] - 0.15, T[106] + 0.15);
  const scan = ((t - T[115]) * 0.9) % 1;
  const rows: [string, boolean][] = [["Login & SSO", true], ["VPN kantor", true], ["API pembayaran", true], ["Backup database", true], ["Website (HTTPS)", false]];
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1300 }}>
      <div style={{ opacity: 1 - ph2 }}>
        <Words text="KABAR BAIKNYA…" at={T[97] - 0.05} size={96} top={330} color={K.ok} />
        {[["Internet belum jebol", 99], ["Penggantinya sudah ada", 103]].map(([l, wi], i) => {
          const s = sp(T[wi as number], 11, 0.5);
          return <div key={i} style={{ position: "absolute", left: 120, top: 600 + i * 210, width: 840, height: 170, borderRadius: 28, background: K.card, border: `4px solid ${K.ok}`,
            display: "flex", alignItems: "center", gap: 26, padding: "0 34px", opacity: s, transform: `scale(${0.6 + 0.4 * s})` }}>
            <div style={{ width: 90, height: 90, borderRadius: 45, background: K.ok, color: K.k, fontFamily: "IDBlack", fontSize: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</div>
            <div style={{ fontFamily: "IDBlack", fontSize: 54, color: K.cr }}>{l}</div></div>;
        })}
      </div>
      <div style={{ opacity: ph2 }}>
        <Words text="LANGKAH PERTAMA" at={T[106]} size={84} top={320} color={K.y} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontFamily: "IDBlack", fontSize: 50, color: K.gy,
          opacity: ease(t, T[108], T[108] + 0.2) * (1 - ease(t, T[112], T[112] + 0.3) * 0.6) }}>
          <span style={{ position: "relative" }}>🛒 beli alat mahal
            <i style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 8, background: K.r, borderRadius: 4, transform: `scaleX(${ease(t, T[109], T[111])})`, transformOrigin: "0 50%" }} /></span>
        </div>
        <div style={{ position: "absolute", left: 110, top: 560, width: 860, borderRadius: 28, background: K.card, border: `3px solid ${K.b}`, padding: "26px 34px",
          opacity: sp(T[114], 12), transform: `rotateX(${(1 - sp(T[114], 12)) * 60}deg)` }}>
          <div style={{ fontFamily: "IDBlack", fontSize: 50, color: K.b, marginBottom: 14 }}>🔍 PETAKAN DULU</div>
          {rows.map(([n, old], i) => {
            const on = ease(t, T[117] + i * 0.35, T[117] + i * 0.35 + 0.2);
            return <div key={n} style={{ display: "flex", justifyContent: "space-between", padding: "14px 0", borderTop: "2px solid rgba(245,239,234,.1)", fontFamily: "IDBold", fontSize: 36, color: K.cr }}>
              <span>{n}</span><span style={{ opacity: on, color: old ? K.r : K.ok, fontFamily: "IDBlack" }}>{old ? "RSA · LAMA" : "SUDAH PQC"}</span></div>;
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: 110 + Math.max(0, scan) * 360, height: 6, background: K.b, boxShadow: `0 0 30px ${K.b}`, opacity: t > T[115] ? 0.8 : 0 }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", fontFamily: "IDSemi", fontSize: 26, color: K.gy, opacity: ease(t, T[118], T[118] + 0.3) }}>
          contoh ilustrasi · SIMULASI</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- S8 target: Inggris 2031, Cloudflare 2027 -> CTA + chibi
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
    <div style={{ position: "absolute", left: 600, top: 838 + (1 - inn) * 900 + bob, width: w, height: h, opacity: inn > 0 ? 1 : 0,
      transform: `scale(${1 + em * 0.04}, ${1 - em * 0.06})`, transformOrigin: "50% 100%" }}>
      {POSES.map((p, i) => <Img key={p} src={f(`pose/pose_${i}_${p}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: p === pose ? 1 : 0 }} />)}
    </div>
  );
};
const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const op = win(t, T[124] - 0.08, D.dur + 1, 0.18, 0.01);
  const ph2 = ease(t, T[133] - 0.2, T[133] + 0.1);
  const bar = (l: string, yr: string, wi: number, frac: number, c: string, y: number) => {
    const p = ease(t, T[wi] - 0.1, T[wi] + 0.7);
    return <div style={{ position: "absolute", left: 70, top: y, width: 520 }}>
      <div style={{ fontFamily: "IDBold", fontSize: 34, color: K.cr }}>{l}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 8 }}>
        <div style={{ height: 60, width: 380 * frac * p, borderRadius: 14, background: c }} />
        <div style={{ fontFamily: "IDBlack", fontSize: 62, color: c, opacity: p }}>{yr}</div></div></div>;
  };
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ opacity: 1 - ph2 }}>
        <Words text="TARGET MIGRASI" at={T[124] - 0.05} size={92} top={330} />
        {bar("🇬🇧 Inggris (prioritas)", "2031", 129, 1, K.y, 560)}
        {bar("☁ Cloudflare", "2027", 131, 0.45, K.r, 760)}
        <div style={{ position: "absolute", left: 70, top: 960, width: 500, fontFamily: "IDSemi", fontSize: 26, color: K.gy, opacity: ease(t, T[132], T[132] + 0.3) }}>
          NCSC Inggris: petakan 2028 · prioritas 2031 · tuntas 2035</div>
        <Chip at={T[132]} left={70} top={1060} bg={K.r} color="#fff" size={40}>malah lebih cepat!</Chip>
      </div>
      <div style={{ opacity: ph2 }}>
        <Words text="KITA MULAI KAPAN?" at={T[133] - 0.05} size={90} top={330} color={K.y} />
        <div style={{ position: "absolute", left: 70, top: 560, width: 520, fontFamily: "IDBlack", fontSize: 50, color: K.cr, lineHeight: 1.1, opacity: ease(t, T[136], T[136] + 0.3) }}>
          Sektor mana paling mendesak?</div>
        {["🏦 Bank", "🏥 Kesehatan", "🏛 Pemerintah", "🛒 E-commerce"].map((s, i) => (
          <Chip key={s} at={T[137] + i * 0.25} left={70 + (i % 2) * 290} top={760 + Math.floor(i / 2) * 100} bg={i % 2 ? K.y : K.cr} size={30}>{s}</Chip>
        ))}
        <Chip at={T[141]} left={70} top={990} bg={K.ok} size={40}>💬 Tulis di komentar</Chip>
      </div>
      <Chibi />
    </AbsoluteFill>
  );
};

export const PeringatanPqc: React.FC = () => {
  useFonts();
  const { t } = useT();
  const flash = Math.max(...[0.05, T[16], T[39], T[65], T[94], T[132]].map((a) => (t >= a && t < a + 0.25 ? 0.25 * (1 - (t - a) / 0.25) : 0)));
  const alarm = t < T[13] ? 0.12 + 0.1 * Math.sin(t * 9) : 0;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 40%, #2a1012 0%, ${K.k} 70%)`, overflow: "hidden" }}>
      <style>{fontCss}</style>
      <Audio src={f("vo.mp3")} />
      <Particles />
      <AbsoluteFill style={{ boxShadow: `inset 0 0 220px rgba(255,79,58,${alarm * 4})`, pointerEvents: "none" }} />
      <S1 /><S2 /><S3 /><S4 /><S5 /><S6 /><S7 /><S8 />
      <div style={{ position: "absolute", left: 60, top: 262, display: "flex", alignItems: "center", gap: 12, fontFamily: "IDBold", fontSize: 24,
        letterSpacing: ".18em", color: K.cr }}><i style={{ width: 12, height: 12, borderRadius: 6, background: K.r, display: "inline-block" }} />PERINGATAN · KEAMANAN SIBER</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1525, textAlign: "center", fontFamily: "IDBlack", fontSize: 36, color: K.cr }}>
        Endrich<span style={{ color: K.r }}>Tech</span></div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
