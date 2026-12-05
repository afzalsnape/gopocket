"use client";

import { useCallback, useEffect, useState, type MouseEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Check,
  ChevronDown,
  Command,
  Menu,
  MousePointer2,
  ShieldCheck,
  Sparkles,
  X
} from "lucide-react";
import { CommandOverlay } from "./components/CommandOverlay";
import { GoPocketLogo } from "./components/GoPocketLogo";
import { InteractiveTerminal, type TerminalPreset } from "./components/InteractiveTerminal";
import { MarketTicker } from "./components/MarketTicker";
import { Reveal } from "./components/Reveal";
import { SegmentSwitchboard } from "./components/SegmentSwitchboard";
import { WorkspaceMatrix } from "./components/WorkspaceMatrix";

const TERMINAL_URL = "https://zap.gopocket.in/login";

const PRESETS: { id: TerminalPreset; label: string; meta: string }[] = [
  { id: "workspace", label: "Workspace Layout", meta: "Multi-panel fit" },
  { id: "scalper", label: "Scalper Focus", meta: "BANKNIFTY 1m" },
  { id: "watchlist", label: "BSE & Index Watch", meta: "SENSEX 15m" }
];

const STEPS = [
  {
    index: "01",
    icon: MousePointer2,
    title: "Open GoPocket Terminal",
    text: "Select Launch Terminal or press Cmd/Ctrl+K to jump straight to the zap.gopocket.in portal.",
    detail: "Instant redirect to your official GoPocket terminal login."
  },
  {
    index: "02",
    icon: ShieldCheck,
    title: "Authenticate securely",
    text: "Sign in using your existing GoPocket credentials and security verification.",
    detail: "Protected by GoPocket's existing authentication flow."
  },
  {
    index: "03",
    icon: BarChart3,
    title: "Launch your workspace",
    text: "Switch between NSE, BSE and MCX watchlists, multi-panel charts and indicators.",
    detail: "Unified workspace across equities, F&O and commodities."
  }
];

const CREDENTIALS = [
  { label: "SEBI Registration", value: "INZ000049235" },
  { label: "NSE Member Code", value: "90221" },
  { label: "Exchange Memberships", value: "NSE · BSE · MCX" },
  { label: "Depository Partner", value: "CDSL" },
  { label: "Registered Office", value: "Coimbatore, India" }
];

