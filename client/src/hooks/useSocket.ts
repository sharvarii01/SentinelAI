import { useEffect, useRef, useCallback } from 'react';
import { io, type Socket } from 'socket.io-client';

let globalSocket: Socket | null = null;

const getSocket = (): Socket => {
  if (!globalSocket || !globalSocket.connected) {
    const backendUrl = (import.meta as any).env?.VITE_SOCKET_URL || (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
    globalSocket = io(backendUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 10,
    });

    globalSocket.on('connect', () => {
      console.log('🔌 [Socket.IO] Connected to SentinelAI backend:', globalSocket?.id);
    });

    globalSocket.on('disconnect', (reason) => {
      console.log('🔌 [Socket.IO] Disconnected:', reason);
    });

    globalSocket.on('connect_error', (err) => {
      console.warn('⚠️ [Socket.IO] Connection error:', err.message);
    });
  }
  return globalSocket;
};

interface SocketEventMap {
  'alert:new': (alert: any) => void;
  'alert:updated': (alert: any) => void;
  'incident:new': (incident: any) => void;
  'incident:updated': (incident: any) => void;
  'incident:resolved': (incident: any) => void;
  'timeline:updated': (event: any) => void;
  'crowd:updated': (crowdData: any) => void;
  'system:health': (health: any) => void;
  'camera:status': (data: any) => void;
  'camera:health': (data: any) => void;
}

export const useSocket = <K extends keyof SocketEventMap>(
  event: K,
  handler: SocketEventMap[K]
) => {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const socket = getSocket();
    const stableHandler = (...args: any[]) => {
      if (handlerRef.current) {
        (handlerRef.current as any)(...args);
      }
    };
    const eventName = String(event);
    socket.on(eventName, stableHandler);
    return () => {
      socket.off(eventName, stableHandler);
    };
  }, [event]);
};

export const useSocketMultiple = (
  listeners: Partial<Record<keyof SocketEventMap, (data: any) => void>>
) => {
  const listenersRef = useRef(listeners);
  listenersRef.current = listeners;

  useEffect(() => {
    const socket = getSocket();
    const cleanups: Array<() => void> = [];

    const events = Object.keys(listenersRef.current) as Array<keyof SocketEventMap>;

    events.forEach((event) => {
      const stableHandler = (data: any) => {
        const handler = listenersRef.current[event];
        if (handler) {
          handler(data);
        }
      };

      const eventName = String(event);
      socket.on(eventName, stableHandler);
      cleanups.push(() => socket.off(eventName, stableHandler));
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);
};

export const emitSocketEvent = (event: string, data?: any) => {
  const socket = getSocket();
  socket.emit(event, data);
};

export { getSocket };
