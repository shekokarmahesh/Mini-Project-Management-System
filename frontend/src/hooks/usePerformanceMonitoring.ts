import { useEffect, useRef, useState } from 'react';
import { useWebSocket } from './useWebSocket';

interface PerformanceMetrics {
  pageLoadTime: number;
  apiResponseTime: number;
  websocketLatency: number;
  renderTime: number;
  memoryUsage?: number;
  connectionQuality: 'excellent' | 'good' | 'fair' | 'poor';
}

interface UsePerformanceMonitoringOptions {
  onMetricsUpdate?: (metrics: PerformanceMetrics) => void;
  logToConsole?: boolean;
  sendToBackend?: boolean;
}

export function usePerformanceMonitoring(options: UsePerformanceMonitoringOptions = {}) {
  const { onMetricsUpdate, logToConsole = true, sendToBackend = false } = options;
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    pageLoadTime: 0,
    apiResponseTime: 0,
    websocketLatency: 0,
    renderTime: 0,
    connectionQuality: 'excellent',
  });

  const startTimeRef = useRef<number>(Date.now());
  const renderStartTimeRef = useRef<number>(0);
  const websocketPingTimeRef = useRef<number>(0);

  // Monitor WebSocket performance
  const { isConnected } = useWebSocket({
    onTaskUpdate: () => {
      if (websocketPingTimeRef.current > 0) {
        const latency = Date.now() - websocketPingTimeRef.current;
        updateMetrics({ websocketLatency: latency });
      }
    },
    onTaskCreated: () => {
      if (websocketPingTimeRef.current > 0) {
        const latency = Date.now() - websocketPingTimeRef.current;
        updateMetrics({ websocketLatency: latency });
      }
    },
    onProjectCreated: () => {
      if (websocketPingTimeRef.current > 0) {
        const latency = Date.now() - websocketPingTimeRef.current;
        updateMetrics({ websocketLatency: latency });
      }
    },
  });

  const updateMetrics = (newMetrics: Partial<PerformanceMetrics>) => {
    setMetrics(prev => {
      const updated = { ...prev, ...newMetrics };
      
      // Determine connection quality based on metrics
      if (updated.websocketLatency < 100 && updated.apiResponseTime < 500) {
        updated.connectionQuality = 'excellent';
      } else if (updated.websocketLatency < 300 && updated.apiResponseTime < 1000) {
        updated.connectionQuality = 'good';
      } else if (updated.websocketLatency < 500 && updated.apiResponseTime < 2000) {
        updated.connectionQuality = 'fair';
      } else {
        updated.connectionQuality = 'poor';
      }

      if (logToConsole) {
        console.log('Performance Metrics:', updated);
      }

      if (onMetricsUpdate) {
        onMetricsUpdate(updated);
      }

      if (sendToBackend) {
        // Send metrics to backend for analysis
        fetch('/api/performance-metrics', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updated),
        }).catch(error => {
          console.error('Failed to send performance metrics:', error);
        });
      }

      return updated;
    });
  };

  const measureRenderTime = (componentName: string) => {
    return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
      const originalMethod = descriptor.value;
      descriptor.value = function (...args: any[]) {
        const start = performance.now();
        const result = originalMethod.apply(this, args);
        const end = performance.now();
        
        updateMetrics({ renderTime: end - start });
        
        if (logToConsole) {
          console.log(`${componentName} render time: ${end - start}ms`);
        }
        
        return result;
      };
      return descriptor;
    };
  };

  const measureApiCall = async <T>(apiCall: () => Promise<T>, operation: string): Promise<T> => {
    const start = performance.now();
    try {
      const result = await apiCall();
      const end = performance.now();
      updateMetrics({ apiResponseTime: end - start });
      
      if (logToConsole) {
        console.log(`${operation} API call time: ${end - start}ms`);
      }
      
      return result;
    } catch (error) {
      const end = performance.now();
      updateMetrics({ apiResponseTime: end - start });
      
      if (logToConsole) {
        console.error(`${operation} API call failed after: ${end - start}ms`, error);
      }
      
      throw error;
    }
  };

  const pingWebSocket = () => {
    websocketPingTimeRef.current = Date.now();
    // This would be implemented with actual WebSocket ping
  };

  useEffect(() => {
    // Measure page load time
    const pageLoadTime = Date.now() - startTimeRef.current;
    updateMetrics({ pageLoadTime });

    // Monitor memory usage if available
    if ('memory' in performance) {
      const memoryInfo = (performance as any).memory;
      updateMetrics({ memoryUsage: memoryInfo.usedJSHeapSize });
    }

    // Set up periodic performance monitoring
    const interval = setInterval(() => {
      if ('memory' in performance) {
        const memoryInfo = (performance as any).memory;
        updateMetrics({ memoryUsage: memoryInfo.usedJSHeapSize });
      }
      
      // Ping WebSocket to measure latency
      pingWebSocket();
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, []);

  return {
    metrics,
    updateMetrics,
    measureRenderTime,
    measureApiCall,
    pingWebSocket,
    isConnected,
  };
}
