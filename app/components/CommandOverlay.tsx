"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  Building2,
  ChartCandlestick,
  Command,
  Compass,
  HelpCircle,
  Layers,
  Search,
  Sparkles,
  X
} from "lucide-react";
import { GoPocketLogo } from "./GoPocketLogo";

interface CommandOverlayProps {
  open: boolean;
  onClose: () => void;
  terminalUrl: string;
}

const COMMAND_ITEMS = [
  {
    id: "terminal",
    label: "Interactive Terminal Stage",
    hint: "Hero workspace preview",
    href: "#terminal-stage",
    icon: ChartCandlestick
  },
  {
    id: "workspace",
    label: "Workspace Layer Matrix",
    hint: "Charts, watchlists & indicators",
    href: "#workspace",
    icon: Layers
  },
  {
    id: "segments",
    label: "Market Segments Switchboard",
    hint: "Equity, F&O, MCX & Mutual Funds",
    href: "#segments",
    icon: BarChart3
  },
  {
    id: "about",
    label: "Company & SEBI Credentials",
    hint: "GoPocket Invest Tech Pvt. Ltd.",
    href: "#about",
    icon: Building2
  },
  {
    id: "onboarding",
    label: "3-Step Onboarding Rail",
    hint: "How to get started",
    href: "#onboarding",
    icon: Compass
  },
  {
    id: "faq",
    label: "Frequently Asked Questions",
    hint: "Account & platform details",
    href: "#faq",
    icon: HelpCircle
  }
];

/**
 * Translucent glassmorphic Command Palette overlay (triggered by Ctrl/Cmd+K or header button).
 */
export function CommandOverlay({ open, onClose, terminalUrl }: CommandOverlayProps) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = COMMAND_ITEMS.filter(
    (item) =>
      item.label.toLowerCase().includes(query.toLowerCase()) ||
      item.hint.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="GoPocket Quick Command Overlay"
      onClick={onClose}
    >
      <div className="cmd-panel" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-top">
          <div className="cmd-search-wrap">
            <Search size={16} className="cmd-search-icon" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump to workspace module, segment or credential..."
              aria-label="Filter sections"
            />
          </div>
          <button
            type="button"
            className="cmd-close"
            onClick={onClose}
            aria-label="Close command overlay"
          >
            <X size={16} />
          </button>
        </div>

        <div className="cmd-body">
          <div className="cmd-group-label">WORKSPACE NAVIGATION</div>
          <div className="cmd-list">
            {filtered.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className="cmd-item"
                  onClick={onClose}
                >
                  <span className="cmd-item-icon">
                    <Icon size={16} />
                  </span>
                  <span className="cmd-item-text">
                    <strong>{item.label}</strong>
                    <small>{item.hint}</small>
                  </span>
                  <span className="cmd-item-jump">Jump →</span>
                </a>
              );
            })}
            {filtered.length === 0 && (
              <div className="cmd-empty">No matching sections for &ldquo;{query}&rdquo;</div>
            )}
          </div>

          <div className="cmd-group-label">DIRECT ACCESS</div>
          <a href={terminalUrl} className="cmd-launch-card">
            <div className="cmd-launch-left">
              <GoPocketLogo variant="dark" className="cmd-logo" />
              <div>
                <strong>Launch GoPocket Terminal</strong>
                <small>Continue to zap.gopocket.in/login</small>
              </div>
            </div>
            <span className="cmd-launch-pill">
              <Sparkles size={13} /> Open <ArrowUpRight size={14} />
            </span>
          </a>
        </div>

        <div className="cmd-footer">
          <span>
            <Command size={12} /> + K to toggle
          </span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
