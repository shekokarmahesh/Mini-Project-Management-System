import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AppLayout } from '@/components/layout/app-layout';
import { PerformanceDashboard } from '@/components/monitoring/PerformanceDashboard';
import { LogsTable } from '@/components/monitoring/LogsTable';
import { usePerformanceMonitoring } from '@/hooks/usePerformanceMonitoring';
import { Activity, Zap, Clock, Wifi, Database, Monitor, RefreshCw } from 'lucide-react';

interface PerformanceLog {
  timestamp: string;
  metric: string;
  value: number;
  unit: string;
  extra?: any;
}

export default function Performance() {
  const { metrics, updateMetrics, measureApiCall } = usePerformanceMonitoring({
    logToConsole: true,
    sendToBackend: false,
  });

  const [performanceLogs, setPerformanceLogs] = useState<PerformanceLog[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(true);

  // Simulate API calls to measure performance
  const simulateApiCall = async (operation: string, delay: number = Math.random() * 1000) => {
    return measureApiCall(
      async () => {
        await new Promise(resolve => setTimeout(resolve, delay));
        return { success: true, operation };
      },
      operation
    );
  };

  const runPerformanceTest = async () => {
    setIsMonitoring(false);
    
    // Clear previous logs
    setPerformanceLogs([]);
    
    // Test different operations
    const operations = [
      { name: 'Load Projects', delay: 200 },
      { name: 'Load Tasks', delay: 300 },
      { name: 'Create Project', delay: 150 },
      { name: 'Update Task', delay: 100 },
      { name: 'Delete Task', delay: 80 },
    ];

    for (const operation of operations) {
      try {
        await simulateApiCall(operation.name, operation.delay);
        
        // Add to performance logs
        setPerformanceLogs(prev => [...prev, {
          timestamp: new Date().toISOString(),
          metric: operation.name,
          value: operation.delay,
          unit: 'ms',
          extra: { simulated: true }
        }]);
      } catch (error) {
        console.error(`Performance test failed for ${operation.name}:`, error);
      }
    }
    
    setIsMonitoring(true);
  };

  const getPerformanceGrade = (value: number, thresholds: { excellent: number; good: number; fair: number }) => {
    if (value <= thresholds.excellent) return { grade: 'A', color: 'bg-green-100 text-green-800' };
    if (value <= thresholds.good) return { grade: 'B', color: 'bg-blue-100 text-blue-800' };
    if (value <= thresholds.fair) return { grade: 'C', color: 'bg-yellow-100 text-yellow-800' };
    return { grade: 'D', color: 'bg-red-100 text-red-800' };
  };

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const formatMemory = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  const actions = (
    <div className="flex items-center gap-3">
      <Button
        onClick={runPerformanceTest}
        disabled={!isMonitoring}
        variant="outline"
        size="sm"
      >
        <RefreshCw className={`w-4 h-4 mr-2 ${!isMonitoring ? 'animate-spin' : ''}`} />
        Run Performance Test
      </Button>
    </div>
  );

  return (
    <AppLayout
      title="Performance Monitoring"
      subtitle="Monitor application performance and system metrics"
      actions={actions}
    >
      <div className="space-y-6">
        {/* Real-time Performance Dashboard */}
        <PerformanceDashboard />

        {/* Performance Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Page Load</p>
                <p className="text-2xl font-bold">{formatTime(metrics.pageLoadTime)}</p>
                <Badge 
                  variant="outline" 
                  className={getPerformanceGrade(metrics.pageLoadTime, { excellent: 1000, good: 2000, fair: 3000 }).color}
                >
                  {getPerformanceGrade(metrics.pageLoadTime, { excellent: 1000, good: 2000, fair: 3000 }).grade}
                </Badge>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">API Response</p>
                <p className="text-2xl font-bold">{formatTime(metrics.apiResponseTime)}</p>
                <Badge 
                  variant="outline" 
                  className={getPerformanceGrade(metrics.apiResponseTime, { excellent: 200, good: 500, fair: 1000 }).color}
                >
                  {getPerformanceGrade(metrics.apiResponseTime, { excellent: 200, good: 500, fair: 1000 }).grade}
                </Badge>
              </div>
              <Zap className="w-8 h-8 text-green-500" />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">WebSocket</p>
                <p className="text-2xl font-bold">{formatTime(metrics.websocketLatency)}</p>
                <Badge 
                  variant="outline" 
                  className={getPerformanceGrade(metrics.websocketLatency, { excellent: 50, good: 100, fair: 200 }).color}
                >
                  {getPerformanceGrade(metrics.websocketLatency, { excellent: 50, good: 100, fair: 200 }).grade}
                </Badge>
              </div>
              <Wifi className="w-8 h-8 text-purple-500" />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Memory</p>
                <p className="text-2xl font-bold">
                  {metrics.memoryUsage ? formatMemory(metrics.memoryUsage) : 'N/A'}
                </p>
                <Badge variant="outline" className="bg-gray-100 text-gray-800">
                  {metrics.connectionQuality}
                </Badge>
              </div>
              <Database className="w-8 h-8 text-orange-500" />
            </div>
          </Card>
        </div>

        {/* Performance Test Results */}
        {performanceLogs.length > 0 && (
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5" />
              <h3 className="font-semibold">Performance Test Results</h3>
            </div>
            <div className="space-y-2">
              {performanceLogs.map((log, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">{log.metric}</span>
                    <Badge variant="outline" className="text-xs">
                      {log.value.toFixed(0)}ms
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Performance Recommendations */}
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <Monitor className="w-5 h-5" />
            <h3 className="font-semibold">Performance Recommendations</h3>
          </div>
          <div className="space-y-3 text-sm">
            {metrics.pageLoadTime > 3000 && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
                <strong>Page Load Optimization:</strong> Your page load time is {formatTime(metrics.pageLoadTime)}. 
                Consider code splitting, lazy loading, and optimizing bundle size.
              </div>
            )}
            
            {metrics.apiResponseTime > 1000 && (
              <div className="p-3 bg-orange-50 border border-orange-200 rounded">
                <strong>API Performance:</strong> API responses are taking {formatTime(metrics.apiResponseTime)}. 
                Check database queries, add caching, and optimize GraphQL resolvers.
              </div>
            )}
            
            {metrics.websocketLatency > 500 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded">
                <strong>WebSocket Latency:</strong> WebSocket latency is {formatTime(metrics.websocketLatency)}. 
                Check network connection and server performance.
              </div>
            )}
            
            {metrics.connectionQuality === 'excellent' && (
              <div className="p-3 bg-green-50 border border-green-200 rounded">
                <strong>Excellent Performance:</strong> All metrics are within optimal ranges. 
                Keep monitoring to maintain this performance level.
              </div>
            )}
          </div>
        </Card>

        {/* Performance Logs Table */}
        <LogsTable />
      </div>
    </AppLayout>
  );
}
