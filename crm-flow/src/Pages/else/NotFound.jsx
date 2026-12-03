import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Home } from "lucide-react";
import "../../styles/Notfound.css";
import notfound from "./notfound.svg";

export default function NotFound() {
  return (
    <div className="notfound-page">
      <div className="notfound-container">

        <div className="notfound-illustration">
          <img src={notfound} alt="Page not found" />
        </div>

        <span className="notfound-badge">
          404 Error
        </span>

        <h1 className="notfound-title">
          Page Not Found
        </h1>

        <p className="notfound-description">
          The page you're looking for doesn't exist or may have
          been moved. Let's get you back to where you need to be.
        </p>

        <div className="notfound-actions">

          <button
            type="button"
            onClick={() => window.history.back()}
            className="notfound-btn notfound-btn-back"
          >
            <ArrowLeft />
            Go Back
          </button>

          <Link
            to="/dashboard"
            className="notfound-btn notfound-btn-dashboard"
          >
            <Home />
            Back to Dashboard
          </Link>

        </div>

        <p className="notfound-footer">
          Sync CRM
        </p>

      </div>
    </div>
  );
}