import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('FarmTwin ErrorBoundary caught:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.hash = '#/dashboard';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            background: 'var(--color-bg)'
          }}
        >
          <div className="card" style={{ maxWidth: 520, textAlign: 'center' }}>
            <div className="empty-icon" style={{ background: 'var(--risk-high-bg)', color: 'var(--risk-high-text)' }}>
              <AlertTriangle size={30} />
            </div>
            <h2>Something went wrong</h2>
            <p style={{ color: 'var(--color-text-muted)', marginTop: 10, marginBottom: 20 }}>
              FarmTwin hit an unexpected rendering error. Your saved farms and simulation history in browser storage are safe.
            </p>
            {this.state.error?.message && (
              <div
                style={{
                  background: 'var(--color-surface-muted)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: '0.8rem',
                  color: 'var(--color-text-secondary)',
                  marginBottom: 18,
                  wordBreak: 'break-word'
                }}
              >
                {this.state.error.message}
              </div>
            )}
            <button type="button" className="btn btn-primary" onClick={this.handleReload}>
              <RefreshCw size={16} />
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
