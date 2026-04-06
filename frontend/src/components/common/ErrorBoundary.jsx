import React from 'react';
import { AlertOctagon, RefreshCw, Home } from 'lucide-react';
import Button from '../ui/Button';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('UI error boundary:', error, errorInfo);
    this.setState({ errorInfo });
    
    // Report to error tracking service if available
    if (window.reportError) {
      window.reportError(error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      const { fallback: FallbackComponent } = this.props;
      
      // Use custom fallback if provided
      if (FallbackComponent) {
        return (
          <FallbackComponent 
            error={this.state.error} 
            resetError={this.handleReset} 
          />
        );
      }

      const isDev = import.meta.env?.DEV || process.env.NODE_ENV === 'development';

      return (
        <div className="min-h-[400px] flex items-center justify-center p-6 animate-fade-in">
          <div className="max-w-lg w-full text-center">
            {/* Error icon */}
            <div className="mx-auto mb-6 h-16 w-16 rounded-full bg-red-500/15 text-red-400 flex items-center justify-center">
              <AlertOctagon size={32} />
            </div>
            
            {/* Error message */}
            <h2 className="text-xl font-semibold text-white mb-2">
              Something went wrong
            </h2>
            <p className="text-gray-400 mb-6">
              An unexpected error occurred. We apologize for the inconvenience.
            </p>
            
            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button onClick={this.handleReset} variant="primary">
                <RefreshCw size={16} className="mr-2" />
                Try again
              </Button>
              <Button onClick={this.handleGoHome} variant="secondary">
                <Home size={16} className="mr-2" />
                Go to home
              </Button>
            </div>
            
            {/* Dev mode error details */}
            {isDev && this.state.error && (
              <div className="mt-8 text-left">
                <details className="group">
                  <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-300 transition">
                    View error details (dev only)
                  </summary>
                  <div className="mt-3 p-4 rounded-lg bg-gray-900 border border-gray-800 overflow-auto max-h-64">
                    <p className="text-red-400 font-mono text-sm mb-2">
                      {this.state.error?.toString()}
                    </p>
                    {this.state.errorInfo?.componentStack && (
                      <pre className="text-xs text-gray-500 whitespace-pre-wrap">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    )}
                  </div>
                </details>
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
