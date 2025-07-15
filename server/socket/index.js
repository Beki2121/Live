const matchmaker = require('./matchmaker');
const signaling = require('./signaling');

module.exports = (io) => {
  io.on('connection', (socket) => {
    matchmaker(io, socket);
    signaling(io, socket);
    // Future: moderation(io, socket);
  });
}; 