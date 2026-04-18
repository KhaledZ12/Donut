"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import styles from "../styles/DonutPage.module.css";

/* ─── Types ──────────────────────────────────────────────────────── */
type DonutId = "strawberry" | "blueberry" | "chocolate";
type AnimState = "float" | "exit" | "enter";

interface DonutConfig {
  id: DonutId;
  label: string;
  subtitle: string;
  description: string;
  themeClass: string;
  img: string;          // path inside /public/donuts/
  leafColor: string;
  berryType: "strawberry" | "blueberry" | "choc";
}

/* ─── Donut Data — using user-provided uploaded images ───────────── */
const DONUTS: DonutConfig[] = [
  {
    id: "strawberry",
    label: "Strawberry",
    subtitle: "Donut",
    description: "Raised ring with strawberry frosting and round sprinkles",
    themeClass: styles.pageStrawberry,
    img: "/donuts/strawberry.png",
    leafColor: "#55aa50",
    berryType: "strawberry",
  },
  {
    id: "blueberry",
    label: "Blueberry",
    subtitle: "Donut",
    description: "Raised ring with blueberry frosting and round sprinkles",
    themeClass: styles.pageBlueberry,
    img: "/donuts/blueberry.png",
    leafColor: "#4a9e50",
    berryType: "blueberry",
  },
  {
    id: "chocolate",
    label: "Chocolate",
    subtitle: "Donut",
    description: "Raised ring with chocolate drizzle and vanilla frosting",
    themeClass: styles.pageChocolate,
    img: "/donuts/chocolate.png",
    leafColor: "#5a9e55",
    berryType: "choc",
  },
];

/* ─── Leaf SVG ───────────────────────────────────────────────────── */
function Leaf({ color, rotate = 0 }: { color: string; rotate?: number }) {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <path d="M8 40 C8 40 12 16 38 10 C38 10 34 32 8 40Z" fill={color} opacity="0.92" />
      <path d="M8 40 L25 22" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" fill="none" />
    </svg>
  );
}

