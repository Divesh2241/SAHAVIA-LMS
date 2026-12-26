import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; scope?: string },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    // Surface cleanly in console for DevOps monitoring (Sentry/LogRocket hook point)
    console.error(`[Sahavia ErrorBoundary${this.props.scope ? `:${this.props.scope}` : ''}]`, error);
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  handleHardReset = () => {
    try {
      localStorage.removeItem('sahavia_tms_bs_academy_v1');
      localStorage.removeItem('sahavia_tms_bs_academy_v2');
      localStorage.removeItem('bs_academy_campus_os_v1');
    } catch {
      // Ignore storage access errors
    }
    window.location.href = '/login';
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-[320px] w-full flex items-center justify-center p-6 bg-background text-foreground">
        <div className="w-full max-w-md rounded-[4px] border border-border bg-surface p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-oxide">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <h2 className="font-display text-lg font-semibold text-foreground">Something went wrong</h2>
          </div>
          <p className="text-[13px] text-muted-foreground leading-relaxed">
            This screen hit a temporary error. Reload the view or reset local demo data to continue.
          </p>
          <div className="rounded-[3px] bg-surface-muted border border-border px-3 py-2 text-[11.5px] font-mono text-muted-foreground break-words">
            {this.state.message}
          </div>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              onClick={this.handleRetry}
              className="h-9 px-4 rounded-[3px] bg-copper hover:bg-copper-600 text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retry View
            </button>
            <button
              onClick={this.handleHardReset}
              className="h-9 px-4 rounded-[3px] border border-border bg-surface hover:bg-surface-muted text-foreground text-[13px] font-medium transition-colors"
            >
              Reset Demo Cache
            </button>
          </div>
        </div>
      </div>
    );
  }
}
