"use client";

import { useCallback, useEffect, useState, type MouseEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Command,
  Database,
  Globe,
  Layers,
  Lock,
  Mail,
  MapPin,
  Menu,
  Minus,
  MousePointer2,
  Plus,
  ShieldCheck,
  X
} from "lucide-react";
import { CommandOverlay } from "./components/CommandOverlay";
import { GoPocketLogo } from "./components/GoPocketLogo";
import { InteractiveTerminal } from "./components/InteractiveTerminal";
import { MarketTicker } from "./components/MarketTicker";
import { Reveal } from "./components/Reveal";
import { SegmentSwitchboard } from "./components/SegmentSwitchboard";
import { WorkspaceMatrix } from "./components/WorkspaceMatrix";

const TERMINAL_URL = "https://zap.gopocket.in/login";

const NAV_ITEMS = [
  { id: "home", label: "Home", href: "#home" },
  { id: "workspace", label: "Workspace", href: "#workspace" },
  { id: "segments", label: "Segments", href: "#segments" },
  { id: "company", label: "Company", href: "#company" },
  { id: "get-started", label: "Get Started", href: "#get-started" },
  { id: "faq", label: "FAQ", href: "#faq" }
];

const HERO_CHIPS = [
  { label: "NSE · 90221", side: "left-top", icon: Globe },
  { label: "BSE · 6745", side: "left-bottom", icon: Layers },
  { label: "MCX · 46365", side: "right-top", icon: BarChart3 },
  { label: "CDSL · DP", side: "right-bottom", icon: Database }
];

const CREDENTIALS = [
  { label: "Legal Entity", value: "GoPocket Invest Tech Private Limited" },
  { label: "Formerly Known As", value: "SKY Commodities India Private Limited" },
  { label: "SEBI Registration No.", value: "INZ000049235" },
  { label: "NSE Member Code", value: "90221" },
  { label: "BSE Clearing Code", value: "6745" },
  { label: "MCX Membership No.", value: "46365" },
  { label: "CDSL DP SEBI Reg. No.", value: "INDP5882021" },
  { label: "AMFI ARN", value: "136818" }
];

const ONBOARDING_STEPS = [
  {
    index: "01",
    icon: MousePointer2,
    title: "Open GoPocket Terminal",
    summary:
      "Select Launch Terminal or Login from any section on this page to proceed directly to zap.gopocket.in.",
    previewTag: "PORTAL ROUTING · ZAP.GOPOCKET.IN",
    previewTitle: "Direct web terminal handoff",
    previewRows: [
      { k: "Destination", v: "https://zap.gopocket.in/login" },
      { k: "Supported Segments", v: "NSE · BSE · MCX" },
      { k: "Session Type", v: "Dedicated Trading Workspace" }
    ]
  },
  {
    index: "02",
    icon: ShieldCheck,
    title: "Authenticate securely",
    summary:
      "Sign in using your registered GoPocket client credentials and standard two-factor verification.",
    previewTag: "ACCESS VERIFICATION",
    previewTitle: "Existing GoPocket authentication",
    previewRows: [
      { k: "Credentials", v: "Client ID & Password / PIN" },
      { k: "2FA Protection", v: "OTP / App Verification" },
      { k: "Depository Link", v: "CDSL Demat Integrated" }
    ]
  },
  {
    index: "03",
    icon: BarChart3,
    title: "Launch your workspace",
    summary:
      "Open multi-layout candlestick charts, customize your NSE/BSE/MCX watchlists and apply technical studies.",
    previewTag: "WORKSPACE READY",
    previewTitle: "Multi-layout chart & watchlist desk",
    previewRows: [
      { k: "Chart Grids", v: "1x, 2x & 4x Synchronized Views" },
      { k: "Indicators", v: "EMA · VWAP · RSI · MACD" },
      { k: "Drawing Suite", v: "Trendlines · Fibonacci · Ranges" }
    ]
  }
];

