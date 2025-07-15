module.exports = (io, socket) => {
  socket.on('signal', ({ to, data }) => {
    const target = io.sockets.sockets.get(to);
    if (target) {
      target.emit('signal', { from: socket.id, data });
    }
  });
}; 