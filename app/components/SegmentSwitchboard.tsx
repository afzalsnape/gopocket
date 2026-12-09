"use client";

import { useState } from "react";
import { Reveal } from "./Reveal";
import {
  MarketSegmentDashboard,
  MarketSegmentTabs,
  type MarketSegmentId
} from "./MarketSegmentDashboards";

interface SegmentSwitchboardProps {
  terminalUrl: string;
}

/**
 * Dark-glass segment explorer wrapping dedicated Equity, F&O, and Commodities dashboards.
 */
export function SegmentSwitchboard({ terminalUrl }: SegmentSwitchboardProps) {
  const [activeId, setActiveId] = useState<MarketSegmentId>("equity");

  return (
    <section className="section segments-dark-section" id="segments">
      <div className="section-shell">
        <Reveal direction="up" className="section-centered-head">
          <span className="eyebrow-tag">02 / MARKET SEGMENTS</span>
          <h2>
            One workspace across
            <br />
            every asset class.
          </h2>
          <p>
            Switch between Equity, Futures &amp; Options, and MCX Commodities to inspect
            dedicated depth, option chains and contract views.
          </p>
        </Reveal>

        <Reveal direction="up" delay={80} className="glass-card segments-frame">
          <MarketSegmentTabs activeId={activeId} onChange={setActiveId} />
          <div className="market-segment-content">
            <MarketSegmentDashboard activeId={activeId} terminalUrl={terminalUrl} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
