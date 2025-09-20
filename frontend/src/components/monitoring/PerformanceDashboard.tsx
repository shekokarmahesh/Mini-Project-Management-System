import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Activity, Zap, Clock, Wifi, Database, Monitor } from 'lucide-react';
import { usePerformanceMonitoring } from '@/hooks/usePerformanceMonitoring';

interface PerformanceDashboardProps {
  className?: string;
}

export function PerformanceDashboard({ className }: PerformanceDashboardProps) {
  const { metrics, updateMetrics, isConnected } = usePerformanceMonitoring({
    logToConsole: true,
    sendToBackend: false,
  });

  const [isExpanded, setIsExpanded] = useState(false);
  const [refreshRate, setRefreshRate] = useState(5000); // 5 seconds

  // Auto-refresh metrics
  useEffect(() => {
    const interval = setInterval(() => {
      // Trigger a metrics update
      updateMetrics({});
    }, refreshRate);

    return () => clearInterval(interval);
  }, [refreshRate, updateMetrics]);

  const getConnectionQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return 'bg-green-100 text-green-800';
      case 'good': return 'bg-blue-100 text-blue-800';
      case 'fair': return 'bg-yellow-100 text-yellow-800';
      case 'poor': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const formatMemory = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  return (
    <div className={className}>
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Monitor className="w-5 h-5" />
            <h3 className="font-semibold">Performance Monitor</h3>
          </div>
          <div className="flex items-center gap-2">
            <Badge 
              variant="outline" 
              className={getConnectionQualityColor(metrics.connectionQuality)}
            >
              {metrics.connectionQuality}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? 'Collapse' : 'Expand'}
            </Button>
          </div>
        </div>

        {/* Compact View */}
        {!isExpanded && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <div>
                <div className="text-xs text-muted-foreground">Page Load</div>
                <div className="text-sm font-medium">{formatTime(metrics.pageLoadTime)}</div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-green-500" />
              <div>
                <div className="text-xs text-muted-foreground">API Response</div>
                <div className="text-sm font-medium">{formatTime(metrics.apiResponseTime)}</div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Wifi className={`w-4 h-4 ${isConnected ? 'text-green-500' : 'text-red-500'}`} />
              <div>
                <div className="text-xs text-muted-foreground">WebSocket</div>
                <div className="text-sm font-medium">{formatTime(metrics.websocketLatency)}</div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-500" />
              <div>
                <div className="text-xs text-muted-foreground">Render</div>
                <div className="text-sm font-medium">{formatTime(metrics.renderTime)}</div>
              </div>
            </div>
          </div>
        )}

        {/* Expanded View */}
        {isExpanded && (
          <div className="space-y-4">
            {/* Performance Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-medium">Page Load Time</span>
                </div>
                <div className="text-2xl font-bold text-blue-600">
                  {formatTime(metrics.pageLoadTime)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Initial page load performance
                </div>
              </Card>

              <Card className="p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-green-500" />
                  <span className="text-sm font-medium">API Response Time</span>
                </div>
                <div className="text-2xl font-bold text-green-600">
                  {formatTime(metrics.apiResponseTime)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  GraphQL query performance
                </div>
              </Card>

              <Card className="p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Wifi className={`w-4 h-4 ${isConnected ? 'text-green-500' : 'text-red-500'}`} />
                  <span className="text-sm font-medium">WebSocket Latency</span>
                </div>
                <div className="text-2xl font-bold text-green-600">
                  {formatTime(metrics.websocketLatency)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Real-time update latency
                </div>
              </Card>

              <Card className="p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-4 h-4 text-purple-500" />
                  <span className="text-sm font-medium">Render Time</span>
                </div>
                <div className="text-2xl font-bold text-purple-600">
                  {formatTime(metrics.renderTime)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Component render performance
                </div>
              </Card>

              {metrics.memoryUsage && (
                <Card className="p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Database className="w-4 h-4 text-orange-500" />
                    <span className="text-sm font-medium">Memory Usage</span>
                  </div>
                  <div className="text-2xl font-bold text-orange-600">
                    {formatMemory(metrics.memoryUsage)}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    JavaScript heap usage
                  </div>
                </Card>
              )}

              <Card className="p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Monitor className="w-4 h-4 text-indigo-500" />
                  <span className="text-sm font-medium">Connection Quality</span>
                </div>
                <div className="text-2xl font-bold text-indigo-600 capitalize">
                  {metrics.connectionQuality}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Overall performance rating
                </div>
              </Card>
            </div>

            {/* Performance Tips */}
            <Card className="p-4">
              <h4 className="font-medium mb-2">Performance Tips</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                {metrics.pageLoadTime > 3000 && (
                  <div>• Page load time is slow. Consider optimizing bundle size.</div>
                )}
                {metrics.apiResponseTime > 1000 && (
                  <div>• API responses are slow. Check database queries.</div>
                )}
                {metrics.websocketLatency > 500 && (
                  <div>• WebSocket latency is high. Check network connection.</div>
                )}
                {metrics.renderTime > 100 && (
                  <div>• Render time is high. Consider component optimization.</div>
                )}
                {metrics.connectionQuality === 'excellent' && (
                  <div>• Performance is excellent! Keep up the good work.</div>
                )}
              </div>
            </Card>

            {/* Refresh Rate Control */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Refresh Rate:</span>
              <select
                value={refreshRate}
                onChange={(e) => setRefreshRate(Number(e.target.value))}
                className="text-sm border rounded px-2 py-1"
              >
                <option value={1000}>1 second</option>
                <option value={5000}>5 seconds</option>
                <option value={10000}>10 seconds</option>
                <option value={30000}>30 seconds</option>
              </select>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
