import * as React from 'react';
import { AlertTriangle, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
  showDetails: boolean;
}

export default class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    showDetails: false
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error caught by ErrorBoundary:", error, errorInfo);
    (this as any).setState({ errorInfo });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private toggleDetails = () => {
    (this as any).setState((prevState: State) => ({ showDetails: !prevState.showDetails }));
  };

  public render() {
    const currentState = (this as any).state as State;
    if (currentState.hasError) {
      return (
        <div className="min-h-screen bg-background text-text-main flex items-center justify-center p-6 font-sans select-none">
          <div className="max-w-xl w-full bg-card rounded-[28px] p-8 border border-neutral-800/15 shadow-xl space-y-6 animate-in fade-in duration-500">
            {/* Header/Icon Section */}
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="p-4 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center shrink-0">
                <AlertTriangle size={36} className="animate-bounce" />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-black text-text-main tracking-tight">
                  Oops! Something went wrong
                </h1>
                <p className="text-sm text-text-sub max-w-md mx-auto">
                  A critical runtime error has occurred in the application context. We apologize for the inconvenience.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                onClick={this.handleReload}
                className="w-full sm:w-auto p-3 px-6 bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-95 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.98] shadow-lg shadow-indigo-500/15"
              >
                <RefreshCw size={14} />
                Reload Application
              </button>

              <button
                onClick={this.toggleDetails}
                className="w-full sm:w-auto p-3 px-6 bg-soft-gray hover:bg-neutral-800/20 text-text-sub text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition"
              >
                {currentState.showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                {currentState.showDetails ? "Hide Technical Details" : "Show Technical Details"}
              </button>
            </div>

            {/* Technical Details Error Panel */}
            {currentState.showDetails && (
              <div className="bg-neutral-900/50 rounded-2xl p-4 border border-neutral-800/10 overflow-hidden space-y-2 max-h-64 overflow-y-auto">
                <p className="text-xs font-bold text-rose-400 font-mono">
                  {currentState.error && currentState.error.toString()}
                </p>
                {currentState.errorInfo && (
                  <pre className="text-[10px] text-text-sub font-mono leading-relaxed whitespace-pre-wrap">
                    {currentState.errorInfo.componentStack}
                  </pre>
                )}
              </div>
            )}

            {/* Support Message */}
            <div className="text-center">
              <p className="text-[11px] text-text-sub">
                If the problem persists, please clear your browser cache or contact technical support.
              </p>
            </div>
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}
