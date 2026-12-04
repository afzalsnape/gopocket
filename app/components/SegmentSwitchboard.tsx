"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  CandlestickChart,
  Coins,
  Layers,
  PieChart,
  TrendingUp
} from "lucide-react";
import { Reveal } from "./Reveal";

interface SegmentSwitchboardProps {
  terminalUrl: string;
}

const SEGMENTS = [
  {
    id: "equity",
    label: "Equity",
    exchanges: "NSE · BSE",
    icon: TrendingUp,
    headline: "Direct Equity & Delivery Investing",
    summary:
      "Track listed companies across NSE and BSE with customizable watchlists, clean order entry and CDSL depository integration.",
    highlights: [
      "Cash & intraday market workflows",
      "Real-time watchlists & market depth",
      "Seamless CDSL demat holdings"
    ],
    curve: "M 10 120 C 55 110, 85 78, 125 84 C 165 90, 195 45, 240 40 C 285 35, 315 18, 350 12",
    metricLabel: "EXCHANGE ACCESS",
    metricValue: "NSE & BSE"
  },
  {
    id: "fno",
    label: "Futures & Options",
    exchanges: "NFO · BFO",
    icon: CandlestickChart,
    headline: "Precision F&O & Strategy Analytics",
    summary:
      "Navigate index and stock derivatives with side-by-side multi-timeframe charts, technical overlays and rapid execution controls.",
    highlights: [
      "Dual-chart timeframe synchronization",
      "Technical indicators & drawing suite",
      "Index & stock contract tracking"
    ],
    curve: "M 10 105 C 50 105, 85 105, 130 92 C 175 79, 210 38, 255 30 C 295 23, 325 22, 350 22",
    metricLabel: "CHART ENGINE",
    metricValue: "Multi-Panel"
  },
  {
    id: "commodities",
    label: "Commodities",
    exchanges: "MCX",
    icon: Coins,
    headline: "MCX Metals, Bullion & Energy",
    summary:
      "Built on GoPocket's deep commodities heritage (formerly SKY Commodities India Pvt. Ltd.), track MCX contracts effortlessly.",
    highlights: [
      "Gold, Silver, Crude & Natural Gas",
      "Dedicated MCX segment switching",
      "Unified margin & workspace view"
    ],
    curve: "M 10 112 C 65 96, 100 108, 150 74 C 195 43, 235 62, 280 34 C 312 16, 332 24, 350 16",
    metricLabel: "COMMODITY DESK",
    metricValue: "MCX Member"
  },
  {
    id: "wealth",
    label: "Mutual Funds & IPO",
    exchanges: "CDSL · ASBA",
    icon: PieChart,
    headline: "Long-Term Wealth & Primary Markets",
    summary:
      "Complement active trading with structured mutual fund allocations and paperless IPO participation from one GoPocket account.",
    highlights: [
      "Paperless e-KYC onboarding",
      "Portfolio diversification overview",
      "Primary market IPO readiness"
    ],
    curve: "M 10 124 C 70 118, 130 102, 185 84 C 240 65, 295 42, 350 18",
    metricLabel: "DEPOSITORY",
    metricValue: "CDSL Integrated"
  }
];

/**
 * Interactive Switchboard replacing static cards with a live-morphing visualization stage.
 */
export function SegmentSwitchboard({ terminalUrl }: SegmentSwitchboardProps) {
  const [activeId, setActiveId] = useState<string>("equity");
  const current = SEGMENTS.find((s) => s.id === activeId) ?? SEGMENTS[0];
  const ActiveIcon = current.icon;

  return (
    <section className="section segments-switch-section" id="segments">
      <div className="section-shell">
        <Reveal direction="up" className="switchboard-header">
          <div>
            <span className="eyebrow-chip">
              <Layers size={12} /> MARKET ARCHITECTURE
            </span>
            <h2>
              One terminal across <span>every market segment.</span>
            </h2>
          </div>
          <p>
            Switch between asset classes to see how GoPocket unifies NSE, BSE, MCX and
            CDSL workflows under a single login.
          </p>
        </Reveal>

        <Reveal direction="up" delay={100} className="switchboard-shell">
          {/* Selector Tabs Rail */}
          <div className="switchboard-tabs" role="tablist" aria-label="GoPocket market segments">
            {SEGMENTS.map((seg, idx) => {
              const Icon = seg.icon;
              const active = seg.id === activeId;
              return (
                <button
                  key={seg.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`switch-tab ${active ? "active" : ""}`}
                  onClick={() => setActiveId(seg.id)}
                >
                  <span className="switch-tab-num">0{idx + 1}</span>
                  <span className="switch-tab-icon">
                    <Icon size={18} />
                  </span>
                  <span className="switch-tab-meta">
                    <strong>{seg.label}</strong>
                    <small>{seg.exchanges}</small>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Morphing Detail + Curve Overlay Stage */}
          <div className="switchboard-stage" key={current.id}>
            <div className="switchboard-copy">
              <div className="stage-badge-row">
                <span className="stage-icon-pill">
                  <ActiveIcon size={16} />
                </span>
                <span className="stage-ex-pill">{current.exchanges}</span>
              </div>
              <h3>{current.headline}</h3>
              <p>{current.summary}</p>
              <ul className="stage-highlights">
                {current.highlights.map((h) => (
                  <li key={h}>
                    <span className="dot-bullet" />
                    {h}
                  </li>
                ))}
              </ul>
              <a href={terminalUrl} className="button button-primary shimmer-btn">
                Open {current.label} in Terminal <ArrowUpRight size={16} />
              </a>
            </div>

            <div className="switchboard-visual">
              <div className="visual-card-overlay">
                <div className="vco-top">
                  <span>ILLUSTRATIVE CURVE</span>
                  <strong>{current.metricValue}</strong>
                </div>
                <svg viewBox="0 0 360 140" className="switch-curve-svg" aria-hidden="true">
                  <defs>
                    <linearGradient id={`grad-${current.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#753ed7" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#753ed7" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {[30, 65, 100].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      x2="360"
                      y1={y}
                      y2={y}
                      stroke="rgba(255,255,255,0.07)"
                      strokeDasharray="3 3"
                    />
                  ))}
                  <path
                    d={`${current.curve} L 350 138 L 10 138 Z`}
                    fill={`url(#grad-${current.id})`}
                  />
                  <path
                    d={current.curve}
                    fill="none"
                    stroke="#ec9c39"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    className="switch-curve-path"
                  />
                </svg>
                <div className="vco-bottom">
                  <span>{current.metricLabel}</span>
                  <span>SEBI REG. INZ000049235</span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