const FAQS = [
  {
    q: "What is GoPocket?",
    a: "GoPocket is an online stock trading and investment platform operated by GoPocket Invest Tech Private Limited (formerly SKY Commodities India Private Limited), offering web and mobile trading workspaces across stocks, F&O, mutual funds, IPOs and commodities on NSE, BSE and MCX."
  },
  {
    q: "How do I access the terminal?",
    a: "Select any Launch Terminal, Launch GoPocket or Login link on this page. You will be routed directly to the official GoPocket Terminal login portal at zap.gopocket.in/login."
  },
  {
    q: "Which exchanges and services are supported?",
    a: "GoPocket Invest Tech Private Limited is a SEBI-registered broker (INZ000049235) and member of NSE (Member Code 90221), BSE (Clearing Code 6745) and MCX (Membership No. 46365), with CDSL depository services (SEBI Reg. No. INDP5882021)."
  },
  {
    q: "Are market quotes and charts live?",
    a: "No. All index prices, watchlists, order books, option chains and candlestick charts displayed on this landing page are illustrative DEMO data only. Log in to GoPocket Terminal for live market quotes."
  },
  {
    q: "How do I authenticate?",
    a: "Authentication takes place inside the separate GoPocket Terminal portal at zap.gopocket.in/login using your registered client ID and verification flow. This public website does not store or intercept credentials."
  },
  {
    q: "What tools are available?",
    a: "The GoPocket workspace includes multi-layout candlestick chart grids (1x, 2x, 4x), unified NSE/BSE/MCX watchlists, technical indicators (EMA, SMA, VWAP, RSI, MACD, Bollinger Bands, Supertrend), drawing tools, saved workspace presets and segment dashboards."
  }
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("home");
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 20);
        const ids = ["home", "workspace", "segments", "company", "get-started", "faq"];
        const offset = window.scrollY + 180;
        for (let i = ids.length - 1; i >= 0; i--) {
          const el = document.getElementById(ids[i]);
          if (el && el.offsetTop <= offset) {
            setActiveNav(ids[i]);
            break;
          }
        }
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

  const handleCardGlow = useCallback((e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const currentStep = ONBOARDING_STEPS[activeStep] ?? ONBOARDING_STEPS[0];

  return (
    <main className="cryptox-shell">
      <CommandOverlay
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        terminalUrl={TERMINAL_URL}
      />

      {/* Ambient Page Edge Glows */}
      <div className="ambient-glow ambient-glow-hero" aria-hidden="true" />
      <div className="ambient-glow ambient-glow-features" aria-hidden="true" />

      {/* SECTION 1 — NAVBAR */}
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="nav-wrap">
          <a className="brand" href="#home" aria-label="GoPocket home">
            <GoPocketLogo variant="dark" className="brand-logo" />
          </a>

          <nav className={menuOpen ? "main-nav open" : "main-nav"} aria-label="Primary navigation">
            <div className="nav-pill-bar">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  className={activeNav === item.id ? "active" : ""}
                  onClick={() => {
                    setActiveNav(item.id);
                    closeMenu();
                  }}
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="mobile-nav-actions">
              <a className="btn-dark-pill" href={TERMINAL_URL}>
                Login
              </a>
              <a className="btn-orange" href={TERMINAL_URL}>
                <span>Launch Terminal</span>
                <span className="btn-arrow-box" aria-hidden="true">
                  <ArrowRight size={13} />
                </span>
              </a>
            </div>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="quick-menu-trigger"
              onClick={() => setCommandOpen(true)}
              aria-label="Open quick navigation"
            >
              <Command size={13} />
              <span>Quick Menu</span>
              <kbd>⌘K</kbd>
            </button>
            <a className="login-link" href={TERMINAL_URL}>
              Login
            </a>
            <a className="btn-dark-pill nav-cta" href={TERMINAL_URL}>
              Launch Terminal
            </a>
          </div>

          <button
            type="button"
            className="mobile-menu-button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      {/* SECTION 2 & 3 — HERO WITH ROTATING EMBER SWIRL, FLOATING CHIPS & 3-CARD TERMINAL */}
      <section className="hero-section" id="home">
        <div className="hero-swirl-stage" aria-hidden="true">
          <div className="hero-swirl-ring ring-a" />
          <div className="hero-swirl-ring ring-b" />
          <svg className="hero-swirl-arcs" viewBox="0 0 800 500" fill="none">
            <circle cx="400" cy="250" r="195" stroke="url(#swirlArc1)" strokeWidth="1.5" strokeDasharray="240 160" />
            <circle cx="400" cy="250" r="245" stroke="url(#swirlArc2)" strokeWidth="1.2" strokeDasharray="190 210" />
            <circle cx="400" cy="250" r="295" stroke="url(#swirlArc1)" strokeWidth="1" strokeDasharray="140 240" />
            <defs>
              <linearGradient id="swirlArc1" x1="0" y1="0" x2="800" y2="500">
                <stop offset="0%" stopColor="#FF6A2B" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#FF4500" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#FF6A2B" stopOpacity="0.55" />
              </linearGradient>
              <linearGradient id="swirlArc2" x1="800" y1="0" x2="0" y2="500">
                <stop offset="0%" stopColor="#FF944D" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#7A2200" stopOpacity="0.08" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="section-shell hero-container">
          {/* Floating Glass Pill Chips Flanking Headline */}
          <div className="hero-chips-layer" aria-hidden="true">
            {HERO_CHIPS.map((chip) => {
              const Icon = chip.icon;
              return (
                <div key={chip.label} className={`hero-float-chip chip-${chip.side}`}>
                  <span className="hfc-icon">
                    <Icon size={13} />
                  </span>
                  <span>{chip.label}</span>
                </div>
              );
            })}
          </div>

          <div className="hero-centered-copy">
            <div className="hero-entity-kicker">
              GOPOCKET INVEST TECH PRIVATE LIMITED · SEBI REG. INZ000049235 · ZAP.GOPOCKET.IN
            </div>
            <h1 className="hero-h1">
              Precision markets,
              <br />
              built without noise.
            </h1>
            <p className="hero-subtitle">
              A structured workspace for Indian equities, F&amp;O and MCX commodities. Combine
              multi-layout candlestick charts, unified watchlists and technical studies in a
              single high-clarity interface.
            </p>
            <div className="hero-cta-row">
              <a className="btn-orange btn-lg" href={TERMINAL_URL}>
                <span>Launch GoPocket</span>
                <span className="btn-arrow-box" aria-hidden="true">
                  <ArrowRight size={14} />
                </span>
              </a>
              <a className="btn-dark-pill btn-lg" href="#workspace">
                Explore Platform
              </a>
            </div>
          </div>

          {/* 3-Card Hero Dashboard Preview */}
          <InteractiveTerminal />
        </div>
      </section>

      {/* SECTION 4 — TRUST & MARKET SNAPSHOT MARQUEE */}
      <MarketTicker />

      {/* SECTION 5, 6, 7 — FEATURES HEADING + BENTO PRODUCT MODULES */}
      <WorkspaceMatrix terminalUrl={TERMINAL_URL} />

      {/* MARKET SEGMENTS (Dark Glass Restyle) */}
      <SegmentSwitchboard terminalUrl={TERMINAL_URL} />

      {/* INSTITUTIONAL FOUNDATION */}
      <section className="section company-section" id="company">
        <div className="section-shell">
          <Reveal direction="up" className="section-centered-head">
            <span className="eyebrow-tag">03 / INSTITUTIONAL FOUNDATION</span>
            <h2>
              Regulated infrastructure
              <br />
              beneath every order.
            </h2>
            <p>
              GoPocket Invest Tech Private Limited (formerly SKY Commodities India Private
              Limited) is a SEBI-registered stock broker and depository participant connecting
              investors and active traders to India&apos;s primary exchanges.
            </p>
          </Reveal>

          <div className="company-bento-grid">
            <Reveal direction="left">
              <article className="glass-card company-info-card" onMouseMove={handleCardGlow}>
                <span className="bento-num-tag">REGISTERED ENTITY &amp; CONTACT</span>
                <h3>GoPocket Invest Tech Private Limited</h3>
                <p className="cic-sub">Formerly SKY Commodities India Private Limited</p>

                <div className="cic-rows">
                  <div className="cic-item">
                    <span className="cic-icon">
                      <MapPin size={15} />
                    </span>
                    <div>
                      <strong>Registered Office</strong>
                      <span>
                        40-49, IG Towers, Devangapet 3rd Street, Flower Market, Coimbatore –
                        641 001, Tamil Nadu, India
                      </span>
                    </div>
                  </div>
                  <div className="cic-item">
                    <span className="cic-icon">
                      <Mail size={15} />
                    </span>
                    <div>
                      <strong>Dedicated Support &amp; Compliance</strong>
                      <span>
                        hello@gopocket.in · compliance@gopocket.in · dp@gopocket.in
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>

            <Reveal direction="right" delay={80}>
              <article className="glass-card company-ledger-card" onMouseMove={handleCardGlow}>
                <div className="clc-head">
                  <span>EXCHANGE &amp; REGULATORY REGISTRY</span>
                  <span className="clc-verified">
                    <Check size={12} /> VERIFIED DISCLOSURES
                  </span>
                </div>

                <div className="clc-rows">
                  {CREDENTIALS.map((row) => (
                    <div className="clc-row" key={row.label}>
                      <span>{row.label}</span>
                      <strong>{row.value}</strong>
                    </div>
                  ))}
                </div>

                <div className="clc-foot">
                  Investments in securities market are subject to market risks; read all
                  related documents carefully before investing.
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* HOW TO GET STARTED */}
      <section className="section onboarding-section" id="get-started">
        <div className="section-shell">
          <Reveal direction="up" className="section-centered-head">
            <span className="eyebrow-tag">04 / HOW TO GET STARTED</span>
            <h2>
              From landing page to
              <br />
              active workspace in three steps.
            </h2>
            <p>
              Select a step to inspect how GoPocket transitions you securely into your
              trading terminal.
            </p>
          </Reveal>

          <div className="onboarding-bento">
            <Reveal direction="left" className="onboarding-list">
              {ONBOARDING_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isActive = activeStep === idx;
                return (
                  <button
                    key={step.index}
                    type="button"
                    className={`glass-card onboard-step-card ${isActive ? "active" : ""}`}
                    onClick={() => setActiveStep(idx)}
                    onMouseMove={handleCardGlow}
                    aria-pressed={isActive}
                  >
                    <span className="osc-num">{step.index}</span>
                    <div className="osc-body">
                      <div className="osc-title">
                        <h3>{step.title}</h3>
                        <Icon size={16} />
                      </div>
                      <p>{step.summary}</p>
                    </div>
                  </button>
                );
              })}
            </Reveal>

            <Reveal direction="right" delay={80}>
              <article
                className="glass-card onboard-preview-card"
                key={currentStep.index}
                onMouseMove={handleCardGlow}
              >
                <div className="opc-head">
                  <span>
                    STEP {currentStep.index} · {currentStep.previewTag}
                  </span>
                  <Lock size={13} />
                </div>

                <div className="opc-body">
                  <span className="bento-num-tag">STAGE {currentStep.index}</span>
                  <h4>{currentStep.previewTitle}</h4>

                  <div className="opc-rows">
                    {currentStep.previewRows.map((item) => (
                      <div className="opc-row" key={item.k}>
                        <span>{item.k}</span>
                        <strong>{item.v}</strong>
                      </div>
                    ))}
                  </div>

                  <a href={TERMINAL_URL} className="btn-orange">
                    <span>Continue to GoPocket Terminal</span>
                    <span className="btn-arrow-box" aria-hidden="true">
                      <ArrowRight size={13} />
                    </span>
                  </a>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section className="section faq-section" id="faq">
        <div className="section-shell">
          <Reveal direction="up" className="section-centered-head">
            <span className="eyebrow-tag">05 / FREQUENTLY ASKED</span>
            <h2>Clarity before you trade.</h2>
            <p>
              Answers regarding terminal access, exchange memberships, authentication and
              illustrative preview data.
            </p>
          </Reveal>

          <Reveal direction="up" delay={70} className="faq-stack">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <article
                  className={`glass-card faq-glass-row ${isOpen ? "active" : ""}`}
                  key={faq.q}
                >
                  <button
                    type="button"
                    className="faq-row-trigger"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                  >
                    <span className="faq-idx">0{idx + 1}</span>
                    <span className="faq-q-text">{faq.q}</span>
                    <span className="faq-plus-icon" aria-hidden="true">
                      {isOpen ? <Minus size={15} /> : <Plus size={15} />}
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

            <div className="faq-bottom-cta">
              <a className="btn-dark-pill btn-lg" href={TERMINAL_URL}>
                Open Terminal Login <ArrowUpRight size={15} />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FINAL CTA BANNER WITH EMBER SWIRL */}
      <section className="final-cta-section">
        <div className="section-shell">
          <Reveal direction="scale">
            <div className="glass-card final-cta-card" onMouseMove={handleCardGlow}>
              <div className="cta-swirl-bg" aria-hidden="true" />
              <div className="final-cta-inner">
                <span className="eyebrow-tag">06 / TERMINAL ACCESS</span>
                <h2>
                  Step into a sharper,
                  <br />
                  structured market workspace.
                </h2>
                <p>
                  Continue to zap.gopocket.in with your existing GoPocket account credentials
                  to access live markets, charts and order execution.
                </p>
                <div className="final-cta-actions">
                  <a className="btn-orange btn-lg" href={TERMINAL_URL}>
                    <span>Launch Terminal</span>
                    <span className="btn-arrow-box" aria-hidden="true">
                      <ArrowRight size={14} />
                    </span>
                  </a>
                  <a className="btn-dark-pill btn-lg" href={TERMINAL_URL}>
                    Login to Account
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* MINIMAL DARK FOOTER */}
      <footer className="site-footer">
        <div className="section-shell">
          <div className="footer-top-grid">
            <div className="footer-brand-col">
              <a className="brand" href="#home" aria-label="GoPocket home">
                <GoPocketLogo variant="dark" className="footer-svg-logo" />
              </a>
              <p>
                Investing and trading made simple, disciplined and accessible across NSE,
                BSE and MCX.
              </p>
              <address className="footer-address">
                GoPocket Invest Tech Private Limited · 40-49, IG Towers, Devangapet 3rd
                Street, Flower Market, Coimbatore – 641 001, Tamil Nadu, India.
              </address>
            </div>

            <div className="footer-nav-cols">
              <div>
                <strong>Navigation</strong>
                <a href="#workspace">Workspace</a>
                <a href="#segments">Segments</a>
                <a href="#company">Company</a>
                <a href="#get-started">Get Started</a>
                <a href="#faq">FAQ</a>
              </div>
              <div>
                <strong>Product</strong>
                <a href="#workspace">Multi-Layout Charts</a>
                <a href="#workspace">Market Watchlist</a>
                <a href="#workspace">Technical Analysis</a>
                <a href={TERMINAL_URL}>Launch Terminal</a>
                <a href={TERMINAL_URL}>Login</a>
              </div>
              <div>
                <strong>Contact &amp; Social</strong>
                <a href="mailto:hello@gopocket.in">hello@gopocket.in</a>
                <a href="mailto:compliance@gopocket.in">compliance@gopocket.in</a>
                <a href="mailto:dp@gopocket.in">dp@gopocket.in</a>
                <a
                  href="https://www.instagram.com/gopocket_official/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Instagram
                </a>
                <a href="https://x.com/GoPocket_offl" target="_blank" rel="noreferrer">
                  X (Twitter)
                </a>
                <a
                  href="https://www.youtube.com/channel/UCe1lyV5JAWvPUkLcXVWYoQQ"
                  target="_blank"
                  rel="noreferrer"
                >
                  YouTube
                </a>
                <a
                  href="https://www.facebook.com/Gopocketoffical/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Facebook
                </a>
              </div>
            </div>
          </div>

          <div className="footer-regulatory">
            GoPocket Invest Tech Private Limited (formerly SKY Commodities India Private
            Limited) — SEBI Registration No. INZ000049235 · NSE Member Code 90221 · BSE
            Clearing Code 6745 · MCX Membership No. 46365 · ARN 136818 · CDSL Depository
            service via GoPocket Invest Tech Private Limited (SEBI Reg. No. INDP5882021).
            Investments in securities market are subject to market risks; read all the
            related documents carefully before investing.
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} GoPocket Invest Tech Private Limited. All rights
              reserved.
            </span>
            <span>Market values shown on this page are illustrative DEMO data, not live quotes.</span>
            <span>
              GoPocket | Zap Charts™ © 2025{" "}
              <a href="https://www.gopocket.in/" target="_blank" rel="noreferrer">
                TradingView, Inc.
              </a>
            </span>
          </div>
        </div>
      </footer>
    </main>
  );
}
