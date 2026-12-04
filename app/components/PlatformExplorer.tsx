"use client";

import { useState } from "react";
import { ArrowUpRight, ChartCandlestick, Check, Layers, SlidersHorizontal, Activity } from "lucide-react";
import { Reveal } from "./Reveal";

interface PlatformExplorerProps {
  terminalUrl: string;
}

const HOTSPOTS = [
  {
    id: "watchlist",
    icon: Activity,
    title: "Unified Market Watchlist",
    subtitle: "Indices, equities & volatility",
    description:
      "Track NIFTY, BANKNIFTY, SENSEX, NIFTYIT and your preferred symbols in a clean, scannable left-rail watchlist.",
    badge: "WATCHLIST PANEL",
    box: { top: "24%", left: "3%", width: "22%", height: "62%" }
  },
  {
    id: "charts",
    icon: ChartCandlestick,
    title: "Side-by-Side Dual Charts",
    subtitle: "Compare timeframes simultaneously",
    description:
      "Monitor multiple chart panels side-by-side with crisp candlesticks, synchronized crosshair readouts and clean price scales.",
    badge: "DUAL-CHART VIEW",
    box: { top: "24%", left: "26%", width: "71%", height: "62%" }
  },
  {
    id: "indicators",
    icon: SlidersHorizontal,
    title: "Indicators & Drawing Tools",
    subtitle: "Timeframes, tools & replay",
    description:
      "Switch timeframes from 1m to multi-year views, attach technical indicators and analyze setups without clutter.",
    badge: "TOOLS & TIMEFRAMES",
    box: { top: "17%", left: "2%", width: "95%", height: "10%" }
  },
  {
    id: "segments",
    icon: Layers,
    title: "Multi-Segment Navigation",
    subtitle: "NSE · BSE · MCX ready",
    description:
      "Move fluidly across market segments and account controls directly from the top terminal workspace bar.",
    badge: "SEGMENT SWITCHER",
    box: { top: "6%", left: "2%", width: "95%", height: "11%" }
  }
];

/**
 * Dark-mode interactive platform explorer with clickable hotspot focus frames.
 */
export function PlatformExplorer({ terminalUrl }: PlatformExplorerProps) {
  const [activeId, setActiveId] = useState<string>("charts");
  const activeHotspot = HOTSPOTS.find((h) => h.id === activeId) ?? HOTSPOTS[1];

  return (
    <section className="section platform-section">
      <div className="platform-bg-grid" aria-hidden="true" />
      <div className="section-shell platform-grid">
        <Reveal direction="left" className="platform-copy">
          <div className="eyebrow">
            <span className="eyebrow-icon">
              <ChartCandlestick size={13} />
            </span>{" "}
            THE TERMINAL
          </div>
          <h2>
            A clearer view
            <br />
            of your <span>market workspace.</span>
          </h2>
          <p>
            Select any workspace module below to inspect how GoPocket organizes
            watchlists, multi-panel charts and essential controls in one interface.
          </p>

          <div className="explorer-tabs" role="tablist" aria-label="Terminal capabilities">
            {HOTSPOTS.map((spot) => {
              const Icon = spot.icon;
              const isActive = spot.id === activeId;
              return (
                <button
                  key={spot.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`explorer-tab ${isActive ? "active" : ""}`}
                  onClick={() => setActiveId(spot.id)}
                  onMouseEnter={() => setActiveId(spot.id)}
                >
                  <span className="explorer-tab-icon">
                    <Icon size={17} />
                  </span>
                  <span className="explorer-tab-text">
                    <strong>{spot.title}</strong>
                    <small>{spot.subtitle}</small>
                  </span>
                </button>
              );
            })}
          </div>

          <ul className="check-list">
            <li>
              <Check size={16} /> Market watchlist and instrument views
            </li>
            <li>
              <Check size={16} /> Side-by-side chart workspace
            </li>
            <li>
              <Check size={16} /> Existing GoPocket account access
            </li>
          </ul>

          <a className="button button-primary button-large shimmer-btn" href={terminalUrl}>
            Explore the Terminal <ArrowUpRight size={18} />
          </a>
        </Reveal>

        <Reveal direction="right" delay={120} className="platform-image-wrap">
          <div className="platform-image-accent" />
          <div className="platform-showcase-frame">
            <div className="cropped-screenshot-wrap dark">
              <img
                src="/gopocket-terminal.webp"
                alt="GoPocket Terminal dashboard preview"
                className="cropped-terminal"
              />
              {/* Animated Focus Overlay */}
              <div
                className="hotspot-highlight"
                style={{
                  top: activeHotspot.box.top,
                  left: activeHotspot.box.left,
                  width: activeHotspot.box.width,
                  height: activeHotspot.box.height
                }}
              >
                <span className="hotspot-corner tl" />
                <span className="hotspot-corner tr" />
                <span className="hotspot-corner bl" />
                <span className="hotspot-corner br" />
              </div>
            </div>

            <div className="explorer-callout" key={activeHotspot.id}>
              <span className="callout-badge">{activeHotspot.badge}</span>
              <p>{activeHotspot.description}</p>
            </div>
          </div>

          <div className="image-tag">
            <span /> GOPOCKET WORKSPACE
          </div>
        </Reveal>
      </div>
    </section>
  );
}
