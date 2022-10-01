// Error handling and monitoring utilities

export interface ErrorInfo {
  message: string;
  stack?: string;
  componentStack?: string;
  errorBoundary?: string;
  timestamp: number;
  userAgent: string;
  url: string;
  userId?: string;
  sessionId?: string;
}

export interface ErrorReport {
  id: string;
  type: 'error' | 'warning' | 'info';
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'javascript' | 'network' | 'validation' | 'smart-contract' | 'user-action';
  info: ErrorInfo;
  context?: Record<string, any>;
}

class ErrorHandler {
  private static instance: ErrorHandler;
  private errorQueue: ErrorReport[] = [];
  private maxQueueSize = 100;
  private sessionId: string;
  private userId?: string;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.setupGlobalErrorHandlers();
  }

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private setupGlobalErrorHandlers(): void {
    // Global JavaScript errors
    window.addEventListener('error', (event) => {
      this.handleError({
        message: event.message,
        stack: event.error?.stack,
        componentStack: undefined,
        errorBoundary: undefined,
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        userId: this.userId,
        sessionId: this.sessionId,
      }, 'javascript', 'high');
    });

    // Unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.handleError({
        message: event.reason?.message || 'Unhandled promise rejection',
        stack: event.reason?.stack,
        componentStack: undefined,
        errorBoundary: undefined,
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        userId: this.userId,
        sessionId: this.sessionId,
      }, 'javascript', 'high');
    });
  }

  setUserId(userId: string): void {
    this.userId = userId;
  }

  handleError(
    errorInfo: ErrorInfo,
    category: ErrorReport['category'] = 'javascript',
    severity: ErrorReport['severity'] = 'medium',
    context?: Record<string, any>
  ): void {
    const errorReport: ErrorReport = {
      id: this.generateErrorId(),
      type: 'error',
      severity,
      category,
      info: errorInfo,
      context,
    };

    this.addToQueue(errorReport);
    this.logError(errorReport);
  }

  handleWarning(
    message: string,
    category: ErrorReport['category'] = 'javascript',
    context?: Record<string, any>
  ): void {
    const errorReport: ErrorReport = {
      id: this.generateErrorId(),
      type: 'warning',
      severity: 'low',
      category,
      info: {
        message,
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        userId: this.userId,
        sessionId: this.sessionId,
      },
      context,
    };

    this.addToQueue(errorReport);
    this.logError(errorReport);
  }

  handleInfo(
    message: string,
    category: ErrorReport['category'] = 'user-action',
    context?: Record<string, any>
  ): void {
    const errorReport: ErrorReport = {
      id: this.generateErrorId(),
      type: 'info',
      severity: 'low',
      category,
      info: {
        message,
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        userId: this.userId,
        sessionId: this.sessionId,
      },
      context,
    };

    this.addToQueue(errorReport);
  }

  private generateErrorId(): string {
    return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private addToQueue(errorReport: ErrorReport): void {
    this.errorQueue.push(errorReport);
    
    // Remove oldest errors if queue is too large
    if (this.errorQueue.length > this.maxQueueSize) {
      this.errorQueue.shift();
    }
  }

  private logError(errorReport: ErrorReport): void {
    if (process.env.NODE_ENV === 'development') {
      console.group(`🚨 ${errorReport.type.toUpperCase()}: ${errorReport.severity}`);
      console.error('Message:', errorReport.info.message);
      console.error('Category:', errorReport.category);
      console.error('Stack:', errorReport.info.stack);
      console.error('Context:', errorReport.context);
      console.groupEnd();
    }

    // Send to external monitoring service in production
    if (process.env.NODE_ENV === 'production') {
      this.sendToMonitoringService(errorReport);
    }
  }

  private async sendToMonitoringService(errorReport: ErrorReport): Promise<void> {
    try {
      // In a real implementation, this would send to services like Sentry, LogRocket, etc.
      await fetch('/api/errors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(errorReport),
      });
    } catch (error) {
      console.error('Failed to send error to monitoring service:', error);
    }
  }

  getErrorQueue(): ErrorReport[] {
    return [...this.errorQueue];
  }

  clearErrorQueue(): void {
    this.errorQueue = [];
  }

  getErrorStats(): {
    total: number;
    byType: Record<string, number>;
    bySeverity: Record<string, number>;
    byCategory: Record<string, number>;
  } {
    const stats = {
      total: this.errorQueue.length,
      byType: {} as Record<string, number>,
      bySeverity: {} as Record<string, number>,
      byCategory: {} as Record<string, number>,
    };

    this.errorQueue.forEach((error) => {
      stats.byType[error.type] = (stats.byType[error.type] || 0) + 1;
      stats.bySeverity[error.severity] = (stats.bySeverity[error.severity] || 0) + 1;
      stats.byCategory[error.category] = (stats.byCategory[error.category] || 0) + 1;
    });

    return stats;
  }
}

