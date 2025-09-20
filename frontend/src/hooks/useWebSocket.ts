import { useEffect, useRef, useState } from 'react';
import { useOrganization } from '@/contexts/organization-context';

interface WebSocketMessage {
  type: 'task_update' | 'task_created' | 'task_deleted' | 'task_moved' | 'project_created' | 'project_updated' | 'project_deleted' | 'pong';
  data: any;
}

interface UseWebSocketOptions {
  onTaskUpdate?: (data: any) => void;
  onTaskCreated?: (data: any) => void;
  onTaskDeleted?: (data: any) => void;
  onTaskMoved?: (data: any) => void;
  onProjectCreated?: (data: any) => void;
  onProjectUpdated?: (data: any) => void;
  onProjectDeleted?: (data: any) => void;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const { currentOrg } = useOrganization();
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const connect = () => {
    if (!currentOrg?.slug) return;

    try {
      const wsUrl = `ws://localhost:8000/ws/tasks/${currentOrg.slug}/`;
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        setConnectionError(null);
        
        // Start ping interval
        pingIntervalRef.current = setInterval(() => {
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type: 'ping' }));
          }
        }, 30000); // Ping every 30 seconds
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          
          switch (message.type) {
            case 'task_update':
              options.onTaskUpdate?.(message.data);
              break;
            case 'task_created':
              options.onTaskCreated?.(message.data);
              break;
            case 'task_deleted':
              options.onTaskDeleted?.(message.data);
              break;
            case 'task_moved':
              options.onTaskMoved?.(message.data);
              break;
            case 'project_created':
              options.onProjectCreated?.(message.data);
              break;
            case 'project_updated':
              options.onProjectUpdated?.(message.data);
              break;
            case 'project_deleted':
              options.onProjectDeleted?.(message.data);
              break;
            case 'pong':
              // Connection is alive
              break;
            default:
              console.log('Unknown WebSocket message type:', message.type);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      wsRef.current.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        setIsConnected(false);
        
        // Clear ping interval
        if (pingIntervalRef.current) {
          clearInterval(pingIntervalRef.current);
          pingIntervalRef.current = null;
        }
        
        // Attempt to reconnect after 3 seconds
        if (event.code !== 1000) { // Don't reconnect if closed normally
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, 3000);
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionError('WebSocket connection failed');
        setIsConnected(false);
      };

    } catch (error) {
      console.error('Error creating WebSocket:', error);
      setConnectionError('Failed to create WebSocket connection');
    }
  };

  const disconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = null;
    }
    
    if (wsRef.current) {
      wsRef.current.close(1000, 'Component unmounting');
      wsRef.current = null;
    }
    
    setIsConnected(false);
  };

  useEffect(() => {
    if (currentOrg?.slug) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [currentOrg?.slug]);

  return {
    isConnected,
    connectionError,
    reconnect: connect,
  };
}
