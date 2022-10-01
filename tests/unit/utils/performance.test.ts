import {
  debounce,
  throttle,
  memoize,
  formatNumber,
  isInViewport,
  calculateVisibleRange,
  PerformanceMonitor,
  getMemoryUsage,
} from '@/utils/performance';

describe('Performance Utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('debounce', () => {
    it('should delay function execution', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn();
      expect(mockFn).not.toHaveBeenCalled();

      jest.advanceTimersByTime(100);
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    it('should cancel previous calls', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn();
      debouncedFn();
      debouncedFn();

      jest.advanceTimersByTime(100);
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    it('should pass arguments correctly', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn('arg1', 'arg2');

      jest.advanceTimersByTime(100);
      expect(mockFn).toHaveBeenCalledWith('arg1', 'arg2');
    });
  });

  describe('throttle', () => {
    it('should limit function execution rate', () => {
      const mockFn = jest.fn();
      const throttledFn = throttle(mockFn, 100);

      throttledFn();
      throttledFn();
      throttledFn();

      expect(mockFn).toHaveBeenCalledTimes(1);

      jest.advanceTimersByTime(100);
      throttledFn();
      expect(mockFn).toHaveBeenCalledTimes(2);
    });
  });

  describe('memoize', () => {
    it('should cache function results', () => {
      const mockFn = jest.fn((x: number) => x * 2);
      const memoizedFn = memoize(mockFn);

      const result1 = memoizedFn(5);
      const result2 = memoizedFn(5);

      expect(result1).toBe(10);
      expect(result2).toBe(10);
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    it('should use custom key generator', () => {
      const mockFn = jest.fn((a: number, b: number) => a + b);
      const memoizedFn = memoize(mockFn, (a, b) => `${a}-${b}`);

      memoizedFn(1, 2);
      memoizedFn(1, 2);

      expect(mockFn).toHaveBeenCalledTimes(1);
    });
  });

  describe('formatNumber', () => {
    it('should format large numbers correctly', () => {
      expect(formatNumber(1000)).toBe('1.0K');
      expect(formatNumber(1000000)).toBe('1.0M');
      expect(formatNumber(1000000000)).toBe('1.0B');
      expect(formatNumber(500)).toBe('500.00');
    });

    it('should handle string inputs', () => {
      expect(formatNumber('1000')).toBe('1.0K');
      expect(formatNumber('1000000')).toBe('1.0M');
    });
  });

  describe('isInViewport', () => {
    it('should detect elements in viewport', () => {
      const mockElement = {
        getBoundingClientRect: jest.fn(() => ({
          top: 100,
          left: 100,
          bottom: 200,
          right: 200,
        })),
      } as any;

      Object.defineProperty(window, 'innerHeight', { value: 1000 });
      Object.defineProperty(window, 'innerWidth', { value: 1000 });

      expect(isInViewport(mockElement)).toBe(true);
    });

    it('should detect elements outside viewport', () => {
      const mockElement = {
        getBoundingClientRect: jest.fn(() => ({
          top: 1100,
          left: 100,
          bottom: 1200,
          right: 200,
        })),
      } as any;

      Object.defineProperty(window, 'innerHeight', { value: 1000 });
      Object.defineProperty(window, 'innerWidth', { value: 1000 });

      expect(isInViewport(mockElement)).toBe(false);
    });
  });

  describe('calculateVisibleRange', () => {
    it('should calculate visible range correctly', () => {
      const result = calculateVisibleRange(100, 50, 200, 10);
      expect(result.start).toBe(2);
      expect(result.end).toBe(6);
    });

    it('should not exceed total items', () => {
      const result = calculateVisibleRange(0, 50, 200, 5);
      expect(result.end).toBe(5);
    });
  });

  describe('PerformanceMonitor', () => {
    let monitor: PerformanceMonitor;

    beforeEach(() => {
      monitor = PerformanceMonitor.getInstance();
      monitor.clear();
    });

    it('should mark and measure performance', () => {
      monitor.mark('start');
      
      // Simulate some work
      jest.advanceTimersByTime(100);
      
      const duration = monitor.measure('test', 'start');
      expect(duration).toBe(100);
    });

    it('should handle missing start mark', () => {
      const duration = monitor.measure('test', 'nonexistent');
      expect(duration).toBe(0);
    });
  });

  describe('getMemoryUsage', () => {
    it('should return memory usage when available', () => {
      const mockMemory = {
        usedJSHeapSize: 1000000,
        totalJSHeapSize: 2000000,
      };

      Object.defineProperty(performance, 'memory', {
        value: mockMemory,
        writable: true,
      });

      const usage = getMemoryUsage();
      expect(usage.used).toBe(1000000);
      expect(usage.total).toBe(2000000);
      expect(usage.percentage).toBe(50);
    });

    it('should return zero when memory API is not available', () => {
      Object.defineProperty(performance, 'memory', {
        value: undefined,
        writable: true,
      });

      const usage = getMemoryUsage();
      expect(usage.used).toBe(0);
      expect(usage.total).toBe(0);
      expect(usage.percentage).toBe(0);
    });
  });
});
