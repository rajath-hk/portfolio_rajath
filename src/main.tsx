import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

type ErrorBoundaryState = { hasError: boolean };

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Unhandled error in the portfolio:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "2rem", background: "#0B0B0D", color: "#F2F0EB", fontFamily: "system-ui, sans-serif" }}>
          <div style={{ maxWidth: 480 }}>
            <h1 style={{ fontSize: "1.75rem", marginBottom: "0.75rem" }}>This page failed to load</h1>
            <p style={{ color: "#A19E98", lineHeight: 1.6 }}>
              Reload the page to try again. You can also find my work at{" "}
              <a href="https://github.com/rajath-hk" style={{ color: "#D6D3CD" }}>
                github.com/rajath-hk
              </a>
              .
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
