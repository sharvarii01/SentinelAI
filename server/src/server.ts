import http from 'http';
import app from './app';
import { initSocketIO } from './sockets/socket.manager';

const port = Number(process.env.PORT || 5000);
const server = http.createServer(app);

// Initialize real-time Socket.IO server
initSocketIO(server);

server.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`🛡️  SentinelAI Enterprise Backend listening on http://localhost:${port}`);
  console.log(`⚡ Socket.IO real-time engine active.`);
});