/* ─── Strawberry SVG ─────────────────────────────────────────────── */
function Strawberry({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
      <path d="M22 6C15 6 7 14 7 24C7 33 13 40 22 40C31 40 37 33 37 24C37 14 29 6 22 6Z" fill="#e63946" />
      {[8,15,22,11,18,25,14].map((cx, i) => (
        <circle key={i} cx={cx} cy={13 + Math.floor(i/3)*8} r={1.2} fill="rgba(255,255,255,0.65)" />
      ))}
      <path d="M18 6 C18 3 22 2 22 2 C22 2 26 3 26 6" stroke="#2d6a4f" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ─── Blueberry SVG ──────────────────────────────────────────────── */
function Blueberry({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 38 38" fill="none">
      <defs>
        <radialGradient id="bbg2" cx="35%" cy="28%" r="60%">
          <stop offset="0%" stopColor="#7955c8" />
          <stop offset="100%" stopColor="#2d1654" />
        </radialGradient>
      </defs>
      <circle cx="19" cy="22" r="14" fill="url(#bbg2)" />
      <path d="M15 8 C15 6 19 5 19 5 C19 5 23 6 23 8 L19 9Z" fill="#2d6a4f" />
      <ellipse cx="24" cy="17" rx="3" ry="1.8" fill="rgba(255,255,255,0.22)" transform="rotate(-20,24,17)" />
    </svg>
  );
}

/* ─── Chocolate Piece SVG ────────────────────────────────────────── */
function ChocPiece({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <defs>
        <radialGradient id="ccg2" cx="30%" cy="25%" r="70%">
          <stop offset="0%" stopColor="#7b3f00" />
          <stop offset="100%" stopColor="#2a0f00" />
        </radialGradient>
      </defs>
      <rect x="3" y="5" width="26" height="22" rx="4" fill="url(#ccg2)" />
      <line x1="3" y1="16" x2="29" y2="16" stroke="rgba(0,0,0,0.18)" strokeWidth="1" />
      <line x1="16" y1="5" x2="16" y2="27" stroke="rgba(0,0,0,0.18)" strokeWidth="1" />
    </svg>
  );
}

/* ─── Main Component ─────────────────────────────────────────────── */
export default function DonutPage() {
  const [activeIdx, setActiveIdx]   = useState(0);
  const [animState, setAnimState]   = useState<AnimState>("float");
  const [displayIdx, setDisplayIdx] = useState(0);
  const [menuOpen, setMenuOpen]     = useState(false);
  const pendingIdx    = useRef<number | null>(null);
  const transitioning = useRef(false);

  const active    = DONUTS[activeIdx];
  const displayed = DONUTS[displayIdx];

  /* Thumb click → exit anim → swap → enter anim → float */
  const handleThumbClick = useCallback((idx: number) => {
    if (idx === activeIdx || transitioning.current) return;
    transitioning.current = true;
    pendingIdx.current = idx;
    setActiveIdx(idx);
    setAnimState("exit");
  }, [activeIdx]);

  useEffect(() => {
    if (animState === "exit") {
      const t = setTimeout(() => { setDisplayIdx(pendingIdx.current!); setAnimState("enter"); }, 280);
      return () => clearTimeout(t);
    }
    if (animState === "enter") {
      const t = setTimeout(() => { setAnimState("float"); transitioning.current = false; }, 340);
      return () => clearTimeout(t);
    }
  }, [animState]);

  const animClass =
    animState === "exit"  ? styles.animExit  :
    animState === "enter" ? styles.animEnter :
    styles.animFloat;

  return (
    <div className={`${styles.page} ${active.themeClass}`}>

      {/* ══════════════ NAVBAR ══════════════ */}
      <nav className={styles.navbar}>

        {/* Logo: uses the active donut image as the icon */}
        <div className={styles.logo}>
          <div className={styles.logoDonutWrap}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.img}
              alt="donut logo"
              className={styles.logoDonutImg}
            />
          </div>
          <span className={styles.logoText}>Donut</span>
        </div>

        {/* Desktop nav links */}
        <ul className={styles.navLinks}>
          {["Home", "Menu", "Our Story", "Reviews"].map((l) => (
            <li key={l}><a href="#">{l}</a></li>
          ))}
          <li><a href="#" className={styles.navCta}>Order Now</a></li>
        </ul>

        {/* Mobile hamburger */}
        <button className={styles.hamburger} onClick={() => setMenuOpen(true)} aria-label="Open menu">
          <span /><span /><span />
        </button>
      </nav>

      {/* ══════════════ MOBILE MENU ══════════════ */}
      <div className={`${styles.mobileMenu} ${menuOpen ? styles.open : ""}`}>
        <button className={styles.mobileClose} onClick={() => setMenuOpen(false)}>×</button>
        {["Home", "Menu", "Our Story", "Reviews"].map((l) => (
          <a key={l} href="#" onClick={() => setMenuOpen(false)}>{l}</a>
        ))}
        <a href="#" className={styles.mobileMenuCta} onClick={() => setMenuOpen(false)}>Order Now</a>
      </div>

      {/* ══════════════ HERO ══════════════ */}
      <section className={styles.hero}>

        {/* ── LEFT ── */}
        <div className={styles.heroLeft}>
          <h1 className={styles.heroTitle}>
            {active.label}<br />{active.subtitle}
          </h1>

          <p className={styles.heroDesc}>{active.description}</p>

          <div className={styles.heroBtns}>
            <a href="#" className={styles.btnPrimary}>Order Now</a>
            <a href="#" className={styles.btnSecondary}>View Menu</a>
          </div>

          {/* ── Thumbnails – user's donut images, circular ── */}
          <div className={styles.thumbnails}>
            {DONUTS.map((d, i) => (
              <button
                key={d.id}
                className={`${styles.thumb} ${i === activeIdx ? styles.thumbActive : ""}`}
                onClick={() => handleThumbClick(i)}
                aria-label={`Select ${d.label} donut`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.img} alt={d.label} className={styles.thumbImg} />
              </button>
            ))}
          </div>
        </div>

        {/* ── RIGHT – large hero donut ── */}
        <div className={styles.heroRight}>

          {/* Floating leaves */}
          <div className={`${styles.deco} ${styles.leafTL}`}><Leaf color={active.leafColor} rotate={-15} /></div>
          <div className={`${styles.deco} ${styles.leafBR}`}><Leaf color={active.leafColor} rotate={160} /></div>
          <div className={`${styles.deco} ${styles.leafTR}`}><Leaf color={active.leafColor} rotate={30} /></div>

          {/* Berry decorations */}
          <div className={`${styles.deco} ${styles.berryTR}`}>
            {active.berryType === "strawberry" && <Strawberry size={42} />}
            {active.berryType === "blueberry"  && <Blueberry  size={36} />}
            {active.berryType === "choc"       && <ChocPiece  size={30} />}
          </div>
          <div className={`${styles.deco} ${styles.berryBL}`}>
            {active.berryType === "strawberry" && <Strawberry size={30} />}
            {active.berryType === "blueberry"  && <Blueberry  size={24} />}
            {active.berryType === "choc"       && <ChocPiece  size={22} />}
          </div>

          {/* Main donut stage */}
          <div className={styles.donutStage}>
            <div className={styles.donutGlowDisc} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={displayed.id}
              src={displayed.img}
              alt={`${displayed.label} Donut`}
              className={`${styles.mainDonutImg} ${animClass}`}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
