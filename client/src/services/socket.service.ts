import { io, Socket } from 'socket.io-client';

// Backend runs on port 5000
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL || 'http://localhost:5000';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();

  public connect(): Socket {
    if (this.socket && this.socket.connected) {
      return this.socket;
    }

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('⚡ [SocketService] Connected to SentinelAI Real-time Socket Server:', this.socket?.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.warn('⚠️ [SocketService] Disconnected from Socket Server:', reason);
    });

    this.socket.on('connect_error', (err) => {
      console.warn('⚠️ [SocketService] Connection Error:', err.message);
    });

    // Catch-all dispatcher using onAny to guarantee ALL socket events reach subscribers
    this.socket.onAny((event: string, data: any) => {
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        callbacks.forEach((cb) => cb(data));
      }
      if (event === 'alert:new') {
        const triggeredCallbacks = this.listeners.get('alert:triggered');
        if (triggeredCallbacks) {
          triggeredCallbacks.forEach((cb) => cb(data));
        }
      }
    });

    return this.socket;
  }

  public subscribe(event: string, callback: (data: any) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
      // Dynamically attach listener to socket if connected
      if (this.socket) {
        this.socket.on(event, (data) => {
          const callbacks = this.listeners.get(event);
          if (callbacks) {
            callbacks.forEach((cb) => cb(data));
          }
        });
      }
    }
    this.listeners.get(event)!.add(callback);

    // Ensure connected
    if (!this.socket) {
      this.connect();
    }

    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  public joinCamera(cameraId: string) {
    this.socket?.emit('subscribe:camera', cameraId);
  }

  public leaveCamera(cameraId: string) {
    this.socket?.emit('unsubscribe:camera', cameraId);
  }

  public disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const socketService = new SocketService();

// Auto-connect on import so pages don't need to call connect()
socketService.connect();
