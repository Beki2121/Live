// Simple in-memory queue for MVP
const waitingQueue = [];
const activePairs = new Map(); // socket.id -> partnerId

function pairUsers(io) {
  while (waitingQueue.length >= 2) {
    const socketA = waitingQueue.shift();
    const socketB = waitingQueue.shift();
    activePairs.set(socketA.id, socketB.id);
    activePairs.set(socketB.id, socketA.id);
    socketA.emit('matched', { partnerId: socketB.id });
    socketB.emit('matched', { partnerId: socketA.id });
  }
}

module.exports = (io, socket) => {
  socket.on('join_queue', () => {
    if (!waitingQueue.includes(socket)) {
      waitingQueue.push(socket);
      pairUsers(io);
    }
  });

  socket.on('next', () => {
    const partnerId = activePairs.get(socket.id);
    if (partnerId) {
      const partnerSocket = io.sockets.sockets.get(partnerId);
      if (partnerSocket) {
        partnerSocket.emit('partner_left');
        waitingQueue.push(partnerSocket);
      }
      activePairs.delete(partnerId);
    }
    activePairs.delete(socket.id);
    waitingQueue.push(socket);
    pairUsers(io);
  });

  socket.on('disconnect', () => {
    // Remove from queue
    const idx = waitingQueue.indexOf(socket);
    if (idx !== -1) waitingQueue.splice(idx, 1);
    // Notify partner
    const partnerId = activePairs.get(socket.id);
    if (partnerId) {
      const partnerSocket = io.sockets.sockets.get(partnerId);
      if (partnerSocket) partnerSocket.emit('partner_left');
      activePairs.delete(partnerId);
    }
    activePairs.delete(socket.id);
  });
}; 