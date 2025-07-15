const app = require('./app');
const http = require('http');
const { Server } = require('socket.io');
const socketHandler = require('./socket');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Attach socket logic
socketHandler(io);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 