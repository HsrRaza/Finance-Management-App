import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-[300px] w-full flex flex-col items-center justify-center p-6 bg-negative-bg/50 rounded-lg border border-negative/25 text-center">
          <div className="h-11 w-11 rounded-md bg-negative-bg text-negative flex items-center justify-center mb-4 border border-negative/25">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold text-foreground">Something went wrong</h3>
          <p className="text-xs text-secondary-foreground max-w-md mt-1 mb-4">
            {this.state.error?.message || "An unexpected rendering error occurred."}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, error: undefined })}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md bg-foreground text-background hover:opacity-90 transition-opacity cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
