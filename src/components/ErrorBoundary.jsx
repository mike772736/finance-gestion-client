import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Keep a console trace for debugging in dev
    // eslint-disable-next-line no-console
    console.error("UI crashed:", error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    const message =
      (this.state.error && (this.state.error.message || String(this.state.error))) ||
      "Erreur inconnue";

    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          <h4 className="mb-2">Une erreur a cassé l’interface</h4>
          <div className="small mb-3" style={{ whiteSpace: "pre-wrap" }}>
            {message}
          </div>
          <button
            className="btn btn-sm btn-outline-danger"
            onClick={() => window.location.reload()}
          >
            Recharger
          </button>
        </div>
      </div>
    );
  }
}

