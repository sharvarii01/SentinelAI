import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';

let io: SocketIOServer | null = null;

export const initSocketIO = (httpServer: HttpServer): SocketIOServer => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || '*',
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
      credentials: true,
    },
    pingInterval: 10000,
    pingTimeout: 5000,
  });

  io.on('connection', (socket: Socket) => {
    console.log(`🔌 [Socket.IO] Client connected: ${socket.id}`);

    socket.on('subscribe:camera', (cameraId: string) => {
      socket.join(`camera:${cameraId}`);
    });

    socket.on('unsubscribe:camera', (cameraId: string) => {
      socket.leave(`camera:${cameraId}`);
    });

    socket.on('disconnect', (reason) => {
      console.log(`🔌 [Socket.IO] Client disconnected: ${socket.id} (${reason})`);
    });
  });

  return io;
};

export const getIO = (): SocketIOServer => {
  if (!io) {
    throw new Error('Socket.IO is not initialized yet. Call initSocketIO first.');
  }
  return io;
};

export const socketEvents = {
  emitCameraStatus: (cameraId: string, status: string, payload?: any) => {
    if (!io) return;
    io.emit('camera:status', { cameraId, status, ...payload, timestamp: new Date().toISOString() });
    io.to(`camera:${cameraId}`).emit('camera:status', { cameraId, status, ...payload });
  },

  emitCameraHealth: (cameraId: string, health: any) => {
    if (!io) return;
    io.emit('camera:health', { cameraId, health, timestamp: new Date().toISOString() });
    io.to(`camera:${cameraId}`).emit('camera:health', { cameraId, health });
  },

  emitAlertNew: (alert: any) => {
    if (!io) return;
    io.emit('alert:new', alert);
  },

  emitAlertUpdated: (alert: any) => {
    if (!io) return;
    io.emit('alert:updated', alert);
  },

  emitIncidentNew: (incident: any) => {
    if (!io) return;
    io.emit('incident:new', incident);
  },

  emitIncidentUpdated: (incident: any) => {
    if (!io) return;
    io.emit('incident:updated', incident);
  },

  emitIncidentResolved: (incident: any) => {
    if (!io) return;
    io.emit('incident:resolved', incident);
  },

  emitCrowdUpdated: (crowdData: any) => {
    if (!io) return;
    io.emit('crowd:updated', crowdData);
  },

  emitTimelineUpdated: (timelineEvent: any) => {
    if (!io) return;
    io.emit('timeline:updated', timelineEvent);
  },

  emitTimelineNew: (timelineEvent: any) => {
    if (!io) return;
    io.emit('timeline:new', timelineEvent);
  },

  emitCameraTelemetry: (cameraId: string, telemetry: any) => {
    if (!io) return;
    // Emit to all clients AND camera-specific room
    io.emit('camera:telemetry', { cameraId, ...telemetry, timestamp: new Date().toISOString() });
    io.to(`camera:${cameraId}`).emit('camera:telemetry', { cameraId, ...telemetry });
  },

  emitSystemHealth: (health: any) => {
    if (!io) return;
    io.emit('system:health', health);
  },
};
