import React from "react";
import { Link } from "react-router-dom";
import "../../styles/theme.css";
import "../../styles/home.css";
import {
  Grid2x2,
  ArrowRight,
  ShieldCheck,
  Workflow,
  GitBranch,
  Sparkles,
  Rocket,
  Zap,
  CheckCircle,
  ChevronRight,
  Star,
  Users,
  Clock,
  BarChart3,
  Layers,
  Globe,
} from "lucide-react";

export default function Home() {
  return (
    <div className="home-shell">
      {/* ---------- NAVBAR ---------- */}
      <header className="home-navbar">
        <div className="home-navbar-inner">
          <Link to="/" className="home-brand">
            <div className="home-brand-icon">
              <Grid2x2 />
            </div>
            <span className="home-brand-name">Sync</span>
            <span className="home-brand-badge">Beta</span>
          </Link>

          <div className="home-nav-links">
            <a href="#features" className="home-nav-link">Features</a>
            <a href="#benefits" className="home-nav-link">Benefits</a>
            <a href="#testimonials" className="home-nav-link">Testimonials</a>
          </div>

          <div className="home-nav-actions">
            <Link to="/login" className="home-nav-login">
              Log in
            </Link>
            <Link to="/onboarding" className="home-btn-primary">
              Get Started <Rocket className="home-btn-icon" />
            </Link>
          </div>
        </div>
      </header>

      {/* ---------- HERO ---------- */}
      <main>
        <section className="home-hero">
          <div className="home-hero-badge">
            <Sparkles className="home-badge-icon" />
            <span>Built for multi-branch ServiceNow teams</span>
          </div>

          <h1 className="home-hero-title">
            Connect every branch to
            <span className="home-hero-highlight"> Sync</span>
            in one guided setup.
          </h1>

          <p className="home-hero-subtitle">
            Get access to a personalized sandbox environment, map your ServiceNow modules,
            and bring every branch online — no ticket needed.
          </p>

          <div className="home-hero-actions">
            <Link to="/onboarding" className="home-btn-primary home-btn-large">
              Start onboarding <ArrowRight className="home-btn-icon" />
            </Link>
            <Link to="/demo" className="home-btn-secondary">
              <Play className="home-btn-icon" /> Watch demo
            </Link>
          </div>

          <div className="home-hero-stats">
            <div className="home-stat">
              <span className="home-stat-number">10K+</span>
              <span className="home-stat-label">Branches connected</span>
            </div>
            <div className="home-stat-divider" />
            <div className="home-stat">
              <span className="home-stat-number">99.9%</span>
              <span className="home-stat-label">Uptime guaranteed</span>
            </div>
            <div className="home-stat-divider" />
            <div className="home-stat">
              <span className="home-stat-number">4.9★</span>
              <span className="home-stat-label">User rating</span>
            </div>
          </div>
        </section>

        {/* ---------- FEATURES ---------- */}
        <section id="features" className="home-features">
          <div className="home-section-header">
            <span className="home-section-badge">Features</span>
            <h2 className="home-section-title">
              Everything you need to <span className="home-highlight">succeed</span>
            </h2>
            <p className="home-section-subtitle">
              Powerful tools designed to streamline your ServiceNow multi-branch management
            </p>
          </div>

          <div className="home-features-grid">
            {[
              {
                icon: Workflow,
                title: "Module mapping",
                description: "ITSM, ITOM, HRSD, CSM, SPM, SAM, HAM and more, connected in minutes.",
                color: "#3b82f6",
                bgColor: "#eff6ff",
              },
              {
                icon: GitBranch,
                title: "Multi-branch ready",
                description: "Add as many branches as you run, each with its own contact and location.",
                color: "#8b5cf6",
                bgColor: "#f5f3ff",
              },
              {
                icon: ShieldCheck,
                title: "Sandbox first",
                description: "Explore safely before anything touches your live ServiceNow instance.",
                color: "#059669",
                bgColor: "#ecfdf5",
              },
              {
                icon: Layers,
                title: "Unified dashboard",
                description: "Monitor all your branches from a single, intuitive interface.",
                color: "#f59e0b",
                bgColor: "#fffbeb",
              },
              {
                icon: BarChart3,
                title: "Analytics & insights",
                description: "Get real-time data and actionable insights across your entire org.",
                color: "#ef4444",
                bgColor: "#fef2f2",
              },
              {
                icon: Globe,
                title: "Global scale",
                description: "Deploy across regions with localization and compliance built in.",
                color: "#06b6d4",
                bgColor: "#ecfeff",
              },
            ].map(({ icon: Icon, title, description, color, bgColor }) => (
              <div key={title} className="home-feature-card">
                <div className="home-feature-icon" style={{ background: bgColor, color: color }}>
                  <Icon />
                </div>
                <h3 className="home-feature-title">{title}</h3>
                <p className="home-feature-description">{description}</p>
                <Link to="/onboarding" className="home-feature-link">
                  Learn more <ChevronRight className="home-link-icon" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- BENEFITS ---------- */}
        <section id="benefits" className="home-benefits">
          <div className="home-section-header">
            <span className="home-section-badge">Benefits</span>
            <h2 className="home-section-title">
              Why teams <span className="home-highlight">love</span> Sync
            </h2>
            <p className="home-section-subtitle">
              Built by engineers for engineers — designed to make your work easier
            </p>
          </div>

          <div className="home-benefits-grid">
            <div className="home-benefit-card">
              <div className="home-benefit-icon">
                <Clock />
              </div>
              <h3 className="home-benefit-title">Save 80% time</h3>
              <p className="home-benefit-description">
                Reduce setup time from weeks to hours with our guided onboarding process.
              </p>
            </div>

            <div className="home-benefit-card">
              <div className="home-benefit-icon">
                <Users />
              </div>
              <h3 className="home-benefit-title">Team collaboration</h3>
              <p className="home-benefit-description">
                Invite your entire team, assign roles, and work together seamlessly.
              </p>
            </div>

            <div className="home-benefit-card">
              <div className="home-benefit-icon">
                <Zap />
              </div>
              <h3 className="home-benefit-title">Lightning fast</h3>
              <p className="home-benefit-description">
                Optimized workflows and instant sync across all your branches.
              </p>
            </div>

            <div className="home-benefit-card">
              <div className="home-benefit-icon">
                <ShieldCheck />
              </div>
              <h3 className="home-benefit-title">Enterprise security</h3>
              <p className="home-benefit-description">
                SOC 2 compliant with role-based access and audit logs built-in.
              </p>
            </div>
          </div>
        </section>

        {/* ---------- TESTIMONIALS ---------- */}
        <section id="testimonials" className="home-testimonials">
          <div className="home-section-header">
            <span className="home-section-badge">Testimonials</span>
            <h2 className="home-section-title">
              Trusted by <span className="home-highlight">thousands</span> of teams
            </h2>
            <p className="home-section-subtitle">
              See what our customers are saying about their experience with Sync
            </p>
          </div>

          <div className="home-testimonials-grid">
            {[
              {
                name: "Sarah Johnson",
                role: "VP of Engineering",
                company: "TechCorp Inc.",
                avatar: "SJ",
                quote:
                  "Sync has completely transformed how we manage our ServiceNow branches. It's intuitive, fast, and our team loves it.",
              },
              {
                name: "Michael Chen",
                role: "IT Operations Lead",
                company: "Global Systems",
                avatar: "MC",
                quote:
                  "The multi-branch support is incredible. We went from managing 5 branches to 50 in just 3 months.",
              },
              {
                name: "Emily Davis",
                role: "Product Manager",
                company: "CloudWorks",
                avatar: "ED",
                quote:
                  "Finally a tool that understands the complexity of enterprise ServiceNow environments. Highly recommended.",
              },
            ].map(({ name, role, company, avatar, quote }) => (
              <div key={name} className="home-testimonial-card">
                <div className="home-testimonial-stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="home-star" />
                  ))}
                </div>
                <p className="home-testimonial-quote">"{quote}"</p>
                <div className="home-testimonial-author">
                  <div className="home-testimonial-avatar">{avatar}</div>
                  <div>
                    <div className="home-testimonial-name">{name}</div>
                    <div className="home-testimonial-role">
                      {role} · {company}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- CTA ---------- */}
        <section className="home-cta">
          <div className="home-cta-content">
            <h2 className="home-cta-title">
              Ready to get started?
              <br />
              <span className="home-highlight">Join Sync today</span>
            </h2>
            <p className="home-cta-subtitle">
              Start your free trial and experience the future of ServiceNow branch management
            </p>
            <div className="home-cta-actions">
              <Link to="/onboarding" className="home-btn-primary home-btn-large">
                Start free trial <Rocket className="home-btn-icon" />
              </Link>
              <Link to="/demo" className="home-btn-secondary">
                Schedule a demo
              </Link>
            </div>
            <div className="home-cta-features">
              <span>
                <CheckCircle className="home-check-icon" /> No credit card required
              </span>
              <span>
                <CheckCircle className="home-check-icon" /> 14-day free trial
              </span>
              <span>
                <CheckCircle className="home-check-icon" /> Free onboarding support
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* ---------- FOOTER ---------- */}
      <footer className="home-footer">
        <div className="home-footer-inner">
          <div className="home-footer-brand">
            <div className="home-brand">
              <div className="home-brand-icon">
                <Grid2x2 />
              </div>
              <span className="home-brand-name">Sync</span>
            </div>
            <p className="home-footer-description">
              Modernizing ServiceNow branch management for enterprises worldwide.
            </p>
            <div className="home-footer-social">
              <a href="#" className="home-social-link">Twitter</a>
              <a href="#" className="home-social-link">LinkedIn</a>
              <a href="#" className="home-social-link">GitHub</a>
            </div>
          </div>

          <div className="home-footer-links">
            <div className="home-footer-column">
              <h4>Product</h4>
              <a href="#">Features</a>
              <a href="#">Pricing</a>
              <a href="#">Integrations</a>
              <a href="#">Changelog</a>
            </div>
            <div className="home-footer-column">
              <h4>Company</h4>
              <a href="#">About</a>
              <a href="#">Careers</a>
              <a href="#">Blog</a>
              <a href="#">Contact</a>
            </div>
            <div className="home-footer-column">
              <h4>Resources</h4>
              <a href="#">Documentation</a>
              <a href="#">API Reference</a>
              <a href="#">Community</a>
              <a href="#">Support</a>
            </div>
            <div className="home-footer-column">
              <h4>Legal</h4>
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Security</a>
              <a href="#">Cookies</a>
            </div>
          </div>
        </div>
        <div className="home-footer-bottom">
          <span>© 2024 Sync. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}

// Play icon component since we need it for the demo button
const Play = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);