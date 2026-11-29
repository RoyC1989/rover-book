import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router';
import { StatusMessage } from './StatusMessage';

interface ErrorBoundaryProps {
  children: ReactNode;
  /** When this changes (say, the page's path), a caught error is cleared and the children render again. */
  resetKey?: string;
}

interface ErrorBoundaryState {
  failed: boolean;
  resetKey?: string;
}

/**
 * Catches an unexpected rendering bug so the page shows a way out instead of going blank. Failed
 * NASA requests are not errors here: the galleries handle those themselves. React only offers
 * error boundaries as class components.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false, resetKey: this.props.resetKey };

  static getDerivedStateFromError(): Partial<ErrorBoundaryState> {
    return { failed: true };
  }

  static getDerivedStateFromProps(
    props: ErrorBoundaryProps,
    state: ErrorBoundaryState,
  ): Partial<ErrorBoundaryState> | null {
    return props.resetKey === state.resetKey ? null : { failed: false, resetKey: props.resetKey };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('RoverBook crashed while rendering', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <StatusMessage
        title="Something went wrong on this page."
        detail="Reloading usually fixes it."
        onRetry={() => window.location.reload()}
        actions={
          <Link to="/" className="button">
            Back to the rovers
          </Link>
        }
      />
    );
  }
}
