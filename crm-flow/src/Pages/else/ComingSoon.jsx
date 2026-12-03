import React from "react";
import "../../styles/theme.css";
import "../../styles/dashboard.css";
import { Hammer } from "lucide-react";

export default function ComingSoon({ title }) {
  return (
    <div>
      <div className="dash-header-row">
        <div>
          <h1 className="dash-heading">{title}</h1>
          <p className="dash-subheading">This section isn't built out yet.</p>
        </div>
      </div>

      <div className="dash-coming-soon">
        <span className="dash-coming-soon-icon"><Hammer /></span>
        <h2 className="dash-coming-soon-title">{title} is coming soon</h2>
        <p className="dash-coming-soon-text">
          This is a placeholder screen so the sidebar link works — swap it out once this section is ready.
        </p>
      </div>
    </div>
  );
}