const FAQS = [
  {
    q: "What is GoPocket?",
    a: "GoPocket is a trading and investment platform operated by GoPocket Invest Tech Private Limited, offering market watchlists, multi-panel charts, indicators and trading tools across NSE, BSE and MCX."
  },
  {
    q: "How do I access the GoPocket Terminal?",
    a: "Click any Launch Terminal or Login button on this page (or use the Quick Menu overlay via Ctrl/Cmd+K) to open zap.gopocket.in/login."
  },
  {
    q: "Which exchanges and services are supported?",
    a: "GoPocket Invest Tech Private Limited (formerly SKY Commodities India Private Limited) is a SEBI-registered broker (INZ000049235) and member of NSE (90221), BSE and MCX, with depository services via CDSL."
  },
  {
    q: "Are the charts and market quotes shown here live?",
    a: "No. Every index number, candlestick series and ticker preview on this landing page is an illustrative example. Sign in to GoPocket Terminal for live market quotes."
  }
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [preset, setPreset] = useState<TerminalPreset>("workspace");
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrolled(y > 24);
        setScrollProgress(max > 0 ? Math.min(100, (y / max) * 100) : 0);
        rafId = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleCredMouseMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setCardTilt({
      rx: (0.5 - py) * 9,
      ry: (px - 0.5) * 10,
      gx: px * 100,
      gy: py * 100
    });
  }, []);

  const resetCredTilt = useCallback(() => {
    setCardTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main>
      {/* Top Scroll Progress Bar */}
      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${scrollProgress / 100})` }}
        aria-hidden="true"
      />

      {/* Translucent Command Palette Overlay */}
      <CommandOverlay
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        terminalUrl={TERMINAL_URL}
      />

      {/* Obsidian-to-Glass Top Masthead */}
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="nav-wrap">
          <a className="brand" href="#home" aria-label="GoPocket home">
            <GoPocketLogo variant="dark" className="brand-logo" />
          </a>

          <nav className={menuOpen ? "main-nav open" : "main-nav"}>
            <a href="#workspace" onClick={closeMenu}>Workspace</a>
            <a href="#segments" onClick={closeMenu}>Segments</a>
            <a href="#about" onClick={closeMenu}>Company</a>
            <a href="#onboarding" onClick={closeMenu}>Get Started</a>
            <a href="#faq" onClick={closeMenu}>FAQ</a>
            <div className="mobile-nav-actions">
              <a className="button button-outline-dark" href={TERMINAL_URL}>Login</a>
              <a className="button button-primary" href={TERMINAL_URL}>
                Launch Terminal <ArrowUpRight size={15} />
              </a>
            </div>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="cmd-trigger-btn"
              onClick={() => setCommandOpen(true)}
              title="Open Quick Navigation Overlay (Ctrl+K)"
            >
              <Command size={13} />
              <span>Quick Menu</span>
              <kbd>⌘K</kbd>
            </button>
            <a className="login-link" href={TERMINAL_URL}>Login</a>
            <a className="button button-primary nav-cta shimmer-btn" href={TERMINAL_URL}>
              Launch Terminal <ArrowUpRight size={15} />
            </a>
          </div>

          <button
            className="mobile-menu-button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {/* Asymmetric Obsidian Layered-Overlay Hero */}
      <section className="hero-obsidian" id="home">
        <div className="hero-bg-mesh" aria-hidden="true">
          <div className="hero-grid-lines" />
          <div className="hero-glow-violet" />
          <div className="hero-glow-gold" />
        </div>

        <div className="section-shell hero-split">
          {/* Left Asymmetric Editorial & Interactive Preset Rail */}
          <div className="hero-rail">
            <button
              type="button"
              className="hero-status-pill hero-enter hero-enter-1"
              onClick={() => setCommandOpen(true)}
            >
              <span className="status-dot" />
              <span>GOPOCKET TERMINAL · ZAP.GOPOCKET.IN</span>
              <span className="status-kbd">⌘K</span>
            </button>

            <h1 className="hero-headline">
              <span className="line-mask">
                <span className="line-reveal line-1">Precision Markets.</span>
              </span>
              <span className="line-mask">
                <span className="line-reveal line-2 accent-gradient">Layered Depth.</span>
              </span>
              <span className="line-mask">
                <span className="line-reveal line-3">One Trading Desk.</span>
              </span>
            </h1>

            <p className="hero-copy-text hero-enter hero-enter-2">
              A purpose-built trading terminal for Indian markets. Combine watchlists,
              multi-panel candlesticks and essential indicators across NSE, BSE and MCX.
            </p>

            {/* Interactive Workspace Preset Switcher */}
            <div className="preset-switcher hero-enter hero-enter-3">
              <span className="preset-label">PREVIEW WORKSPACE PRESET</span>
              <div className="preset-buttons" role="group" aria-label="Terminal presets">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`preset-btn ${preset === p.id ? "active" : ""}`}
                    onClick={() => setPreset(p.id)}
                  >
                    <strong>{p.label}</strong>
                    <small>{p.meta}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="hero-cta-row hero-enter hero-enter-4">
              <a className="button button-primary button-large shimmer-btn" href={TERMINAL_URL}>
                Launch GoPocket <ArrowUpRight size={17} />
              </a>
              <a className="button button-ghost-dark button-large" href="#workspace">
                Explore Modules <ArrowRight size={16} />
              </a>
            </div>

            <div className="hero-meta-strip hero-enter hero-enter-4">
              <span>
                <Check size={13} /> SEBI Reg. INZ000049235
              </span>
              <span>·</span>
              <span>NSE · BSE · MCX · CDSL</span>
            </div>
          </div>

          {/* Right Overlapping Z-Depth Terminal Stage */}
          <div className="hero-stage-col hero-enter hero-enter-terminal" id="terminal-stage">
            <div className="terminal-backdrop-card" aria-hidden="true">
              <div className="tbc-line" />
              <div className="tbc-line short" />
            </div>
            <InteractiveTerminal preset={preset} />
          </div>
        </div>
      </section>

      {/* Live-Motion Market Snapshot Marquee */}
      <MarketTicker />

      {/* Unique Layout Function 1: Layered Workspace Matrix with Slide-Over Real Terminal Overlay */}
      <WorkspaceMatrix terminalUrl={TERMINAL_URL} />

      {/* Unique Layout Function 2: Morphing Multi-Asset Segment Switchboard */}
      <SegmentSwitchboard terminalUrl={TERMINAL_URL} />

      {/* Unique Layout Function 3: Holographic Company & Regulatory Blueprint */}
      <section className="section about-blueprint" id="about">
        <div className="section-shell blueprint-grid">
          <Reveal direction="left">
            <div
              className="holo-credential-card"
              onMouseMove={handleCredMouseMove}
              onMouseLeave={resetCredTilt}
              style={{
                transform: `perspective(1100px) rotateX(${cardTilt.rx.toFixed(2)}deg) rotateY(${cardTilt.ry.toFixed(2)}deg)`
              }}
            >
              <div
                className="holo-sheen"
                style={{
                  background: `radial-gradient(380px circle at ${cardTilt.gx}% ${cardTilt.gy}%, rgba(236, 156, 57, 0.24), rgba(117, 62, 215, 0.16) 40%, transparent 70%)`
                }}
              />
              <div className="holo-top">
                <GoPocketLogo variant="dark" className="holo-logo" />
                <span className="holo-chip">SEBI REGISTERED</span>
              </div>
              <div className="holo-entity">
                <small>CORPORATE ENTITY</small>
                <h3>GoPocket Invest Tech Private Limited</h3>
                <p>Formerly SKY Commodities India Private Limited</p>
              </div>
              <div className="holo-badges">
                <span>NSE · 90221</span>
                <span>BSE</span>
                <span>MCX</span>
                <span>CDSL</span>
              </div>
              <div className="holo-footer">
                <span>Coimbatore, India</span>
                <span>INZ000049235</span>
              </div>
            </div>
          </Reveal>

          <Reveal direction="right" delay={100} className="blueprint-copy">
            <span className="eyebrow-chip dark">
              <Sparkles size={12} /> INSTITUTIONAL FOUNDATION
            </span>
            <h2>
              Built on regulated <span>market infrastructure.</span>
            </h2>
            <p className="blueprint-lead">
              GoPocket Invest Tech Private Limited combines multi-exchange membership
              across NSE, BSE and MCX with CDSL depository services in a streamlined
              digital terminal.
            </p>

            <div className="credential-table">
              {CREDENTIALS.map((row) => (
                <div className="cred-row" key={row.label}>
                  <span>{row.label}</span>
                  <strong>{row.value}</strong>
                </div>
              ))}
            </div>

            <p className="risk-note">
              Investments in securities market are subject to market risks; read all
              related documents carefully before investing.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Unique Layout Function 4: Interactive 3-Step Onboarding Rail */}
      <section className="section onboarding-section" id="onboarding">
        <div className="section-shell">
          <Reveal direction="up" className="onboarding-head">
            <span className="eyebrow-chip">QUICK START</span>
            <h2>
              From landing page to <span>live terminal in three steps.</span>
            </h2>
          </Reveal>

          <div className="onboarding-rail">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isSelected = activeStep === idx;
              return (
                <button
                  key={step.index}
                  type="button"
                  className={`onboard-node ${isSelected ? "active" : ""}`}
                  onClick={() => setActiveStep(idx)}
                  onMouseEnter={() => setActiveStep(idx)}
                >
                  <div className="onboard-top">
                    <span className="onboard-num">{step.index}</span>
                    <span className="onboard-icon">
                      <Icon size={20} />
                    </span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  <span className="onboard-detail">{step.detail}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Smooth Height-Animated FAQ */}
      <section className="section faq-section-dark" id="faq">
        <div className="section-shell faq-split">
          <Reveal direction="left" className="faq-left">
            <span className="eyebrow-chip">CLARITY FIRST</span>
            <h2>
              Questions &amp; <span>platform details.</span>
            </h2>
            <p>Everything you need to know before launching GoPocket Terminal.</p>
            <a className="button button-primary shimmer-btn" href={TERMINAL_URL}>
              Open Terminal Login <ArrowUpRight size={16} />
            </a>
          </Reveal>

          <Reveal direction="right" delay={90} className="faq-stack">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <article className={`faq-card ${isOpen ? "active" : ""}`} key={faq.q}>
                  <button
                    type="button"
                    className="faq-trigger"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{faq.q}</span>
                    <span className="faq-arrow-box">
                      <ChevronDown size={17} />
                    </span>
                  </button>
                  <div className="faq-collapse" aria-hidden={!isOpen}>
                    <div className="faq-collapse-inner">
                      <p>{faq.a}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </Reveal>
        </div>
      </section>

      {/* Final Split-Glow Launch Banner */}
      <section className="launch-banner">
        <div className="launch-glow" aria-hidden="true" />
        <Reveal direction="scale" className="section-shell launch-inner">
          <div>
            <span className="eyebrow-chip">READY TO TRADE</span>
            <h2>Step into your GoPocket Terminal.</h2>
            <p>Continue to zap.gopocket.in with your existing account credentials.</p>
          </div>
          <div className="launch-actions">
            <a className="button button-white button-large shimmer-btn" href={TERMINAL_URL}>
              Launch GoPocket Terminal <ArrowUpRight size={17} />
            </a>
            <button
              type="button"
              className="button button-ghost-dark button-large"
              onClick={() => setCommandOpen(true)}
            >
              <Command size={15} /> Open Quick Menu
            </button>
          </div>
        </Reveal>
      </section>

      {/* Clean Architectural Footer */}
      <footer className="site-footer">
        <div className="section-shell">
          <div className="footer-main">
            <div className="footer-brand-block">
              <a className="brand" href="#home" aria-label="GoPocket home">
                <GoPocketLogo variant="dark" className="footer-svg-logo" />
              </a>
              <p>
                Focused trading workspace for Indian equities, derivatives and MCX
                commodities.
              </p>
              <span className="footer-origin">
                <Briefcase size={13} /> GoPocket Invest Tech Private Limited · Coimbatore, India
              </span>
            </div>

            <div className="footer-links">
              <div>
                <strong>Workspace</strong>
                <a href="#terminal-stage">Terminal Preview</a>
                <a href="#workspace">Layer Matrix</a>
                <a href="#segments">Market Segments</a>
              </div>
              <div>
                <strong>Company</strong>
                <a href="#about">SEBI Credentials</a>
                <a href="#onboarding">Get Started</a>
                <a href="#faq">FAQ</a>
              </div>
              <div>
                <strong>Portal</strong>
                <a href={TERMINAL_URL}>Terminal Login</a>
                <a href="https://www.gopocket.in/" target="_blank" rel="noreferrer">
                  gopocket.in
                </a>
              </div>
            </div>
          </div>

          <div className="footer-disclosure">
            GoPocket Invest Tech Private Limited (formerly SKY Commodities India Private
            Limited) — SEBI Registration No. INZ000049235 · NSE Member Code 90221 · Member
            of NSE, BSE &amp; MCX · Depository services via CDSL. Investments in securities
            market are subject to market risks; read all related documents carefully.
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} GoPocket. All rights reserved.</span>
            <span>Market values shown on this page are illustrative examples, not live quotes.</span>
            <span className="footer-chart-attribution">
              TradingView Lightweight Charts™ Copyright © 2025 TradingView, Inc.{" "}
              <a href="https://www.tradingview.com/" target="_blank" rel="noreferrer">
                TradingView
              </a>
            </span>
          </div>
        </div>
      </footer>
    </main>
  );
}
