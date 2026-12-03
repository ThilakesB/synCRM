import React from "react";
import { Link } from "react-router-dom";
import { Grid2x2, Building2, GitBranch, ShieldCheck, Lock, Globe, Users } from "lucide-react";

const NODES = [
  { Icon: Building2, x: 50, y: 14.3 },   // top
  { Icon: GitBranch, x: 81, y: 32 },     // upper right
  { Icon: ShieldCheck, x: 81, y: 68 },   // lower right
  { Icon: Lock, x: 50, y: 85.7 },        // bottom
  { Icon: Globe, x: 19, y: 68 },         // lower left
  { Icon: Users, x: 19, y: 32 },         // upper left
];
const HUB = { x: 50, y: 50 };

/**
 * title / text   — the copy under the dots, specific to whichever auth
 *                  step is being shown (log in / forgot password / reset).
 * activeDot       — 0, 1, or 2 — which of the 3 dots is lit, so the dots
 *                  double as a lightweight progress indicator across the
 *                  login → forgot password → reset password flow.
 */
export default function AuthVisual({ title, text, activeDot = 0 }) {
  return (
    <div className="lg-visual-side">
      <div className="lg-visual-dots-bg" />

      <Link to="/" className="lg-brand">
        <span className="lg-brand-mark"><Grid2x2 /></span>
        <span className="lg-brand-name">Sync</span>
      </Link>

      <div className="lg-visual">
        <svg viewBox="0 0 100 100" className="lg-visual-svg" preserveAspectRatio="none">
          {NODES.map((n, i) => (
            <line key={i} x1={HUB.x} y1={HUB.y} x2={n.x} y2={n.y} className="lg-visual-line" />
          ))}
        </svg>

        <div className="lg-hub" style={{ left: `${HUB.x}%`, top: `${HUB.y}%` }}>
          <span className="lg-hub-pulse" />
          <Grid2x2 />
        </div>

        {NODES.map(({ Icon, x, y }, i) => (
          <div
            key={i}
            className="lg-node"
            style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 100}ms` }}
          >
            <Icon />
          </div>
        ))}
      </div>

      <div className="lg-visual-footer">
        <div className="lg-dots">
          {[0, 1, 2].map((i) => (
            <span key={i} className={"lg-dot" + (i === activeDot ? " is-active" : "")} />
          ))}
        </div>
        <h2 className="lg-visual-title">{title}</h2>
        <p className="lg-visual-text">{text}</p>
      </div>
    </div>
  );
}