// Smart contract error handling
export class SmartContractErrorHandler {
  static handleContractError(error: any): {
    userMessage: string;
    technicalMessage: string;
    shouldRetry: boolean;
  } {
    const errorMessage = error.message || error.toString();
    
    // Common contract errors
    if (errorMessage.includes('insufficient funds')) {
      return {
        userMessage: 'Insufficient funds for this transaction',
        technicalMessage: errorMessage,
        shouldRetry: false,
      };
    }
    
    if (errorMessage.includes('user rejected')) {
      return {
        userMessage: 'Transaction was rejected by user',
        technicalMessage: errorMessage,
        shouldRetry: false,
      };
    }
    
    if (errorMessage.includes('gas')) {
      return {
        userMessage: 'Transaction failed due to gas issues. Please try again.',
        technicalMessage: errorMessage,
        shouldRetry: true,
      };
    }
    
    if (errorMessage.includes('nonce')) {
      return {
        userMessage: 'Transaction failed due to nonce issues. Please try again.',
        technicalMessage: errorMessage,
        shouldRetry: true,
      };
    }
    
    if (errorMessage.includes('revert')) {
      return {
        userMessage: 'Transaction was reverted. Please check your inputs and try again.',
        technicalMessage: errorMessage,
        shouldRetry: false,
      };
    }
    
    // Default error handling
    return {
      userMessage: 'Transaction failed. Please try again.',
      technicalMessage: errorMessage,
      shouldRetry: true,
    };
  }
}

// Network error handling
export class NetworkErrorHandler {
  static handleNetworkError(error: any): {
    userMessage: string;
    technicalMessage: string;
    shouldRetry: boolean;
  } {
    if (!navigator.onLine) {
      return {
        userMessage: 'No internet connection. Please check your network and try again.',
        technicalMessage: 'Network offline',
        shouldRetry: true,
      };
    }
    
    if (error.code === 'NETWORK_ERROR') {
      return {
        userMessage: 'Network error. Please check your connection and try again.',
        technicalMessage: error.message,
        shouldRetry: true,
      };
    }
    
    if (error.status >= 500) {
      return {
        userMessage: 'Server error. Please try again later.',
        technicalMessage: error.message,
        shouldRetry: true,
      };
    }
    
    if (error.status === 404) {
      return {
        userMessage: 'Resource not found.',
        technicalMessage: error.message,
        shouldRetry: false,
      };
    }
    
    if (error.status === 403) {
      return {
        userMessage: 'Access denied. Please check your permissions.',
        technicalMessage: error.message,
        shouldRetry: false,
      };
    }
    
    return {
      userMessage: 'Network error. Please try again.',
      technicalMessage: error.message,
      shouldRetry: true,
    };
  }
}

// Validation error handling
export class ValidationErrorHandler {
  static handleValidationError(errors: Record<string, string[]>): {
    userMessage: string;
    technicalMessage: string;
    fieldErrors: Record<string, string[]>;
  } {
    const fieldErrors = errors;
    const firstError = Object.values(errors)[0]?.[0] || 'Validation failed';
    
    return {
      userMessage: firstError,
      technicalMessage: JSON.stringify(errors),
      fieldErrors,
    };
  }
}

// Export singleton instance
export const errorHandler = ErrorHandler.getInstance();

// React Error Boundary component
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ComponentType<{ error: Error }> },
  { hasError: boolean; error?: Error }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    errorHandler.handleError(
      {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        errorBoundary: 'ErrorBoundary',
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        userId: errorHandler['userId'],
        sessionId: errorHandler['sessionId'],
      },
      'javascript',
      'high',
      { errorInfo }
    );
  }

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return <FallbackComponent error={this.state.error!} />;
    }

    return this.props.children;
  }
}

// Default error fallback component
function DefaultErrorFallback({ error }: { error: Error }) {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h2>Something went wrong</h2>
      <p>We're sorry, but something unexpected happened.</p>
      <details style={{ marginTop: '1rem' }}>
        <summary>Error details</summary>
        <pre style={{ textAlign: 'left', marginTop: '0.5rem' }}>
          {error.message}
        </pre>
      </details>
      <button
        onClick={() => window.location.reload()}
        style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}
      >
        Reload page
      </button>
    </div>
  );
}
