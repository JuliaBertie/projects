// Notification utilities for user feedback and alerts

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  timestamp: number;
}

class NotificationManager {
  private static instance: NotificationManager;
  private notifications: Notification[] = [];
  private listeners: Set<(notifications: Notification[]) => void> = new Set();
  private nextId = 1;

  static getInstance(): NotificationManager {
    if (!NotificationManager.instance) {
      NotificationManager.instance = new NotificationManager();
    }
    return NotificationManager.instance;
  }

  subscribe(listener: (notifications: Notification[]) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach(listener => listener([...this.notifications]));
  }

  add(notification: Omit<Notification, 'id' | 'timestamp'>): string {
    const id = `notification_${this.nextId++}`;
    const fullNotification: Notification = {
      ...notification,
      id,
      timestamp: Date.now(),
    };

    this.notifications.push(fullNotification);
    this.notify();

    // Auto-remove after duration
    if (notification.duration !== 0) {
      const duration = notification.duration || 5000;
      setTimeout(() => {
        this.remove(id);
      }, duration);
    }

    return id;
  }

  remove(id: string): void {
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.notify();
  }

  clear(): void {
    this.notifications = [];
    this.notify();
  }

  getAll(): Notification[] {
    return [...this.notifications];
  }

  // Convenience methods
  success(title: string, message: string, options?: Partial<Notification>): string {
    return this.add({
      type: 'success',
      title,
      message,
      ...options,
    });
  }

  error(title: string, message: string, options?: Partial<Notification>): string {
    return this.add({
      type: 'error',
      title,
      message,
      duration: 0, // Don't auto-remove errors
      ...options,
    });
  }

  warning(title: string, message: string, options?: Partial<Notification>): string {
    return this.add({
      type: 'warning',
      title,
      message,
      ...options,
    });
  }

  info(title: string, message: string, options?: Partial<Notification>): string {
    return this.add({
      type: 'info',
      title,
      message,
      ...options,
    });
  }
}

// Export singleton instance
export const notificationManager = NotificationManager.getInstance();

// React hook for notifications
export function useNotifications() {
  const [notifications, setNotifications] = React.useState<Notification[]>([]);

  React.useEffect(() => {
    const unsubscribe = notificationManager.subscribe(setNotifications);
    return unsubscribe;
  }, []);

  return {
    notifications,
    add: notificationManager.add.bind(notificationManager),
    remove: notificationManager.remove.bind(notificationManager),
    clear: notificationManager.clear.bind(notificationManager),
    success: notificationManager.success.bind(notificationManager),
    error: notificationManager.error.bind(notificationManager),
    warning: notificationManager.warning.bind(notificationManager),
    info: notificationManager.info.bind(notificationManager),
  };
}

// Toast notification component
export function ToastNotification({ notification }: { notification: Notification }) {
  const [isVisible, setIsVisible] = React.useState(false);
  const [isLeaving, setIsLeaving] = React.useState(false);

  React.useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleRemove = () => {
    setIsLeaving(true);
    setTimeout(() => {
      notificationManager.remove(notification.id);
    }, 300);
  };

  const getIcon = () => {
    switch (notification.type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      default:
        return 'ℹ️';
    }
  };

  const getStyles = () => {
    const baseStyles = {
      display: 'flex',
      alignItems: 'flex-start',
      padding: '1rem',
      marginBottom: '0.5rem',
      borderRadius: '8px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
      maxWidth: '400px',
      transform: isVisible ? 'translateX(0)' : 'translateX(100%)',
      opacity: isVisible && !isLeaving ? 1 : 0,
      transition: 'all 0.3s ease-in-out',
    };

    switch (notification.type) {
      case 'success':
        return {
          ...baseStyles,
          backgroundColor: '#f0f9ff',
          borderLeft: '4px solid #10b981',
          color: '#065f46',
        };
      case 'error':
        return {
          ...baseStyles,
          backgroundColor: '#fef2f2',
          borderLeft: '4px solid #ef4444',
          color: '#991b1b',
        };
      case 'warning':
        return {
          ...baseStyles,
          backgroundColor: '#fffbeb',
          borderLeft: '4px solid #f59e0b',
          color: '#92400e',
        };
      case 'info':
        return {
          ...baseStyles,
          backgroundColor: '#eff6ff',
          borderLeft: '4px solid #3b82f6',
          color: '#1e40af',
        };
      default:
        return baseStyles;
    }
  };

  return (
    <div style={getStyles()}>
      <div style={{ marginRight: '0.75rem', fontSize: '1.25rem' }}>
        {getIcon()}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
          {notification.title}
        </div>
        <div style={{ fontSize: '0.875rem', lineHeight: '1.4' }}>
          {notification.message}
        </div>
        {notification.action && (
          <button
            onClick={notification.action.onClick}
            style={{
              marginTop: '0.5rem',
              padding: '0.25rem 0.5rem',
              backgroundColor: 'transparent',
              border: '1px solid currentColor',
              borderRadius: '4px',
              fontSize: '0.75rem',
              cursor: 'pointer',
            }}
          >
            {notification.action.label}
          </button>
        )}
      </div>
      <button
        onClick={handleRemove}
        style={{
          background: 'none',
          border: 'none',
          fontSize: '1.25rem',
          cursor: 'pointer',
          padding: '0',
          marginLeft: '0.5rem',
        }}
      >
        ×
      </button>
    </div>
  );
}

