/**
 * Performance monitoring utilities for the application
 */

interface PerformanceMetric {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  metadata?: Record<string, any>;
}

class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetric> = new Map();
  private static instance: PerformanceMonitor;

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  startTiming(name: string, metadata?: Record<string, any>): void {
    this.metrics.set(name, {
      name,
      startTime: performance.now(),
      metadata
    });
  }

  endTiming(name: string): number | null {
    const metric = this.metrics.get(name);
    if (!metric) return null;

    const endTime = performance.now();
    const duration = endTime - metric.startTime;

    metric.endTime = endTime;
    metric.duration = duration;

    // Log slow operations
    if (duration > 1000) {
      console.warn(`Slow operation detected: ${name} took ${duration.toFixed(2)}ms`, metric.metadata);
    }

    return duration;
  }

  getMetric(name: string): PerformanceMetric | undefined {
    return this.metrics.get(name);
  }

  getAllMetrics(): PerformanceMetric[] {
    return Array.from(this.metrics.values());
  }

  clearMetrics(): void {
    this.metrics.clear();
  }

  // Get performance summary
  getSummary(): {
    totalOperations: number;
    averageDuration: number;
    slowestOperation: PerformanceMetric | null;
    fastestOperation: PerformanceMetric | null;
  } {
    const completedMetrics = this.getAllMetrics().filter(m => m.duration !== undefined);
    
    if (completedMetrics.length === 0) {
      return {
        totalOperations: 0,
        averageDuration: 0,
        slowestOperation: null,
        fastestOperation: null
      };
    }

    const totalDuration = completedMetrics.reduce((sum, m) => sum + (m.duration || 0), 0);
    const averageDuration = totalDuration / completedMetrics.length;

    const slowestOperation = completedMetrics.reduce((slowest, current) => 
      (current.duration || 0) > (slowest.duration || 0) ? current : slowest
    );

    const fastestOperation = completedMetrics.reduce((fastest, current) => 
      (current.duration || 0) < (fastest.duration || 0) ? current : fastest
    );

    return {
      totalOperations: completedMetrics.length,
      averageDuration,
      slowestOperation,
      fastestOperation
    };
  }
}

// Decorator for automatic performance monitoring
export function monitorPerformance(name?: string) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    const monitorName = name || `${target.constructor.name}.${propertyName}`;

    descriptor.value = async function (...args: any[]) {
      const monitor = PerformanceMonitor.getInstance();
      monitor.startTiming(monitorName, { args: args.length });
      
      try {
        const result = await method.apply(this, args);
        monitor.endTiming(monitorName);
        return result;
      } catch (error) {
        monitor.endTiming(monitorName);
        throw error;
      }
    };
  };
}

// Utility functions
export const performanceMonitor = PerformanceMonitor.getInstance();

export function startTiming(name: string, metadata?: Record<string, any>): void {
  performanceMonitor.startTiming(name, metadata);
}

export function endTiming(name: string): number | null {
  return performanceMonitor.endTiming(name);
}

export function getPerformanceSummary() {
  return performanceMonitor.getSummary();
}

// React hook for performance monitoring
export function usePerformanceMonitor() {
  return {
    startTiming,
    endTiming,
    getSummary: getPerformanceSummary,
    getAllMetrics: () => performanceMonitor.getAllMetrics()
  };
}
