import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          height: '100vh', background: '#0a0a0f', color: '#ff0080', fontFamily: 'monospace', gap: 16,
        }}>
          <div style={{ fontSize: 48 }}>⚠️</div>
          <div style={{ fontSize: 14, color: '#00f0ff' }}>SYSTEM ERROR</div>
          <button
            onClick={() => this.setState({ hasError: false })}
            style={{
              background: 'transparent', border: '2px solid #bf00ff', color: '#bf00ff',
              padding: '8px 24px', fontFamily: 'monospace', cursor: 'pointer', fontSize: 12,
            }}
          >
            REBOOT
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
