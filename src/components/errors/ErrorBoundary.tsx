import { Component, ErrorInfo, ReactNode } from "react";
import { RefreshCw } from "lucide-react";
import { MagneticButton } from "../ui/MagneticButton";
import { PaperSurface } from "../ui/PaperSurface";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * ErrorBoundary catches JavaScript errors anywhere in its child component tree,
 * logs the error, and displays a fallback UI so a single component crash doesn't
 * unmount the entire app.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[Fragpedia ErrorBoundary] Caught an error:", error, errorInfo.componentStack);
  }

  retry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      const fallback = this.props.fallback || (
        <PaperSurface className="p-8 sm:p-12 text-center max-w-md mx-auto animate-atelier-reveal">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
            <RefreshCw className="w-8 h-8 text-red-600" aria-hidden="true" />
          </div>
          <h2 className="font-display text-xl text-ink mb-2">Something went wrong</h2>
          <p className="text-ash-600 mb-6">
            {this.state.error?.message || "An unexpected error occurred."}
          </p>
          <MagneticButton variant="ghost" onClick={this.retry} className="w-full">
            Try Again
          </MagneticButton>
        </PaperSurface>
      );
      return <>{fallback}</>;
    }
    return this.props.children;
  }
}
