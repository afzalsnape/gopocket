"use client";

import { useCallback, type MouseEvent } from "react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  ChartCandlestick,
  MousePointer2,
  ShieldCheck,
  Wallet
} from "lucide-react";
import { Reveal } from "./Reveal";

interface SpotlightGridProps {
  terminalUrl: string;
}

const FEATURES = [
  {
    icon: ChartCandlestick,
    tag: "CHARTS",
    title: "Trade from Chart",
    text: "Analyze price action with multi-panel charts, indicators and crisp candlestick tools in one focused layout.",
    tint: "lavender"
  },
  {
    icon: Activity,
    tag: "WATCHLIST",
    title: "Predefined Watchlists",
    text: "Keep selected indices, equities and market segments organized in one fast, scannable watchlist rail.",
    tint: "mint"
  },
  {
    icon: BarChart3,
    tag: "SCALPER",
    title: "Built-in Scalper & Views",
    text: "Switch cleanly between NSE, BSE and MCX segments and view multiple chart timeframes side by side.",
    tint: "sky"
  },
  {
    icon: MousePointer2,
    tag: "TOOLKIT",
    title: "Strategy & Indicators",
    text: "Access technical indicators, drawing tools and multi-timeframe analysis controls right inside your terminal.",
    tint: "amber"
  },
  {
    icon: Wallet,
    tag: "EXECUTION",
    title: "Quick Order Entry",
    text: "Bring workspace balances, positions and quick trading controls together into a unified interface.",
    tint: "lavender"
  },
  {
    icon: ShieldCheck,
    tag: "SECURITY",
    title: "Safe & Secure Access",
    text: "Continue directly to the official GoPocket Terminal login protected by your existing authentication flow.",
    tint: "mint"
  }
];

/**
 * Pastel-tinted Bento Grid inspired by gopocket.in's signature card palette
 * paired with cursor-tracking radial spotlight illumination.
 */
export function SpotlightGrid({ terminalUrl }: SpotlightGridProps) {
  const handleMouseMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const cards = e.currentTarget.querySelectorAll<HTMLElement>(".feature-card");
    for (const card of cards) {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    }
  }, []);

  return (
    <div className="feature-grid" onMouseMove={handleMouseMove}>
      {FEATURES.map((feature, index) => {
        const Icon = feature.icon;
        return (
          <Reveal key={feature.title} delay={index * 65} direction="up">
            <article className={`feature-card tint-${feature.tint}`}>
              <div className="feature-spotlight" aria-hidden="true" />
              <div className="feature-card-inner">
                <div className="feature-top">
                  <div className="feature-icon">
                    <Icon size={21} strokeWidth={1.9} />
                  </div>
                  <div className="feature-meta">
                    <span className="feature-tag">{feature.tag}</span>
                    <span className="feature-number">0{index + 1}</span>
                  </div>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
                <div className="feature-footer">
                  <a
                    href={terminalUrl}
                    className="feature-cta"
                    aria-label={`Explore ${feature.title}`}
                  >
                    <span>Explore in terminal</span>
                    <span className="feature-arrow">
                      <ArrowUpRight size={15} />
                    </span>
                  </a>
                </div>
              </div>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
