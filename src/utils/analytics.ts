// Analytics utilities for tracking user interactions

interface AnalyticsEvent {
  event: string;
  properties?: Record<string, any>;
  timestamp?: number;
  userId?: string;
  sessionId?: string;
}

class Analytics {
  private static instance: Analytics;
  private sessionId: string;
  private userId?: string;
  private isEnabled: boolean;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.isEnabled = process.env.NODE_ENV === 'production';
  }

  static getInstance(): Analytics {
    if (!Analytics.instance) {
      Analytics.instance = new Analytics();
    }
    return Analytics.instance;
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  setUserId(userId: string): void {
    this.userId = userId;
  }

  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  track(event: string, properties?: Record<string, any>): void {
    if (!this.isEnabled) return;

    const analyticsEvent: AnalyticsEvent = {
      event,
      properties,
      timestamp: Date.now(),
      userId: this.userId,
      sessionId: this.sessionId,
    };

    // Send to analytics service
    this.sendEvent(analyticsEvent);
  }

  private async sendEvent(event: AnalyticsEvent): Promise<void> {
    try {
      // In a real implementation, this would send to services like Mixpanel, Amplitude, etc.
      await fetch('/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      });
    } catch (error) {
      console.error('Failed to send analytics event:', error);
    }
  }

  // Page tracking
  trackPageView(page: string, properties?: Record<string, any>): void {
    this.track('page_view', {
      page,
      ...properties,
    });
  }

  // User actions
  trackWalletConnect(walletType: string): void {
    this.track('wallet_connect', { walletType });
  }

  trackWalletDisconnect(): void {
    this.track('wallet_disconnect');
  }

  trackProjectView(projectId: string, projectName: string): void {
    this.track('project_view', {
      projectId,
      projectName,
    });
  }

  trackProjectParticipate(projectId: string, amount: string): void {
    this.track('project_participate', {
      projectId,
      amount,
    });
  }

  trackStake(amount: string, duration: number): void {
    this.track('stake', {
      amount,
      duration,
    });
  }

  trackUnstake(amount: string, rewards: string): void {
    this.track('unstake', {
      amount,
      rewards,
    });
  }

  trackVote(proposalId: number, support: boolean): void {
    this.track('vote', {
      proposalId,
      support,
    });
  }

  // Error tracking
  trackError(error: Error, context?: Record<string, any>): void {
    this.track('error', {
      message: error.message,
      stack: error.stack,
      context,
    });
  }

  // Performance tracking
  trackPerformance(metric: string, value: number, unit: string = 'ms'): void {
    this.track('performance', {
      metric,
      value,
      unit,
    });
  }
}

// Export singleton instance
export const analytics = Analytics.getInstance();

// Hook for React components
export function useAnalytics() {
  return analytics;
}

// Higher-order component for automatic page tracking
export function withAnalytics<T extends Record<string, any>>(
  Component: React.ComponentType<T>,
  pageName: string
) {
  return function AnalyticsWrapper(props: T) {
    React.useEffect(() => {
      analytics.trackPageView(pageName);
    }, []);

    return <Component {...props} />;
  };
}

// Utility functions
export function trackEvent(event: string, properties?: Record<string, any>): void {
  analytics.track(event, properties);
}

export function trackPageView(page: string, properties?: Record<string, any>): void {
  analytics.trackPageView(page, properties);
}

export function trackError(error: Error, context?: Record<string, any>): void {
  analytics.trackError(error, context);
}

export function trackPerformance(metric: string, value: number, unit?: string): void {
  analytics.trackPerformance(metric, value, unit);
}
