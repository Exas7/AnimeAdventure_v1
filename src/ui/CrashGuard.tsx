import { Component, type ReactNode } from 'react';

interface CrashGuardProps {
  /** What to show instead of a blank window. */
  fallback(error: unknown): ReactNode;
  /** When it changes, the children are drawn again: the next update may be fine. */
  resetKey?: unknown;
  children: ReactNode;
}

interface CrashGuardState {
  crashed: boolean;
  error: unknown;
}

/**
 * A net under a window (spec 097, 2.2): without it, an error while drawing
 * leaves the page blank. Only a class can catch it in React, which also
 * reports the error in the console.
 */
export class CrashGuard extends Component<CrashGuardProps, CrashGuardState> {
  override state: CrashGuardState = { crashed: false, error: null };

  static getDerivedStateFromError(error: unknown): CrashGuardState {
    return { crashed: true, error };
  }

  override componentDidUpdate(previous: CrashGuardProps) {
    if (this.state.crashed && previous.resetKey !== this.props.resetKey) {
      this.setState({ crashed: false, error: null });
    }
  }

  override render() {
    return this.state.crashed ? this.props.fallback(this.state.error) : this.props.children;
  }
}