// Notification container component
export function NotificationContainer() {
  const { notifications } = useNotifications();

  return (
    <div
      style={{
        position: 'fixed',
        top: '1rem',
        right: '1rem',
        zIndex: 1000,
        maxHeight: '100vh',
        overflowY: 'auto',
      }}
    >
      {notifications.map(notification => (
        <ToastNotification key={notification.id} notification={notification} />
      ))}
    </div>
  );
}

// Utility functions for common notifications
export const notify = {
  success: (title: string, message: string, options?: Partial<Notification>) =>
    notificationManager.success(title, message, options),
  
  error: (title: string, message: string, options?: Partial<Notification>) =>
    notificationManager.error(title, message, options),
  
  warning: (title: string, message: string, options?: Partial<Notification>) =>
    notificationManager.warning(title, message, options),
  
  info: (title: string, message: string, options?: Partial<Notification>) =>
    notificationManager.info(title, message, options),
};

// Predefined notification templates
export const notificationTemplates = {
  walletConnected: (walletType: string) =>
    notify.success('Wallet Connected', `Successfully connected to ${walletType}`),
  
  walletDisconnected: () =>
    notify.info('Wallet Disconnected', 'Your wallet has been disconnected'),
  
  transactionPending: (hash: string) =>
    notify.info('Transaction Pending', `Transaction submitted: ${hash.slice(0, 10)}...`),
  
  transactionSuccess: (hash: string) =>
    notify.success('Transaction Successful', `Transaction confirmed: ${hash.slice(0, 10)}...`),
  
  transactionFailed: (error: string) =>
    notify.error('Transaction Failed', error),
  
  projectParticipated: (projectName: string) =>
    notify.success('Participation Successful', `You have successfully participated in ${projectName}`),
  
  tokensClaimed: (amount: string, symbol: string) =>
    notify.success('Tokens Claimed', `Successfully claimed ${amount} ${symbol}`),
  
  stakeSuccessful: (amount: string) =>
    notify.success('Staking Successful', `Successfully staked ${amount} tokens`),
  
  unstakeSuccessful: (amount: string) =>
    notify.success('Unstaking Successful', `Successfully unstaked ${amount} tokens`),
  
  voteSubmitted: (proposalTitle: string) =>
    notify.success('Vote Submitted', `Your vote for "${proposalTitle}" has been recorded`),
  
  errorOccurred: (error: string) =>
    notify.error('Error', error, { duration: 0 }),
  
  networkError: () =>
    notify.error('Network Error', 'Please check your internet connection and try again'),
  
  insufficientFunds: () =>
    notify.error('Insufficient Funds', 'You do not have enough funds for this transaction'),
  
  userRejected: () =>
    notify.warning('Transaction Rejected', 'Transaction was rejected by user'),
};
