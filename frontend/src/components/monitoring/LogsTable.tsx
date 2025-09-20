import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RefreshCw, Search, Filter, Download, Eye, EyeOff } from 'lucide-react';
import { format } from 'date-fns';

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARNING' | 'ERROR' | 'DEBUG';
  module: string;
  message: string;
  duration_ms?: number;
  db_query_count?: number;
  db_query_time_ms?: number;
  status_code?: number;
  method?: string;
  path?: string;
  organization_slug?: string;
  ip_address?: string;
  user_agent?: string;
}

interface LogsTableProps {
  className?: string;
}

export function LogsTable({ className }: LogsTableProps) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [showDetails, setShowDetails] = useState<Set<string>>(new Set());
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: '1',
        page_size: '100',
        level: levelFilter,
        module: moduleFilter,
        search: searchTerm
      });

      const response = await fetch(`http://localhost:8000/api/logs/?${params}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setLogs(data.logs);
      } else {
        throw new Error(data.error || 'Failed to fetch logs');
      }
    } catch (error) {
      console.error('Failed to fetch logs:', error);
      // Fallback to empty array if API fails
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (autoRefresh) {
      interval = setInterval(fetchLogs, 5000); // Refresh every 5 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  // Refetch when filters change
  useEffect(() => {
    fetchLogs();
  }, [levelFilter, moduleFilter]);

  useEffect(() => {
    // Debounce search term
    const timeoutId = setTimeout(() => {
      fetchLogs();
    }, 500);
    
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'ERROR': return 'bg-red-100 text-red-800';
      case 'WARNING': return 'bg-yellow-100 text-yellow-800';
      case 'INFO': return 'bg-blue-100 text-blue-800';
      case 'DEBUG': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDurationColor = (duration?: number) => {
    if (!duration) return 'text-gray-500';
    if (duration < 100) return 'text-green-600';
    if (duration < 500) return 'text-yellow-600';
    return 'text-red-600';
  };

  const toggleDetails = (logId: string) => {
    const newShowDetails = new Set(showDetails);
    if (newShowDetails.has(logId)) {
      newShowDetails.delete(logId);
    } else {
      newShowDetails.add(logId);
    }
    setShowDetails(newShowDetails);
  };

  const exportLogs = () => {
    const csvContent = [
      'Timestamp,Level,Module,Message,Duration (ms),DB Queries,Status Code,Method,Path,Organization',
      ...logs.map(log => 
        `"${log.timestamp}","${log.level}","${log.module}","${log.message}","${log.duration_ms || ''}","${log.db_query_count || ''}","${log.status_code || ''}","${log.method || ''}","${log.path || ''}","${log.organization_slug || ''}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-logs-${format(new Date(), 'yyyy-MM-dd-HH-mm-ss')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const uniqueModules = Array.from(new Set(logs.map(log => log.module)));

  return (
    <Card className={className}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold">Performance Logs</h3>
            <Badge variant="outline">{logs.length} entries</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAutoRefresh(!autoRefresh)}
            >
              {autoRefresh ? <Eye className="w-4 h-4 mr-2" /> : <EyeOff className="w-4 h-4 mr-2" />}
              {autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchLogs}
              disabled={loading}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={exportLogs}
            >
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="ERROR">Error</SelectItem>
                <SelectItem value="WARNING">Warning</SelectItem>
                <SelectItem value="INFO">Info</SelectItem>
                <SelectItem value="DEBUG">Debug</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Select value={moduleFilter} onValueChange={setModuleFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Module" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Modules</SelectItem>
              {uniqueModules.map(module => (
                <SelectItem key={module} value={module}>{module}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Logs Table */}
        <div className="border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-3 font-medium">Timestamp</th>
                  <th className="text-left p-3 font-medium">Level</th>
                  <th className="text-left p-3 font-medium">Module</th>
                  <th className="text-left p-3 font-medium">Message</th>
                  <th className="text-left p-3 font-medium">Duration</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <React.Fragment key={log.id}>
                    <tr className="border-t hover:bg-muted/25">
                      <td className="p-3 font-mono text-xs text-muted-foreground">
                        {log.timestamp}
                      </td>
                      <td className="p-3">
                        <Badge className={getLevelColor(log.level)}>
                          {log.level}
                        </Badge>
                      </td>
                      <td className="p-3 font-medium">{log.module}</td>
                      <td className="p-3 max-w-md truncate">{log.message}</td>
                      <td className="p-3">
                        {log.duration_ms && (
                          <span className={`font-mono ${getDurationColor(log.duration_ms)}`}>
                            {log.duration_ms.toFixed(2)}ms
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        {log.status_code && (
                          <Badge variant={log.status_code >= 400 ? 'destructive' : 'outline'}>
                            {log.status_code}
                          </Badge>
                        )}
                      </td>
                      <td className="p-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleDetails(log.id)}
                        >
                          {showDetails.has(log.id) ? 'Hide' : 'Show'} Details
                        </Button>
                      </td>
                    </tr>
                    {showDetails.has(log.id) && (
                      <tr className="border-t bg-muted/10">
                        <td colSpan={7} className="p-3">
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                            {log.method && (
                              <div>
                                <span className="font-medium">Method:</span> {log.method}
                              </div>
                            )}
                            {log.path && (
                              <div>
                                <span className="font-medium">Path:</span> {log.path}
                              </div>
                            )}
                            {log.organization_slug && (
                              <div>
                                <span className="font-medium">Organization:</span> {log.organization_slug}
                              </div>
                            )}
                            {log.ip_address && (
                              <div>
                                <span className="font-medium">IP:</span> {log.ip_address}
                              </div>
                            )}
                            {log.db_query_count !== undefined && (
                              <div>
                                <span className="font-medium">DB Queries:</span> {log.db_query_count}
                              </div>
                            )}
                            {log.db_query_time_ms && (
                              <div>
                                <span className="font-medium">DB Time:</span> {log.db_query_time_ms.toFixed(2)}ms
                              </div>
                            )}
                            {log.user_agent && (
                              <div className="col-span-2 md:col-span-3">
                                <span className="font-medium">User Agent:</span> {log.user_agent}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {logs.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No logs found matching your criteria.
          </div>
        )}
      </div>
    </Card>
  );
}
